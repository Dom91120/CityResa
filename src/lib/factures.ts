/**
 * Règles pures des factures. Un avoir est une somme que la collectivité doit à l'usager : il ne
 * naît pas « À payer » mais « À rembourser », ne s'encaisse pas, n'a pas d'échéance et ne compte
 * ni dans le total à encaisser ni dans les relances ; il se clôt « Remboursée ».
 */

/** Le statut d'une facture à sa création, selon son type. */
export function statutInitialFacture(type: string): "a_payer" | "a_rembourser" {
  return type === "avoir" ? "a_rembourser" : "a_payer";
}

/** La facture attend-elle un règlement de l'usager ? (Seule une facture « À payer » s'encaisse.) */
export function encaissable(f: { status: string }): boolean {
  return f.status === "a_payer";
}

/** L'avoir attend-il son remboursement ? */
export function aRembourser(f: { status: string }): boolean {
  return f.status === "a_rembourser";
}

/** Le nom d'une facture dans une phrase (« Une facture d'acompte… a été émise »). */
export function nomFacture(type: string): string {
  switch (type) {
    case "acompte":
      return "facture d'acompte";
    case "solde":
      return "facture de solde";
    case "caution":
      return "facture de caution";
    case "frais":
      return "facture de frais d'annulation";
    case "avoir":
      return "avoir";
    default:
      return "facture";
  }
}

/**
 * Le modèle de courriel d'une facture : celui des réservations quand elle tient à un dossier ;
 * hors dossier, un avoir et une facture libre ont chacun le leur (rien à régler pour l'un, pas
 * de réservation à citer pour l'autre).
 */
export function modeleFacture(f: { type: string; reservationId: number | null }): string {
  if (f.reservationId) return "facture_emise";
  return f.type === "avoir" ? "avoir_emis" : "facture_libre";
}

/** Les mots du courriel et du PDF : un avoir se rembourse, une facture se règle. */
export function modalitesFacture(type: string): string {
  return type === "avoir"
    ? "ce montant vous sera remboursé par la régie ; vous n'avez rien à régler."
    : "règlement en régie, par chèque à l'ordre du Trésor public ou par virement (coordonnées sur la facture).";
}
