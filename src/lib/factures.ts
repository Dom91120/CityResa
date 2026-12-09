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

/**
 * Une facture émise ne s'efface pas : elle s'annule par un AVOIR D'ANNULATION, qui la cite, porte
 * le motif et son montant. Ce que l'usager avait réglé lui revient (« À rembourser ») ; s'il
 * n'avait rien réglé, l'avoir solde la facture et se clôt aussitôt (« Sans remboursement »).
 * Une caution (dépôt de garantie) n'est pas une facture : elle s'annule sans avoir.
 */
export function estAvoirAnnulation(f: { type: string; origineId?: number | null }): boolean {
  return f.type === "avoir" && f.origineId != null;
}

/** La pièce s'annule-t-elle par un avoir ? Une facture, encore due ou déjà réglée. */
export function annulableParAvoir(f: { type: string; status: string }): boolean {
  return f.type !== "caution" && f.type !== "avoir" && ["a_payer", "payee"].includes(f.status);
}

/**
 * La pièce s'annule-t-elle d'un simple changement de statut ? Une caution que personne n'a
 * réglée, ou un avoir de trop-facturé pas encore remboursé (un avoir d'annulation, lui, reste).
 */
export function annulableSimplement(f: {
  type: string;
  status: string;
  origineId?: number | null;
}): boolean {
  if (f.type === "caution") return f.status === "a_payer";
  return f.type === "avoir" && !estAvoirAnnulation(f) && f.status === "a_rembourser";
}

/** Le statut de l'avoir d'annulation à sa naissance, selon ce que l'usager avait réglé. */
export function statutAvoirAnnulation(paye: number): "a_rembourser" | "imputee" {
  return paye > 0.005 ? "a_rembourser" : "imputee";
}

/** Ce qu'un avoir fait revenir à l'usager : tout son montant, sauf avoir d'annulation. */
export function montantRemboursement(f: {
  montantTtc: number;
  remboursement?: number | null;
}): number {
  return f.remboursement ?? f.montantTtc;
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
export function modeleFacture(f: {
  type: string;
  reservationId: number | null;
  origineId?: number | null;
}): string {
  // L'avoir d'annulation a son propre courriel : il cite la facture annulée et son motif.
  if (estAvoirAnnulation(f)) return "facture_annulee";
  if (f.type === "avoir") return "avoir_emis";
  return f.reservationId ? "facture_emise" : "facture_libre";
}

/** Les mots du courriel : un avoir se rembourse, une facture se règle, une caution se restitue. */
export function modalitesFacture(
  type: string,
  remboursement?: number | null,
  /** Le paiement en ligne (PayFiP) est ouvert : une facture se règle aussi depuis le portail. */
  enLigne = false,
): string {
  if (type === "avoir" && remboursement === 0)
    return "cet avoir solde la facture annulée ; vous n'avez rien à régler.";
  if (type === "caution")
    return "règlement en régie, par chèque à l'ordre du Trésor public ou par virement (coordonnées sur le document joint). La caution vous est restituée après l'état des lieux de sortie, sous réserve de dégradations.";
  return type === "avoir"
    ? "ce montant vous sera remboursé par la régie ; vous n'avez rien à régler."
    : `${enLigne ? "paiement en ligne par carte depuis votre espace, ou " : ""}règlement en régie, par chèque à l'ordre du Trésor public ou par virement (coordonnées sur la facture).`;
}

/**
 * Ce que la collectivité a reçu pour une pièce. Une caution constatée encaissée par l'agent
 * (chèque remis en main propre) est soldée sans règlement saisi : elle a reçu son montant.
 */
export function recuDe(f: {
  type: string;
  status: string;
  montantTtc: number;
  paiements: { montant: number }[];
}): number {
  const regle = Math.round(f.paiements.reduce((s, p) => s + p.montant, 0) * 100) / 100;
  if (regle > 0 || f.type !== "caution") return regle;
  return ["payee", "remboursee", "restit_part", "retenue"].includes(f.status) ? f.montantTtc : 0;
}
