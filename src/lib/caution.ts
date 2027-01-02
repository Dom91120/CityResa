/**
 * Cycle de la caution : attendue → encaissée → restituée ou retenue (en tout ou partie), la
 * restitution n'intervenant qu'après l'état des lieux de sortie ; une retenue au-delà d'un seuil
 * attend une seconde validation ; une caution encaissée trop longtemps après l'événement est en
 * alerte. Logique PURE : testée dans caution.test.ts.
 */

import { statutSocle } from "@/lib/constantes";
import { montant } from "@/lib/libelles";

export type CautionStatus =
  | "aucune"
  | "attendue"
  | "encaissee"
  | "restituee"
  | "retenue"
  | "retenue_a_valider";

export const CAUTION_STATUS: Record<
  CautionStatus,
  { label: string; teinte: string; aide: string }
> = {
  aucune: { label: "Sans caution", teinte: "slate", aide: "Aucune caution demandée." },
  attendue: { label: "Attendue", teinte: "amber", aide: "Demandée, pas encore reçue." },
  encaissee: {
    label: "Encaissée",
    teinte: "sky",
    aide: "Reçue ; restituée ou retenue après l'état des lieux de sortie.",
  },
  restituee: { label: "Restituée", teinte: "emerald", aide: "Rendue en totalité à l'usager." },
  retenue: { label: "Retenue", teinte: "red", aide: "Conservée en tout ou partie." },
  retenue_a_valider: {
    label: "Retenue à valider",
    teinte: "violet",
    aide: "Retenue décidée, en attente de la validation d'un administrateur.",
  },
};

export function lireStatutCaution(v: unknown): CautionStatus {
  return typeof v === "string" && v in CAUTION_STATUS ? (v as CautionStatus) : "aucune";
}

/** Pourquoi la caution ne peut pas être clôturée maintenant (null = possible). */
export function obstacleCloture(
  r: { cautionStatus: string; caution: number },
  edlSortie: boolean,
): string | null {
  if (r.caution <= 0 || r.cautionStatus === "aucune") return "Ce dossier n'a pas de caution.";
  if (r.cautionStatus === "attendue") return "La caution n'a pas été encaissée.";
  if (r.cautionStatus !== "encaissee") return "La caution est déjà clôturée.";
  if (!edlSortie) return "L'état des lieux de sortie n'a pas été fait.";
  return null;
}

/** États d'une caution que la collectivité n'a pas encore reçue. */
export const CAUTIONS_NON_RECUES: CautionStatus[] = ["aucune", "attendue"];

/**
 * La caution d'un dossier confirmé reste-t-elle à encaisser ? Elle est émise d'office au début du
 * dossier : il ne reste qu'à la recevoir, par le règlement de sa pièce ou le constat d'un agent.
 */
export function cautionAttendue(r: {
  status: string;
  caution: number;
  cautionStatus: string;
}): boolean {
  return (
    statutSocle(r) === "confirmee" &&
    r.caution > 0 &&
    CAUTIONS_NON_RECUES.includes(lireStatutCaution(r.cautionStatus))
  );
}

/** États d'une caution dont la collectivité détient encore la somme : à restituer ou à retenir. */
export const CAUTIONS_DETENUES: CautionStatus[] = ["encaissee", "retenue_a_valider"];
/** États d'une facture qui attendent encore un mouvement d'argent. */
export const FACTURES_EN_ATTENTE = ["a_payer", "a_rembourser"];

/**
 * Ce qui reste à solder sur un dossier clos (vide = rien) : l'archivage automatique attend que
 * la liste soit vide.
 */
export function suitesASolder(r: {
  cautionStatus: string;
  factures: readonly { status: string }[];
}): string[] {
  const suites: string[] = [];
  const dues = r.factures.filter((f) => f.status === "a_payer").length;
  const avoirs = r.factures.filter((f) => f.status === "a_rembourser").length;
  if (dues) suites.push(dues > 1 ? `${dues} factures à payer` : "une facture à payer");
  if (avoirs) suites.push(avoirs > 1 ? `${avoirs} avoirs à rembourser` : "un avoir à rembourser");
  const caution = lireStatutCaution(r.cautionStatus);
  if (caution === "encaissee") suites.push("la caution à restituer ou à retenir");
  if (caution === "retenue_a_valider") suites.push("une retenue sur caution à valider");
  return suites;
}

/**
 * Le statut de la pièce de caution une fois le dépôt soldé : « remboursee » si tout revient à
 * l'usager, « restit_part » après une retenue partielle, « retenue » si rien ne lui revient.
 */
export function statutPieceCaution(
  caution: number,
  retenu: number,
): "remboursee" | "restit_part" | "retenue" {
  if (retenu <= 0.005) return "remboursee";
  return retenu + 0.005 >= caution ? "retenue" : "restit_part";
}

/** Une retenue au-delà du seuil attend un second regard (seuil 0 = jamais). */
export function retenueAValider(montantRetenu: number, seuil: number): boolean {
  return seuil > 0 && montantRetenu > seuil;
}

/** Les manquements d'une retenue (vide = acceptable). */
export function verifierRetenue(
  montantRetenu: number,
  caution: number,
  motif: string | null,
  edl: { degats: boolean; observations: string | null; photos: number } | null,
): string[] {
  const erreurs: string[] = [];
  if (!(montantRetenu > 0)) erreurs.push("Indiquez le montant retenu.");
  if (montantRetenu > caution + 0.005)
    erreurs.push(`La retenue ne peut pas dépasser la caution (${montant(caution)}).`);
  if (!motif?.trim()) erreurs.push("Indiquez le motif de la retenue : il est transmis à l'usager.");
  if (!edl) erreurs.push("L'état des lieux de sortie n'a pas été fait.");
  else if (!edl.degats && !edl.observations?.trim() && !edl.photos)
    erreurs.push(
      "L'état des lieux de sortie ne constate rien (ni dégâts, ni observation, ni photo).",
    );
  return erreurs;
}

/** Caution encaissée ni restituée ni retenue plus de `delaiJours` après la fin de l'événement. */
export function cautionEnRetard(
  r: { cautionStatus: string; endAt: Date },
  now: Date,
  delaiJours: number,
): boolean {
  if (r.cautionStatus !== "encaissee") return false;
  return now.getTime() - r.endAt.getTime() > delaiJours * 86_400_000;
}

/** « Caution de 300,00 € retenue à hauteur de 120,00 € » */
export function decrireCaution(r: {
  caution: number;
  cautionStatus: string;
  cautionRetenue: number;
}): string {
  const s = lireStatutCaution(r.cautionStatus);
  if (s === "aucune" || r.caution <= 0) return "Aucune caution";
  const base = `Caution de ${montant(r.caution)}`;
  if (s === "retenue" || s === "retenue_a_valider") {
    const totale = r.cautionRetenue + 0.005 >= r.caution;
    return `${base} ${totale ? "retenue en totalité" : `retenue à hauteur de ${montant(r.cautionRetenue)}`}${s === "retenue_a_valider" ? " (validation en attente)" : ""}`;
  }
  return `${base} ${CAUTION_STATUS[s].label.toLowerCase()}`;
}
