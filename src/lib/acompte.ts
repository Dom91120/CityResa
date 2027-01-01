/**
 * Le taux d'acompte d'une réservation : un taux général (réglage ACOMPTE_PCT) et, pour les types
 * d'usager qui en ont un, un taux propre (réglage ACOMPTE_PAR_TYPE, « association:0;entreprise:50 »).
 * Logique PURE : acompte.test.ts.
 */
import { ORGANISATION_TYPES } from "@/lib/constantes";

/** Le type d'usager → son taux d'acompte, en % du montant TTC. */
export type AcomptesParType = Record<string, number>;

/**
 * L'usager d'un devis : son profil tarifaire, son type (null : type inconnu, taux général) et,
 * s'il règle ses factures par virement hors de l'application, `horsAppli` (aucun acompte).
 */
export type UsagerDevis = { profilId: number | null; type: string | null; horsAppli?: boolean };

/** L'usager d'un devis depuis l'organisation du dossier ; sans organisation, un particulier. */
export function usagerDevis(
  org: { profilId: number | null; type: string; paiementHorsAppli: boolean } | null | undefined,
): UsagerDevis {
  return {
    profilId: org?.profilId ?? null,
    type: org?.type ?? "particulier",
    horsAppli: org?.paiementHorsAppli ?? false,
  };
}

/** Lit « association:0;entreprise:50 » ; les types inconnus et les taux invalides sont ignorés. */
/**
 * Les types d'usager à qui un taux d'acompte peut être réglé : tous, sauf le service de la
 * collectivité, qui ne paie rien (`exonerationDe`) et n'a donc pas d'acompte à régler.
 */
export function typesAvecAcompte<T extends string>(types: readonly T[]): T[] {
  return types.filter((t) => t !== "service_interne");
}

export function lireAcomptes(texte: string | null | undefined): AcomptesParType {
  const out: AcomptesParType = {};
  if (!texte) return out;
  for (const part of texte.split(/[;\n]/)) {
    const m = /^\s*([a-z_]+)\s*:\s*(\d+(?:[.,]\d+)?)\s*%?\s*$/.exec(part);
    if (!m || !(m[1] in ORGANISATION_TYPES) || m[1] in out) continue;
    out[m[1]] = Math.min(100, Math.max(0, Number(m[2].replace(",", "."))));
  }
  return out;
}

/** Les taux écrits, pour le réglage, dans l'ordre des types d'usager. */
export function ecrireAcomptes(a: AcomptesParType): string {
  return Object.keys(ORGANISATION_TYPES)
    .filter((t) => t in a)
    .map((t) => `${t}:${a[t]}`)
    .join(";");
}

/** Le taux d'un usager : celui de son type s'il en a un, sinon le taux général. */
export function tauxAcompte(
  general: number,
  parType: AcomptesParType,
  type: string | null,
): number {
  return type !== null && type in parType ? parType[type] : general;
}

/**
 * Le taux d'acompte d'un usager : aucun s'il règle hors de l'application (rien n'attend son
 * règlement), sinon le taux de son type ou le taux général.
 */
export function tauxAcompteDe(
  general: number,
  parType: AcomptesParType,
  usager: UsagerDevis,
): number {
  return usager.horsAppli ? 0 : tauxAcompte(general, parType, usager.type);
}

/** Le code du profil tarifaire qui dit une association extérieure à la commune. */
export const PROFIL_ASSOCIATION_EXTERIEURE = "association_exterieure";

/**
 * Le réglage (« paient la redevance », « versent la caution ») qui vaut pour une association,
 * selon son profil tarifaire :
 * celui des associations extérieures pour le profil « Association extérieure », celui des
 * associations de la commune pour tout autre profil (ou sans profil). La collectivité règle les
 * deux séparément, secteur par secteur.
 */
export function reglageDesAssociations(
  reglages: { commune: Record<string, boolean>; exterieure: Record<string, boolean> },
  profilCode: string | null | undefined,
): Record<string, boolean> {
  return profilCode === PROFIL_ASSOCIATION_EXTERIEURE ? reglages.exterieure : reglages.commune;
}

/**
 * Les associations sont-elles dispensées de payer sur ce secteur ? `paient` : le réglage par
 * secteur (« Les associations paient ») ; un secteur absent paie.
 */
export function associationExoneree(
  paient: Record<string, boolean>,
  secteur: string,
  type: string | null,
): boolean {
  return type === "association" && paient[secteur] === false;
}

/**
 * La gratuité d'office d'un demandeur, sans décision d'un agent : un service de la collectivité ne
 * se facture rien à elle-même (ni redevance, ni option, ni matériel, donc ni acompte ni facture),
 * quel que soit le secteur ; une association suit le réglage de son secteur. `null` : il paie.
 */
export function exonerationDe(
  paient: Record<string, boolean>,
  secteur: string,
  type: string | null,
): "service" | "association" | null {
  if (type === "service_interne") return "service";
  return associationExoneree(paient, secteur, type) ? "association" : null;
}

/**
 * Les associations sont-elles dispensées de caution sur ce secteur ? `versent` : le réglage par
 * secteur (« Les associations versent la caution ») ; un secteur absent la verse. Indépendant de
 * la redevance : une association peut payer sans caution, ou ne rien payer et verser la caution.
 */
export function associationSansCaution(
  versent: Record<string, boolean>,
  secteur: string,
  type: string | null,
): boolean {
  return type === "association" && versent[secteur] === false;
}

/**
 * Ce demandeur est-il dispensé de la caution de l'espace ? Un service de la collectivité ne se
 * verse pas de caution à elle-même ; une association suit le réglage de son secteur.
 */
export function dispenseDeCaution(
  versent: Record<string, boolean>,
  secteur: string,
  type: string | null,
): boolean {
  return type === "service_interne" || associationSansCaution(versent, secteur, type);
}

/**
 * La caution de l'espace est-elle demandée sur ce dossier ? Jamais à un demandeur dispensé ; sur
 * un créneau de saison attribué par une campagne, seulement si la collectivité l'a réglé ainsi
 * (ce réglage ne dispense de rien : il s'ajoute à celui du secteur).
 */
export function cautionDemandee(
  dispense: boolean,
  deCampagne: boolean,
  cautionSurCampagnes: boolean,
): boolean {
  if (dispense) return false;
  return !deCampagne || cautionSurCampagnes;
}

/** Les taux en clair, pour l'aide du réglage et la page d'aide. */
export function decrireAcomptes(general: number, parType: AcomptesParType): string {
  const propres = Object.keys(ORGANISATION_TYPES)
    .filter((t) => t in parType)
    .map((t) => `${ORGANISATION_TYPES[t].toLowerCase()} ${parType[t]} %`);
  return propres.length ? `${general} %, sauf ${propres.join(", ")}` : `${general} %`;
}
