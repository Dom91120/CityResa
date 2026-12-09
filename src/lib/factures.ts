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
    case "complement":
      return "facture complémentaire";
    case "caution":
      // Un dépôt de garantie n'est pas une facture.
      return "demande de caution";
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
 * un avoir a le sien (rien à régler), une facture libre aussi (pas de réservation à citer).
 */
export function modeleFacture(f: { type: string; reservationId: number | null }): string {
  if (f.type === "avoir") return "avoir_emis";
  return f.reservationId ? "facture_emise" : "facture_libre";
}

/** Les mots du courriel : un avoir se rembourse, une facture se règle, une caution se restitue. */
export function modalitesFacture(type: string): string {
  if (type === "caution")
    return "règlement en régie, par chèque à l'ordre du Trésor public ou par virement (coordonnées sur le document joint). La caution vous est restituée après l'état des lieux de sortie, sous réserve de dégradations.";
  return type === "avoir"
    ? "ce montant vous sera remboursé par la régie ; vous n'avez rien à régler."
    : "règlement en régie, par chèque à l'ordre du Trésor public ou par virement (coordonnées sur la facture).";
}
