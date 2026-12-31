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
import { StatutFacture } from "@/components/macros";
import { lienApercu } from "@/lib/apercu-pdf";
import { FACTURE_TYPES } from "@/lib/constantes";
import { recuDe } from "@/lib/factures";
import { dateCourte, montant } from "@/lib/libelles";
import { PERIODES, periode } from "@/lib/periodes";
import {
  aujourdhuiUtc,
  chargerFactures,
  compterOnglets,
  debiteur,
  filtrerFactures,
  lireFiltres,
  ONGLETS_FACTURES,
  organisationsDe,
  resteDe,
  synthese,
} from "@/modules/paiements/server";
import { CartesFactures, Debiteur, Echeance, TypeFacture } from "@/modules/paiements/vues";
import { enabledIn } from "@/server/features";
import { contexteModule } from "@/server/module";
import { type Params, paginate, resolvePerPage } from "@/server/paging";
import { compterASurveiller } from "@/server/payfip";
import { optionsServices } from "@/server/services";

export const metadata = { title: "Paiements - CityRésa" };

export default async function PaiementsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const page = await contexteModule("paiements", "paiements");
  const params = await searchParams;
  const fl = lireFiltres(params);
  const now = new Date();
  const auj = aujourdhuiUtc(now);
  const [toutes, services] = await Promise.all([chargerFactures(), optionsServices()]);
  const p = periode(fl.periode || undefined, now);
  const s = synthese(toutes, p, now);
  const onglets = compterOnglets(toutes, fl, now);
  const filtrees = filtrerFactures(toutes, fl, now);
  const triees = trier(
    filtrees,
    page.search,
    {
      numero: (f) => f.numero,
      type: (f) => FACTURE_TYPES[f.type] ?? f.type,
      dossier: (f) => f.reservation?.numero ?? "",
      debiteur: (f) => debiteur(f).nom,
      montant: (f) => f.montantTtc,
      reste: (f) => resteDe(f),
      echeance: (f) => f.dueAt,
      statut: (f) => f.status,
      date: (f) => f.createdAt,
    },
    "date",
    "desc",
  );
  const perPage = await resolvePerPage(params, page.user, "paiements.list");
  const [rows, pg] = paginate(triees, params, perPage);
  const peutEditer = page.user.canEdit("paiements");
  // Sans droit d'écriture, seule l'impression existe : aucune place à réserver.
  const placeVide = peutEditer ? <span className="btn-icone btn-sm" aria-hidden="true" /> : null;
  // Le journal PayFiP : tant que le module sert, ou qu'un paiement reçu attend un agent.
  const { aRapprocher, sansReponse } = await compterASurveiller(page.user.fileDeTravail);
  const aSurveiller = aRapprocher + sansReponse;
  const journalEnLigne = enabledIn(page.user.settings, "payfip") || aSurveiller > 0;
  const exportHref = urlAvec("/paiements/export.csv", page.search, { page: null, per_page: null });
  const th = (col: string, label: React.ReactNode, classes = "") => (
    <Th col={col} label={label} pathname={page.pathname} search={page.search} classes={classes} />
  );
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Paiements <span className="page-count">{pg.total}</span>
          </h1>
          <p className="page-subtitle">
            Factures d'acompte et de solde, cautions, suivi des règlements.
          </p>
        </div>
        <div className="page-actions">
          {journalEnLigne ? (
            <a
              href={
                aRapprocher
                  ? "/paiements/en-ligne?statut=a_rapprocher"
                  : sansReponse
                    ? "/paiements/en-ligne?statut=surveiller"
                    : "/paiements/en-ligne"
              }
              className={`btn btn-sm ${aSurveiller ? "btn-outline-danger" : "btn-outline-secondary"}`}
            >
              <Icone nom="credit-card" taille={14} /> Paiements en ligne
              {aRapprocher ? ` · ${aRapprocher} à rapprocher` : ""}
              {sansReponse ? ` · ${sansReponse} sans réponse` : ""}
            </a>
          ) : null}
          <a href={exportHref} className="btn btn-outline-secondary btn-sm">
            <Icone nom="download" taille={14} /> Export CSV
          </a>
          {peutEditer ? (
            <a href="/paiements/nouvelle" className="btn btn-primary btn-sm">
              <Icone nom="plus" taille={14} /> Facture libre
            </a>
          ) : null}
        </div>
      </div>

      <CartesFactures s={s} libellePeriode={p.label} />

      {/* Onglets et barre de recherche sur une même ligne quand la place le permet. */}
      <div className="liste-entete">
        <SegTabs
          tabs={ONGLETS_FACTURES.map(([cle, label]) => ({
            href: urlAvec(page.pathname, page.search, { statut: cle || null, page: null }),
            label,
            count: onglets[cle],
            active: fl.statut === cle,
            teinte:
              cle === "a_payer" || cle === "retard" || cle === "a_rembourser" ? undefined : "muted",
          }))}
        />

        <Barre
          etagee={services.length > 0}
          q={fl.q}
          pathname={page.pathname}
          search={page.search}
          placeholder="Numéro, dossier, débiteur…"
          hidden={{
            statut: fl.statut,
            type: fl.type,
            periode: fl.periode,
            organisation: fl.organisation ? String(fl.organisation) : null,
            service: fl.service,
          }}
          filtres={
            <>
              {fl.statut ? <input type="hidden" name="statut" value={fl.statut} /> : null}
              <Filtre
                name="type"
                value={fl.type}
                options={Object.entries(FACTURE_TYPES)}
                blank="Tous les types"
                ariaLabel="Type de pièce"
              />
              <Filtre
                name="periode"
                value={fl.periode}
                options={PERIODES}
                blank="Toutes périodes"
                ariaLabel="Période d'émission"
              />
              <Filtre
                name="organisation"
                value={fl.organisation ? String(fl.organisation) : ""}
                options={organisationsDe(toutes)}
                blank="Toutes les organisations"
                ariaLabel="Organisation"
              />
              {services.length ? (
                <Filtre
                  name="service"
                  value={fl.service}
                  options={[...services, ["aucun", "Sans service"]]}
                  blank="Tous les services"
                  ariaLabel="Service du dossier"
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
          <table className="table table-hover table-compacte table-juste table-paiements">
            <thead>
              <tr>
                {th("numero", "Numéro", "col-juste")}
                {th("type", "Type", "col-juste")}
                {th("dossier", "Dossier", "col-souple col-paiement-dossier")}
                {th("debiteur", "Débiteur", "col-souple col-paiement-debiteur")}
                {th(
                  "montant",
                  <>
                    Montant
                    <br />
                    TTC
                  </>,
                  "text-end col-juste",
                )}
                <th className="text-end col-juste">Payé</th>
                {th("reste", "Reste", "text-end col-juste")}
                {th("echeance", "Échéance", "col-juste")}
                {th("statut", "Statut", "col-juste")}
                <th className="col-juste" />
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((f) => {
                  const reste = resteDe(f);
                  return (
                    <tr key={f.id}>
                      <td className="col-juste">
                        <span className="cell2">
                          <a
                            href={`/paiements/${f.id}`}
                            className="fw-medium"
                            style={{ color: "var(--strong)" }}
                          >
                            {f.numero}
                          </a>
                          <small>émise le {dateCourte(f.createdAt)}</small>
                        </span>
                      </td>
                      <td className="col-juste">
                        <TypeFacture type={f.type} />
                      </td>
                      <td className="col-souple col-paiement-dossier">
                        {f.reservation ? (
                          // Colonne souple : un titre long est tronqué (entier en infobulle) plutôt
                          // que de pousser les actions hors de l'écran.
                          <span className="cell2">
                            <a href={`/reservations/${f.reservation.id}`}>{f.reservation.numero}</a>
                            <small title={f.reservation.title}>{f.reservation.title}</small>
                            {services.length && f.reservation.service ? (
                              <small>{f.reservation.service.name}</small>
                            ) : null}
                          </span>
                        ) : (
                          <span className="cell2">
                            <span className="text-muted">Facture libre</span>
                            <small title={f.libelle ?? undefined}>{f.libelle}</small>
                          </span>
                        )}
                      </td>
                      <td className="col-souple col-paiement-debiteur">
                        <Debiteur f={f} />
                      </td>
                      <td className="text-end tabular fw-medium col-juste">
                        {montant(f.montantTtc)}
                      </td>
                      <td className="text-end tabular col-juste">{montant(recuDe(f))}</td>
                      <td className="text-end tabular col-juste">
                        {reste > 0 ? (
                          <strong className="text-danger">{montant(reste)}</strong>
                        ) : (
                          <span className="text-faint">—</span>
                        )}
                      </td>
                      <td className="col-juste">
                        <Echeance f={f} aujourdhui={auj} />
                      </td>
                      <td className="col-juste">
                        <StatutFacture status={f.status} />
                      </td>
                      <td className="actions col-juste">
                        {/* Chaque action garde sa colonne : une action absente laisse sa place vide. */}
                        <span className="row-actions">
                          {/* Une facture s'annule par un avoir, depuis sa fiche (motif demandé). */}
                          {peutEditer &&
                          f.type === "caution" &&
                          f.status === "a_payer" &&
                          !f.paiements.length ? (
                            <form method="POST" action={`/paiements/${f.id}/annuler`}>
                              <input type="hidden" name="csrf_token" value={page.csrf} />
                              <input
                                type="hidden"
                                name="next"
                                value={urlAvec(page.pathname, page.search, {})}
                              />
                              <button
                                type="submit"
                                className="btn btn-ghost btn-ghost-danger btn-icone btn-sm"
                                title="Annuler la caution"
                                aria-label="Annuler la caution"
                                data-confirm={`Annuler la caution ${f.numero} ?`}
                              >
                                <Icone nom="ban" taille={14} />
                              </button>
                            </form>
                          ) : (
                            placeVide
                          )}
                          {peutEditer && f.status === "a_payer" ? (
                            <a
                              href={`/paiements/${f.id}#encaisser`}
                              className="btn btn-ghost btn-ghost-primary btn-icone btn-sm"
                              title="Enregistrer un paiement"
                              aria-label="Enregistrer un paiement"
                            >
                              <Icone nom="banknote" taille={14} />
                            </a>
                          ) : (
                            placeVide
                          )}
                          <a
                            href={lienApercu(
                              `/paiements/${f.id}/pdf`,
                              `${f.type === "caution" ? "Caution" : f.type === "avoir" ? "Avoir" : "Facture"} ${f.numero}`,
                              urlAvec(page.pathname, page.search, {}),
                            )}
                            className="btn btn-ghost btn-icone btn-sm"
                            title="PDF"
                            aria-label="PDF"
                          >
                            <Icone nom="printer" taille={14} />
                          </a>
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <Vide
                  colonnes={10}
                  icone="receipt"
                  message={
                    fl.q || fl.type || fl.periode || fl.organisation
                      ? "Aucune facture ne correspond à ces critères."
                      : fl.statut === "retard"
                        ? "Aucune échéance dépassée : tout est à jour."
                        : fl.statut === "a_payer"
                          ? "Aucune facture en attente de règlement."
                          : fl.statut === "a_rembourser"
                            ? "Aucun avoir à rembourser."
                            : "Aucune facture pour l'instant : elles sont émises à la confirmation des réservations."
                  }
                  urlAjout={
                    peutEditer && !fl.q && !fl.statut && !fl.type ? "/paiements/nouvelle" : null
                  }
                  libelleAjout="Émettre une facture libre"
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
