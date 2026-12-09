/**
 * Le SIRET d'une organisation : quatorze chiffres (SIREN + NIC) dont la clé se vérifie. Il est
 * obligatoire pour une entreprise (c'est lui qui l'identifie sur une facture) et, pour les
 * autres organisations, seulement contrôlé quand il est saisi.
 */

/** Les types d'organisation qui doivent fournir un SIRET. */
export const TYPES_SIRET_EXIGE: readonly string[] = ["entreprise"];

export function siretExige(type: string): boolean {
  return TYPES_SIRET_EXIGE.includes(type);
}

/** Les chiffres seuls : espaces, points et tirets de présentation retirés. */
export function chiffresSiret(brut: string): string {
  return brut.replace(/[\s.\-\u00a0\u202f]/g, "");
}

function luhn(chiffres: string): boolean {
  let total = 0;
  for (let i = 0; i < chiffres.length; i++) {
    let d = chiffres.charCodeAt(chiffres.length - 1 - i) - 48;
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    total += d;
  }
  return total % 10 === 0;
}

/** Le SIREN de La Poste, dont les établissements ont une clé à part (somme multiple de 5). */
const SIREN_LA_POSTE = "356000000";

/** Quatorze chiffres et une clé juste. */
export function siretValide(brut: string): boolean {
  const c = chiffresSiret(brut);
  if (!/^\d{14}$/.test(c) || /^0{14}$/.test(c)) return false;
  if (c.startsWith(SIREN_LA_POSTE) && c !== `${SIREN_LA_POSTE}00048`) {
    let somme = 0;
    for (const d of c) somme += Number(d);
    return somme % 5 === 0;
  }
  return luhn(c);
}

/** « 123 456 789 00012 » ; la saisie telle quelle si elle n'a pas quatorze chiffres. */
export function formaterSiret(brut: string): string {
  const c = chiffresSiret(brut);
  if (!/^\d{14}$/.test(c)) return brut.trim();
  return `${c.slice(0, 3)} ${c.slice(3, 6)} ${c.slice(6, 9)} ${c.slice(9)}`;
}

/**
 * Le SIRET à enregistrer pour une organisation de ce type, mis en forme ; ou le reproche à faire
 * à la saisie (absent alors qu'il est exigé, mal formé, clé fausse).
 */
export function controlerSiret(
  type: string,
  brut: string | null | undefined,
): { siret: string | null; erreur: null } | { siret: null; erreur: string } {
  const saisi = (brut ?? "").trim();
  if (!saisi)
    return siretExige(type)
      ? { siret: null, erreur: "Indiquez le SIRET de l'entreprise (14 chiffres)." }
      : { siret: null, erreur: null };
  if (!/^\d{14}$/.test(chiffresSiret(saisi)))
    return { siret: null, erreur: "Le SIRET compte 14 chiffres." };
  if (!siretValide(saisi))
    return { siret: null, erreur: "Ce SIRET n'est pas valide : vérifiez les 14 chiffres." };
  return { siret: formaterSiret(saisi), erreur: null };
}
