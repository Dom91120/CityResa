/**
 * Le cycle d'une demande de subvention. Règles pures.
 *
 * Déposée → instruction → (avis de la commission) → votée ou refusée → versée. La seule chose
 * que la loi impose est la délibération du conseil municipal, enregistrée au vote. Le passage
 * en commission est une étape d'organisation : le circuit du dossier dit s'il y passe
 * (`Definition.commission`) ; sans circuit, le dossier suit le cycle complet.
 */
import { SUBVENTION_STATUS } from "@/lib/constantes";

/** Statuts qui figent la demande (plus de modification). */
export const STATUTS_CLOS: readonly string[] = ["votee", "refusee", "versee"];

/** Statuts d'un dossier déposé que la Ville n'a pas encore tranché. */
export const STATUTS_EN_COURS: readonly string[] = ["deposee", "instruction", "avis"];

/** Les passages admis depuis chaque statut, selon que le dossier passe en commission ou non. */
export function transitionsSubvention(statut: string, commission: boolean): string[] {
  switch (statut) {
    case "brouillon":
      return ["deposee"];
    case "deposee":
      return ["instruction", "refusee"];
    case "instruction":
      return commission ? ["avis", "refusee"] : ["votee", "refusee"];
    case "avis":
      return ["votee", "refusee"];
    case "votee":
      return ["versee"];
    default:
      return [];
  }
}

/** Pourquoi un passage est refusé, en clair. */
export function refusDePassage(de: string, vers: string, commission: boolean): string {
  if (vers === "avis" && !commission)
    return "Le circuit de ce dossier ne passe pas par la commission : enregistrez directement le vote du conseil municipal.";
  if (de === "instruction" && vers === "votee" && commission)
    return "Le circuit de ce dossier passe par la commission : soumettez-le d'abord à son avis.";
  const nom = (s: string) => SUBVENTION_STATUS[s]?.label ?? s;
  return `Passage de « ${nom(de)} » à « ${nom(vers)} » impossible.`;
}

/** Les jalons de la frise d'un dossier, dans l'ordre. */
export function jalonsSubvention(commission: boolean): { cle: string; label: string }[] {
  return [
    { cle: "brouillon", label: "Rédaction" },
    { cle: "deposee", label: "Déposé" },
    { cle: "instruction", label: "Instruction" },
    ...(commission ? [{ cle: "avis", label: "Commission" }] : []),
    { cle: "votee", label: "Voté" },
    { cle: "versee", label: "Versé" },
  ];
}

export type AvisCommission = {
  avis: string;
  montant: number | null;
  date: Date | null;
  note: string | null;
};

/** L'avis de la commission s'enregistre tant que le dossier lui est soumis. */
export function avisCommissionOuvert(s: { status: string }): boolean {
  return s.status === "avis";
}

/**
 * La référence d'une délibération, telle qu'elle se lit sur le dossier et dans le courriel :
 * « Délibération n° 2027-014 du 12/02/2027 ». Vide sans date ni numéro.
 */
export function referenceDeliberation(
  d: { numero: string | null; date: string | null },
  devant = "Délibération",
): string {
  if (!d.numero && !d.date) return "";
  return [devant, d.numero ? `n° ${d.numero}` : "", d.date ? `du ${d.date}` : ""]
    .filter(Boolean)
    .join(" ");
}
