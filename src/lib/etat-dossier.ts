/**
 * Depuis quand un dossier est dans son état : ce que la carte de la liste écrit sous la frise
 * (« signée le 14/11/2026 », « demande reçue il y a 2 j »). Logique PURE : etat-dossier.test.ts.
 */
import { RESERVATION_STATUS, type ReservationStatus, statutSocle } from "@/lib/constantes";
import { depuis } from "@/lib/libelles";

/** Les états dont la date ne se lit que dans l'historique (le dossier n'en garde pas le champ). */
export const ACTIONS_ETAT_HISTORISEES = [
  RESERVATION_STATUS.en_traitement.label,
  RESERVATION_STATUS.a_regler.label,
  RESERVATION_STATUS.confirmee.label,
];

export type DossierDate = {
  status: string;
  createdAt: Date;
  decisionAt: Date | null;
  signedAt: Date | null;
  cancelledAt: Date | null;
  /** Les lignes d'historique des changements d'état (l'action est le libellé du statut). */
  histories?: readonly { action: string; performedAt: Date }[];
};

/** La dernière entrée du dossier dans son état actuel, d'après l'historique. */
function entreeHistorisee(r: DossierDate): Date | null {
  const libelle = RESERVATION_STATUS[r.status as ReservationStatus]?.label;
  let derniere: Date | null = null;
  for (const h of r.histories ?? [])
    if (h.action === libelle && (!derniere || h.performedAt > derniere)) derniere = h.performedAt;
  return derniere;
}

/**
 * L'événement qui a mis le dossier dans son état, et sa date. Un dossier terminé ou archivé n'en
 * dit rien : la date de l'événement, déjà sur la carte, suffit. Sans date connue pour l'état
 * (dossier repris d'un autre outil), on retombe sur la réception de la demande.
 */
export function etatDate(r: DossierDate): { verbe: string; date: Date } | null {
  const recue = { verbe: "demande reçue", date: r.createdAt };
  const ou = (verbe: string, date: Date | null) => (date ? { verbe, date } : recue);
  switch (statutSocle(r) as ReservationStatus) {
    case "a_traiter":
      return recue;
    case "en_traitement":
      return ou("complément demandé", entreeHistorisee(r));
    case "acceptee":
      return ou("acceptée", r.decisionAt);
    case "a_regler":
      // Sans convention signée (parcours sans signature), le dossier attend son paiement
      // depuis son acceptation.
      return r.signedAt || !r.decisionAt
        ? ou("signée", r.signedAt ?? entreeHistorisee(r))
        : ou("acceptée", r.decisionAt);
    case "confirmee":
      return ou("confirmée", entreeHistorisee(r) ?? r.decisionAt);
    case "refusee":
      return ou("refusée", r.decisionAt);
    case "annulee":
      return ou("annulée", r.cancelledAt);
    default:
      return null;
  }
}

/** « signée le 14/11/2026 », « demande reçue il y a 2 j » ; null quand il n'y a rien à dire. */
export function etatDepuis(r: DossierDate, now: Date = new Date()): string | null {
  const e = etatDate(r);
  return e ? `${e.verbe} ${depuis(e.date, now)}` : null;
}
