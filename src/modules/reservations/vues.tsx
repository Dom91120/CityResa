/**
 * Sous-composants de la liste des réservations : la carte (thème Vert) et la ligne de
 * table d'un dossier.
 */
import { Vignette } from "@/components/documents";
import { Icone } from "@/components/icones";
import { Th } from "@/components/liste";
import { Frise, PastilleEspace, StatutResa, TypeOrganisation } from "@/components/macros";
import { cautionAttendue } from "@/lib/caution";
import type { ReservationStatus } from "@/lib/constantes";
import { statutSocle } from "@/lib/constantes";
import { type DossierDate, etatDate, etatDepuis } from "@/lib/etat-dossier";
import {
  dateCourte,
  dateMoyenne,
  depuis,
  espaceEtSite,
  montantOuGratuit,
  nomCourt,
  plage,
  plageHoraire,
  pluriel,
} from "@/lib/libelles";
import { demandeurDe, type ReservationListe } from "@/modules/reservations/requetes";

/** « Répondre » pour une demande à traiter, « Suivre » pour un dossier vivant, « Voir » sinon. */
export function libelleBouton(status: string): string {
  const s = status as ReservationStatus;
  if (s === "a_traiter" || s === "en_traitement") return "Répondre";
  if (s === "acceptee" || s === "a_regler" || s === "confirmee") return "Suivre";
  return "Voir";
}

/** Le bouton d'un dossier dit par sa couleur ce que celui-ci attend de l'agent. */
function classeBouton(status: string): string {
  const libelle = libelleBouton(status);
  if (libelle === "Répondre") return "btn-primary";
  return libelle === "Suivre" ? "btn-soft" : "btn-voir";
}

/** La pastille d'une caution pas encore reçue sur un dossier confirmé. */
function PastilleCaution({ r }: { r: ReservationListe }) {
  return cautionAttendue(r) ? <span className="chip chip-amber">Caution à encaisser</span> : null;
}

/**
 * Sous la pastille de statut du tableau, depuis quand le dossier est dans cet état : la date
 * seule, la pastille dit déjà lequel.
 */
export function DateEtat({ r }: { r: DossierDate }) {
  const etat = etatDate(r);
  return etat ? <small className="text-faint text-nowrap">{depuis(etat.date)}</small> : null;
}

/** La référence d'un dossier : son numéro (en gras), puis la date de réception de la demande. */
export function NumeroEtDate({ r }: { r: { numero: string; createdAt: Date } }) {
  return (
    <>
      <span className="fw-semibold" title="Numéro du dossier">
        {r.numero}
      </span>
      <span className="fw-normal date-reception" title="Date de réception de la demande">
        {" · "}
        {dateCourte(r.createdAt)}
      </span>
    </>
  );
}

export function CarteResa({ r }: { r: ReservationListe }) {
  const libelle = libelleBouton(statutSocle(r));
  const nb = r._count.creneaux;
  const etat = etatDepuis(r);
  const quoi = [r.nature?.label, r.participants ? pluriel(r.participants, "participant") : null]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="resa-carte resa-carte--agent">
      <a
        href={`/reservations/${r.id}`}
        className="lien-photo"
        aria-label={`Réservation ${r.numero}`}
      >
        <Vignette
          photo={r.espace.documents[0] ?? null}
          alt={r.espace.name}
          icone={r.espace.nature?.icon ?? "door-open"}
        />
      </a>
      {/* Titre, pastilles et numéro sur une seule ligne, sur toute la largeur de la carte. */}
      <div className="tete">
        <a href={`/reservations/${r.id}`} className="titre" title={r.title}>
          {r.title}
        </a>
        <StatutResa status={r.status} dossier={r} dossierId={r.id} />
        <PastilleCaution r={r} />
        <span className="numero">
          <NumeroEtDate r={r} />
        </span>
      </div>
      <div className="meta meta--serree">
        <span className="d-flex align-items-center gap-2">
          <PastilleEspace couleur={r.espace.color} />
          {espaceEtSite(r.espace)}
        </span>
        <span className="d-flex align-items-center gap-2">
          <Icone nom="users" taille={13} />
          <span className="text-truncate">{demandeurDe(r) || "Demandeur inconnu"}</span>
          <TypeOrganisation type={r.organisation?.type ?? null} />
        </span>
        {/* Le « quoi » sur sa ligne : la pastille du type clôt celle du demandeur. */}
        {quoi ? (
          <span className="d-flex align-items-center gap-2">
            <Icone nom="tag" taille={13} />
            {quoi}
          </span>
        ) : null}
        <span className="d-flex align-items-center gap-2">
          <Icone nom="calendar-days" taille={13} />
          {plage(r.startAt, r.endAt)}
          {nb > 1 ? <span className="chip chip-slate">{nb} créneaux</span> : null}
        </span>
      </div>
      <div className="droite">
        <Frise status={r.status} dossier={r} />
        {/* Texte et bouton sur la même ligne de base : centrés, un quart de pixel les sépare et se voit. */}
        <div className="d-flex align-items-baseline gap-2">
          {/* Depuis quand le dossier est dans son état (la réception se lit à côté du numéro). */}
          {etat ? <span className="text-faint small">{etat}</span> : null}
          <a
            href={`/reservations/${r.id}`}
            className={`btn btn-sm btn-dossier ${classeBouton(statutSocle(r))}`}
          >
            {libelle}
          </a>
        </div>
      </div>
    </div>
  );
}

export function TableResa({
  rows,
  pathname,
  search,
}: {
  rows: ReservationListe[];
  pathname: string;
  search: URLSearchParams;
}) {
  return (
    <div className="table-responsive">
      <table className="table table-hover table-compacte table-resas">
        <thead>
          <tr>
            <Th col="numero" label="Dossier" pathname={pathname} search={search} />
            <Th col="espace" label="Espace" pathname={pathname} search={search} />
            <Th col="organisation" label="Demandeur" pathname={pathname} search={search} />
            <Th col="date" label="Dates" pathname={pathname} search={search} />
            <Th col="statut" label="Statut" pathname={pathname} search={search} />
            <Th col="agent" label="Agent" pathname={pathname} search={search} />
            <Th
              col="montant"
              label="Montant"
              pathname={pathname}
              search={search}
              classes="text-end"
            />
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>
                <span className="cell2">
                  <a
                    href={`/reservations/${r.id}`}
                    className="fw-medium"
                    style={{ color: "var(--strong)" }}
                    title={r.title}
                  >
                    {r.title}
                  </a>
                  <small>
                    <NumeroEtDate r={r} />
                  </small>
                </span>
              </td>
              <td>
                <span className="d-flex align-items-center gap-2">
                  <PastilleEspace couleur={r.espace.color} />
                  <span className="cell2">
                    <span title={r.espace.name}>{nomCourt(r.espace)}</span>
                    <small title={r.espace.site.name}>{r.espace.site.name}</small>
                  </span>
                </span>
              </td>
              <td>
                <span className="cell2">
                  <span title={demandeurDe(r) || undefined}>{demandeurDe(r) || "—"}</span>
                  <small>
                    <TypeOrganisation type={r.organisation?.type ?? null} />
                  </small>
                </span>
              </td>
              <td className="text-nowrap">
                <span className="cell2">
                  <span>{dateMoyenne(r.startAt)}</span>
                  <small>{plageHoraire(r.startAt, r.endAt)}</small>
                  {r._count.creneaux > 1 ? <small>{r._count.creneaux} créneaux</small> : null}
                </span>
              </td>
              <td>
                <span className="d-flex flex-column align-items-start gap-1">
                  <StatutResa status={r.status} dossier={r} dossierId={r.id} />
                  <DateEtat r={r} />
                  <PastilleCaution r={r} />
                </span>
              </td>
              <td className="text-nowrap">
                {r.agent ? (
                  `${r.agent.firstName} ${r.agent.lastName}`.trim()
                ) : (
                  <span className="text-faint">—</span>
                )}
              </td>
              <td className="text-end text-nowrap">
                {montantOuGratuit(r.gratuit ? 0 : r.montantTtc)}
              </td>
              <td className="actions">
                <a
                  href={`/reservations/${r.id}`}
                  className={`btn btn-sm btn-dossier ${classeBouton(statutSocle(r))}`}
                >
                  {libelleBouton(statutSocle(r))}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
