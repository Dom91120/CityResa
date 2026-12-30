import { Icone } from "@/components/icones";
import { VideBloc } from "@/components/liste";
import { Chip, TypeOrganisation } from "@/components/macros";
import { CarteStat } from "@/components/stats";
import { lienApercu } from "@/lib/apercu-pdf";
import { ORGANISATION_TYPE_TEINTES, ORGANISATION_TYPES } from "@/lib/constantes";
import { dateCourte, montant, pluriel } from "@/lib/libelles";
import {
  motSansConvention,
  peutEtreConventionnee,
  seuilsFranchis,
  totaux,
} from "@/lib/valorisation";
import { contexteModule } from "@/server/module";
import { param } from "@/server/paging";
import {
  calculerValorisation,
  espacesSansReference,
  exerciceCourant,
  exercicesDisponibles,
  seuilsDe,
  valorisationsFigees,
} from "@/server/valorisation";

/** La colonne du nom prend toute la place que laissent les chiffres ; en dessous, le nom se coupe. */
const LARGEUR_ORGANISATION = { width: "100%", minWidth: "14rem" };

export const metadata = { title: "Valorisation des avantages en nature - CityRésa" };

/** Les avantages en nature par organisation et par exercice, seuils réglementaires, clôture. */
export default async function ValorisationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const page = await contexteModule("subventions", "subventions");
  const { user, csrf } = page;
  const params = await searchParams;
  const exercices = await exercicesDisponibles();
  const demande = Number(param(params, "exercice"));
  const exercice = exercices.includes(demande) ? demande : exerciceCourant();
  const [lignes, figees, sansReference] = await Promise.all([
    calculerValorisation(exercice),
    valorisationsFigees(exercice),
    espacesSansReference(exercice),
  ]);
  const seuils = seuilsDe(user.settings);
  const t = totaux(lignes);
  const peutEditer = user.canEdit("subventions");
  const cloture = figees.size > 0;
  const derniere = [...figees.values()].sort(
    (a, b) => b.figeeAt.getTime() - a.figeeAt.getTime(),
  )[0];
  const alertes = lignes.filter((l) => seuilsFranchis(l, seuils).convention && !l.conventionnee);
  const motAlertes = motSansConvention(alertes);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Valorisation des avantages en nature <span className="page-count">{exercice}</span>
          </h1>
        </div>
        <div className="page-actions">
          <a
            href={`/valorisation/export.csv?exercice=${exercice}`}
            className="btn btn-outline-secondary btn-sm"
          >
            <Icone nom="download" taille={14} /> Annexe (CSV)
          </a>
          {peutEditer ? (
            <form method="POST" action="/valorisation/figer" className="d-inline">
              <input type="hidden" name="csrf_token" value={csrf} />
              <input type="hidden" name="exercice" value={exercice} />
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                data-confirm={`${cloture ? "Refiger" : "Figer"} l'exercice ${exercice} : les montants de ${pluriel(lignes.length, "organisation", "organisations")} sont arrêtés et une attestation est déposée sur chaque fiche. Continuer ?`}
              >
                <Icone nom="stamp" taille={14} />{" "}
                {cloture
                  ? "Refiger et rééditer les attestations"
                  : "Figer l'exercice et déposer les attestations"}
              </button>
            </form>
          ) : null}
        </div>
      </div>
      {/* Sous l'en-tête et non dedans : trop long pour la colonne que lui laissent les boutons. */}
      <p className="page-subtitle page-subtitle--large">
        Pour chaque organisation, la valeur de référence des mises à disposition de l'exercice, la
        redevance due, l'avantage en nature qui en résulte et les subventions en numéraire ; seuils
        de convention obligatoire ({montant(seuils.convention)} d'aides, avantages en nature
        compris) et de certification des comptes ({montant(seuils.certification)} de subventions).
      </p>

      <form
        method="GET"
        className="d-flex align-items-center gap-2 flex-wrap mb-3"
        data-auto-submit
        data-auto-submit-natif
      >
        <select
          name="exercice"
          className="form-select form-select-sm filtre-select"
          defaultValue={String(exercice)}
          aria-label="Exercice"
        >
          {exercices.map((y) => (
            <option key={y} value={y}>
              Exercice {y}
            </option>
          ))}
        </select>
        {cloture ? (
          <Chip teinte="emerald" titre={`Figé par ${derniere?.figeePar ?? "—"}`}>
            Montants arrêtés le {dateCourte(derniere?.figeeAt ?? new Date())}
          </Chip>
        ) : (
          <Chip teinte="amber">Calcul en direct, exercice non figé</Chip>
        )}
        <noscript>
          <button type="submit" className="btn btn-sm btn-outline-secondary">
            Afficher
          </button>
        </noscript>
      </form>

      {/* Les mêmes cartes de synthèse que sur le tableau de bord. */}
      <div className="stat-grid">
        <CarteStat
          icone="users"
          teinte="rose"
          label="Organisations aidées"
          valeur={t.organisations}
        />
        <CarteStat
          icone="clock"
          teinte="sky"
          label="Heures mises à disposition"
          valeur={`${t.heures.toLocaleString("fr-FR")} h`}
        />
        <CarteStat
          icone="handshake"
          teinte="lime"
          label="Avantages en nature"
          valeur={montant(t.avantage)}
        />
        <CarteStat
          icone="hand-coins"
          teinte="amber"
          label="Total des aides (avec subventions)"
          valeur={montant(t.total)}
        />
      </div>

      {sansReference.length ? (
        <div className="alert alert-warning d-flex gap-2 align-items-start mb-3">
          <Icone nom="triangle-alert" taille={18} />
          <div>
            <strong>
              {pluriel(
                sansReference.length,
                "espace sans valeur de référence",
                "espaces sans valeur de référence",
              )}
            </strong>{" "}
            : {sansReference.join(", ")}. Leurs heures ne sont pas valorisées : renseignez la «
            Valeur de référence (€/h) » sur la fiche de l'espace, ou un tarif « tous profils ».
          </div>
        </div>
      ) : null}

      {alertes.length ? (
        <div className="alert alert-warning d-flex gap-2 align-items-start mb-3">
          <Icone nom="triangle-alert" taille={18} />
          <div>
            <strong>
              {pluriel(alertes.length, `${motAlertes} dépasse`, `${motAlertes}s dépassent`)}{" "}
              {montant(seuils.convention)} d'aides sans être conventionnée
              {alertes.length > 1 ? "s" : ""}
            </strong>{" "}
            : {alertes.map((l) => l.nom).join(", ")}. Une convention d'objectifs est obligatoire ;
            cochez « conventionnée » sur la fiche de l'organisation une fois signée.
          </div>
        </div>
      ) : null}

      <div className="data-card">
        {lignes.length ? (
          <div className="table-responsive">
            <table className="table table-compacte table-hover align-middle">
              <thead>
                <tr>
                  <th className="col-souple" style={LARGEUR_ORGANISATION}>
                    Organisation
                  </th>
                  <th className="text-center text-wrap">Dossiers</th>
                  <th className="text-center text-wrap">Heures</th>
                  <th className="text-center text-wrap">Valeur de référence</th>
                  <th className="text-center text-wrap">Redevance due</th>
                  <th className="text-center text-wrap">Avantage en nature</th>
                  <th className="text-center text-wrap">Subventions</th>
                  <th className="text-center text-wrap">Total des{"\u00a0"}aides</th>
                  <th className="text-center">Seuils</th>
                  <th className="actions" />
                </tr>
              </thead>
              <tbody>
                {lignes.map((l) => {
                  const f = seuilsFranchis(l, seuils);
                  const fig = figees.get(l.organisationId);
                  const ecart = fig && Math.abs(fig.total - l.total) >= 0.005;
                  return (
                    <tr key={l.organisationId}>
                      <td className="col-souple" style={LARGEUR_ORGANISATION}>
                        <div className="d-flex align-items-center gap-2 text-nowrap">
                          <a
                            href={`/usagers/${l.organisationId}`}
                            className="fw-medium text-truncate"
                            title={l.nom}
                          >
                            {l.nom}
                          </a>
                          {/* Une seule pastille : le type, complété de « conventionnée » quand la case de
                              la fiche est cochée. La colonne Seuils ne garde que l'obligation. */}
                          <div className="pastille-organisation">
                            {l.conventionnee && peutEtreConventionnee(l.type) ? (
                              <Chip
                                teinte={ORGANISATION_TYPE_TEINTES[l.type] ?? "slate"}
                                classes="chip-liseree"
                              >
                                {ORGANISATION_TYPES[l.type] ?? l.type}
                                <br />
                                conventionnée
                              </Chip>
                            ) : (
                              <TypeOrganisation type={l.type} />
                            )}
                          </div>
                        </div>
                        {l.dossiers.length ? (
                          <details className="mt-1 small">
                            <summary className="text-muted" style={{ cursor: "pointer" }}>
                              {pluriel(l.dossiers.length, "dossier", "dossiers")}
                            </summary>
                            <ul className="list-unstyled mb-0 mt-1">
                              {l.dossiers.map((d) => (
                                <li key={d.reservationId}>
                                  <a href={`/reservations/${d.reservationId}`}>{d.numero}</a> ·{" "}
                                  {d.titre} · {d.espace} · {d.heures.toLocaleString("fr-FR")} h ·{" "}
                                  {montant(d.valeurReference)}
                                  {d.redevance ? ` − ${montant(d.redevance)} dus` : ""} →{" "}
                                  {montant(d.avantage)}
                                </li>
                              ))}
                            </ul>
                          </details>
                        ) : null}
                      </td>
                      <td className="text-center">{l.nbDossiers}</td>
                      <td className="text-center text-nowrap">
                        {l.heures.toLocaleString("fr-FR")} h
                      </td>
                      <td className="text-end text-nowrap">{montant(l.valeurReference)}</td>
                      <td className="text-end text-nowrap">{montant(l.redevance)}</td>
                      <td className="text-end text-nowrap fw-medium">{montant(l.avantage)}</td>
                      <td className="text-end text-nowrap">{montant(l.subventions)}</td>
                      <td className="text-end text-nowrap fw-semibold">
                        {montant(l.total)}
                        {fig ? (
                          <div
                            className="small fw-normal text-muted"
                            title={`Arrêté le ${dateCourte(fig.figeeAt)}`}
                          >
                            figé : {montant(fig.total)}
                            {ecart ? <Chip teinte="amber">écart</Chip> : null}
                          </div>
                        ) : null}
                      </td>
                      <td className="text-center">
                        <div className="d-flex flex-column align-items-center gap-1">
                          {f.certification ? (
                            <Chip
                              teinte="red"
                              classes="chip-deux-lignes"
                              titre="Subventions de la Ville au-delà du seuil : comptes annuels et commissaire aux comptes. Les subventions d'autres financeurs ne sont pas comptées ici."
                            >
                              Comptes certifiés
                            </Chip>
                          ) : f.convention ? (
                            <Chip
                              teinte={l.conventionnee ? "emerald" : "amber"}
                              classes="chip-deux-lignes"
                            >
                              Convention obligatoire
                            </Chip>
                          ) : null}
                          {!f.certification && !f.convention ? (
                            <span className="text-faint">—</span>
                          ) : null}
                        </div>
                      </td>
                      <td className="actions text-nowrap">
                        {peutEditer ? (
                          <form
                            method="POST"
                            action={`/valorisation/${l.organisationId}/attestation`}
                            className="d-inline"
                          >
                            <input type="hidden" name="csrf_token" value={csrf} />
                            <input type="hidden" name="exercice" value={exercice} />
                            <button
                              type="submit"
                              className="btn btn-ghost btn-icone btn-sm"
                              title={
                                fig?.documentId
                                  ? "Rééditer l'attestation sur la fiche de l'organisation"
                                  : "Déposer l'attestation sur la fiche de l'organisation (visible sur le portail)"
                              }
                              aria-label="Déposer l'attestation"
                            >
                              <Icone nom="cloud-upload" taille={14} />
                            </button>
                          </form>
                        ) : null}
                        <a
                          href={lienApercu(
                            `/valorisation/${l.organisationId}/attestation.pdf?exercice=${exercice}`,
                            `Attestation ${exercice}`,
                            `/valorisation?exercice=${exercice}`,
                          )}
                          className="btn btn-ghost btn-icone btn-sm"
                          title="Attestation annuelle (PDF)"
                          aria-label="Attestation annuelle (PDF)"
                        >
                          <Icone nom="printer" taille={14} />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <VideBloc
            icone="handshake"
            titre={`Aucune aide sur l'exercice ${exercice}`}
            texte="Aucune mise à disposition acquise ni subvention votée pour cet exercice."
          />
        )}
      </div>
    </>
  );
}
