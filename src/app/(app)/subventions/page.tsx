import { Icone } from "@/components/icones";
import {
  Barre,
  Filtre,
  PaginationBar,
  SegTabs,
  Th,
  trier,
  urlAvec,
  Vide,
} from "@/components/liste";
import { StatutSubvention } from "@/components/macros";
import { SUBVENTION_TYPES } from "@/lib/constantes";
import { dateCourte, montant } from "@/lib/libelles";
import { CarteCampagne } from "@/modules/subventions/dossier-vues";
import {
  chargerSubventions,
  compterOnglets,
  estModifiable,
  exercicesDe,
  filtrerSubventions,
  lireFiltres,
  ONGLETS_SUBVENTIONS,
  organisationsDe,
  SANS_SERVICE,
  syntheseExercice,
} from "@/modules/subventions/server";
import { CartesExercice, ChipAvis, TypeSubvention } from "@/modules/subventions/vues";
import {
  campagneCourante,
  chargerCampagnes,
  depotPortailOuvert,
} from "@/server/campagnes-subvention";
import { contexteModule } from "@/server/module";
import { type Params, paginate, resolvePerPage } from "@/server/paging";
import { optionsServices } from "@/server/services";

export const metadata = { title: "Subventions - CityRésa" };

export default async function SubventionsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const page = await contexteModule("subventions", "subventions");
  const params = await searchParams;
  const fl = lireFiltres(params);
  const [toutes, campagne, campagnes, services] = await Promise.all([
    chargerSubventions(),
    campagneCourante(),
    chargerCampagnes(),
    optionsServices(),
  ]);
  const exercices = exercicesDe(toutes);
  // Les cartes portent sur l'exercice choisi, sinon le plus récent qui a des dossiers.
  const exerciceCartes =
    fl.exercice ?? (toutes.length ? Math.max(...toutes.map((s) => s.exercice)) : exercices[0]);
  const synth = syntheseExercice(toutes, exerciceCartes);
  const onglets = compterOnglets(toutes, fl);
  const filtrees = filtrerSubventions(toutes, fl);
  const triees = trier(
    filtrees,
    page.search,
    {
      numero: (s) => s.numero,
      organisation: (s) => s.organisation.name,
      exercice: (s) => s.exercice,
      type: (s) => SUBVENTION_TYPES[s.type] ?? s.type,
      objet: (s) => s.objet,
      demande: (s) => s.montantDemande,
      accorde: (s) => s.montantAccorde,
      statut: (s) => s.status,
      date: (s) => s.createdAt,
    },
    "date",
    "desc",
  );
  const perPage = await resolvePerPage(params, page.user, "subventions.list");
  const [rows, pg] = paginate(triees, params, perPage);
  const peutEditer = page.user.canEdit("subventions");
  const th = (col: string, label: string, classes = "") => (
    <Th col={col} label={label} pathname={page.pathname} search={page.search} classes={classes} />
  );
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Subventions <span className="page-count">{pg.total}</span>
          </h1>
          <p className="page-subtitle">
            Demandes de subvention des associations : instruction, avis de la commission, vote,
            versement.
          </p>
        </div>
        <div className="page-actions">
          <a href="/subventions/campagnes" className="btn btn-outline-secondary btn-sm">
            <Icone nom="calendar" taille={14} /> Campagnes
          </a>
          <a
            href={`/subventions/export.csv?exercice=${exerciceCartes}`}
            className="btn btn-outline-secondary btn-sm"
          >
            <Icone nom="download" taille={14} /> Export {exerciceCartes}
          </a>
          {peutEditer ? (
            <a href="/subventions/nouvelle" className="btn btn-primary btn-sm">
              <Icone nom="plus" taille={14} /> Commencer un dossier
            </a>
          ) : null}
        </div>
      </div>

      <CarteCampagne
        c={campagne}
        depotOuvert={depotPortailOuvert(campagne)}
        compteurs={
          campagne ? (
            <span className="text-muted small">
              {
                toutes.filter((s) => s.campagneId === campagne.id && s.status !== "brouillon")
                  .length
              }{" "}
              dossier(s) déposé(s) ·{" "}
              {
                toutes.filter((s) => s.campagneId === campagne.id && s.status === "brouillon")
                  .length
              }{" "}
              en rédaction
            </span>
          ) : undefined
        }
        actions={
          <a href="/subventions/campagnes" className="btn btn-outline-secondary btn-sm">
            <Icone nom="calendar" taille={14} /> Gérer les campagnes
          </a>
        }
      />

      <CartesExercice s={synth} />

      {/* Onglets et barre de recherche sur une même ligne quand la place le permet. */}
      <div className="liste-entete">
        <SegTabs
          tabs={ONGLETS_SUBVENTIONS.map(([cle, label]) => ({
            href: urlAvec(page.pathname, page.search, { statut: cle || null, page: null }),
            label,
            count: onglets[cle],
            active: fl.statut === cle,
            teinte: ["deposee", "instruction", "avis"].includes(cle) ? undefined : "muted",
          }))}
        />

        <Barre
          etagee={services.length > 0}
          q={fl.q}
          pathname={page.pathname}
          search={page.search}
          placeholder="Numéro, association, objet…"
          hidden={{
            statut: fl.statut,
            exercice: fl.exercice ? String(fl.exercice) : null,
            campagne: fl.campagne ? String(fl.campagne) : null,
            type: fl.type,
            organisation: fl.organisation ? String(fl.organisation) : null,
            service: fl.service,
          }}
          filtres={
            <>
              {fl.statut ? <input type="hidden" name="statut" value={fl.statut} /> : null}
              <Filtre
                name="exercice"
                value={fl.exercice ? String(fl.exercice) : ""}
                options={exercices.map((e) => [String(e), `Exercice ${e}`])}
                blank="Tous les exercices"
                ariaLabel="Exercice"
              />
              <Filtre
                name="campagne"
                value={fl.campagne ? String(fl.campagne) : ""}
                options={campagnes.map((c) => [String(c.id), c.label])}
                blank="Toutes les campagnes"
                ariaLabel="Campagne"
              />
              <Filtre
                name="type"
                value={fl.type}
                options={Object.entries(SUBVENTION_TYPES)}
                blank="Tous les types"
                ariaLabel="Type de subvention"
              />
              <Filtre
                name="organisation"
                value={fl.organisation ? String(fl.organisation) : ""}
                options={organisationsDe(toutes)}
                blank="Toutes les associations"
                ariaLabel="Association"
              />
              {services.length ? (
                <Filtre
                  name="service"
                  value={fl.service}
                  options={[...services, [SANS_SERVICE, "Sans service"]]}
                  blank="Tous les services"
                  ariaLabel="Service instructeur"
                />
              ) : null}
              <button type="submit" className="btn btn-outline-secondary btn-sm">
                <Icone nom="filter" taille={14} /> Filtrer
              </button>
            </>
          }
        />
      </div>

      <div className="data-card">
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                {th("numero", "Numéro")}
                {th("organisation", "Association", "col-souple")}
                {th("objet", "Objet", "col-souple col-souple--large")}
                {th("demande", "Demandé", "text-end")}
                {th("accorde", "Accordé", "text-end")}
                {th("statut", "Statut")}
                <th>Commission</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <span className="cell2">
                        <a
                          href={`/subventions/${s.id}`}
                          className="fw-medium"
                          style={{ color: "var(--strong)" }}
                        >
                          {s.numero}
                        </a>
                        <small>
                          Exercice {s.exercice} ·{" "}
                          {s.status === "brouillon"
                            ? "en rédaction"
                            : `déposé le ${dateCourte(s.recuAt ?? s.createdAt)}`}
                        </small>
                      </span>
                    </td>
                    <td className="col-souple">
                      <span className="cell2">
                        <a href={`/usagers/${s.organisation.id}`} title={s.organisation.name}>
                          {s.organisation.name}
                        </a>
                        {s.organisation.sportive ? <small>Association sportive</small> : null}
                      </span>
                    </td>
                    <td className="col-souple col-souple--large">
                      <span className="cell2">
                        <span title={s.objet}>{s.objet}</span>
                        <small className="d-flex align-items-center gap-1">
                          <TypeSubvention type={s.type} />
                          {s.beneficiaires ? `· ${s.beneficiaires} bénéficiaires` : null}
                        </small>
                      </span>
                    </td>
                    <td className="text-end tabular">{montant(s.montantDemande)}</td>
                    <td className="text-end tabular fw-medium">
                      {s.montantAccorde !== null ? (
                        montant(s.montantAccorde)
                      ) : (
                        <span className="text-faint">—</span>
                      )}
                    </td>
                    <td>
                      <StatutSubvention status={s.status} />
                    </td>
                    <td>
                      {s.commissionAvis ? (
                        <ChipAvis avis={s.commissionAvis} />
                      ) : (
                        <span className="text-faint small">—</span>
                      )}
                    </td>
                    <td className="actions">
                      <span className="row-actions">
                        <a
                          href={`/subventions/${s.id}`}
                          className="btn btn-ghost btn-icone btn-sm"
                          title="Ouvrir"
                          aria-label="Ouvrir"
                        >
                          <Icone nom="eye" taille={14} />
                        </a>
                        {peutEditer && estModifiable(s) ? (
                          <a
                            href={`/subventions/${s.id}/modifier`}
                            className="btn btn-ghost btn-icone btn-sm"
                            title="Modifier"
                            aria-label="Modifier"
                          >
                            <Icone nom="pencil" taille={14} />
                          </a>
                        ) : null}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <Vide
                  colonnes={8}
                  icone="hand-coins"
                  message={
                    fl.q || fl.type || fl.organisation || fl.exercice || fl.campagne
                      ? "Aucune demande ne correspond à ces critères."
                      : fl.statut
                        ? "Aucune demande dans cet état."
                        : "Aucun dossier de subvention : commencez le premier pour une association."
                  }
                  urlAjout={peutEditer && !fl.q ? "/subventions/nouvelle" : null}
                  libelleAjout="Commencer un dossier"
                />
              )}
            </tbody>
          </table>
        </div>
      </div>
      <PaginationBar p={pg} pathname={page.pathname} search={page.search} />
    </>
  );
}
