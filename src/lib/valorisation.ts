/**
 * Valorisation des avantages en nature : pour chaque organisation et chaque exercice (année
 * civile), les heures mises à disposition, leur valeur de référence, la redevance réellement
 * due, l'avantage qui en résulte, les subventions en numéraire et le total soumis aux seuils
 * réglementaires (convention obligatoire au-delà de 23 000 €, comptes certifiés au-delà de
 * 153 000 €). Logique PURE : testée dans valorisation.test.ts.
 */
import type { Intervalle } from "@/lib/creneaux";
import { dureeMinutes } from "@/lib/creneaux";
import { parisParts } from "@/lib/paris-time";

const arrondi = (n: number) => Math.round(n * 100) / 100;

/** L'exercice (année civile de Paris) d'un instant. */
export function exerciceDe(d: Date): number {
  return Number(parisParts(d).dateKey.slice(0, 4));
}

/**
 * Les créneaux d'un dossier qui tombent dans l'exercice, et la part d'heures que cela représente.
 * Les heures sont toujours celles RÉSERVÉES : l'espace était mis à disposition et indisponible
 * pour tout autre, que l'usager soit venu moins longtemps ou pas du tout :
 * l'application ne constate pas les présences. L'appelant ne passe que les créneaux maintenus.
 */
export function partExercice(
  creneaux: readonly Intervalle[],
  exercice: number,
): { dedans: Intervalle[]; heures: number; part: number } {
  const dedans = creneaux.filter((c) => exerciceDe(c.startAt) === exercice);
  const reservees = (c: Intervalle) => dureeMinutes(c) / 60;
  const heures = dedans.reduce((s, c) => s + reservees(c), 0);
  const total = creneaux.reduce((s, c) => s + reservees(c), 0);
  return { dedans, heures: arrondi(heures), part: total > 0 ? heures / total : 0 };
}

/**
 * La valeur de référence des heures d'un espace : sa valeur horaire de valorisation si elle
 * est fixée, sinon le devis « tous profils » fourni par l'appelant.
 */
export function valeurReference(
  heures: number,
  valorisationHoraire: number | null | undefined,
  devisReference: number,
): number {
  if (valorisationHoraire !== null && valorisationHoraire !== undefined && valorisationHoraire >= 0)
    return arrondi(heures * valorisationHoraire);
  return arrondi(devisReference);
}

/** L'avantage en nature : la valeur de référence moins ce qui est réellement dû, jamais négatif. */
export function avantage(valeurRef: number, redevance: number): number {
  return arrondi(Math.max(0, valeurRef - redevance));
}

export type DossierValorise = {
  reservationId: number;
  numero: string;
  titre: string;
  espace: string;
  heures: number;
  valeurReference: number;
  redevance: number;
  avantage: number;
};

export type LigneValorisation = {
  organisationId: number;
  nom: string;
  type: string;
  conventionnee: boolean;
  nbDossiers: number;
  heures: number;
  valeurReference: number;
  redevance: number;
  avantage: number;
  subventions: number;
  total: number;
  dossiers: DossierValorise[];
};

/** Regroupe les dossiers valorisés par organisation et ajoute les subventions en numéraire. */
export function cumuler(
  dossiers: readonly (DossierValorise & {
    organisation: { id: number; name: string; type: string; conventionnee: boolean };
  })[],
  subventions: ReadonlyMap<number, number>,
  organisations: readonly { id: number; name: string; type: string; conventionnee: boolean }[] = [],
): LigneValorisation[] {
  const parOrg = new Map<number, LigneValorisation>();
  const ligne = (o: { id: number; name: string; type: string; conventionnee: boolean }) => {
    let l = parOrg.get(o.id);
    if (!l) {
      l = {
        organisationId: o.id,
        nom: o.name,
        type: o.type,
        conventionnee: o.conventionnee,
        nbDossiers: 0,
        heures: 0,
        valeurReference: 0,
        redevance: 0,
        avantage: 0,
        subventions: subventions.get(o.id) ?? 0,
        total: 0,
        dossiers: [],
      };
      parOrg.set(o.id, l);
    }
    return l;
  };
  for (const d of dossiers) {
    const l = ligne(d.organisation);
    l.nbDossiers += 1;
    l.heures += d.heures;
    l.valeurReference += d.valeurReference;
    l.redevance += d.redevance;
    l.avantage += d.avantage;
    l.dossiers.push(d);
  }
  // Les organisations subventionnées sans mise à disposition comptent aussi pour les seuils.
  for (const o of organisations) if ((subventions.get(o.id) ?? 0) > 0) ligne(o);
  return [...parOrg.values()]
    .map((l) => ({
      ...l,
      heures: arrondi(l.heures),
      valeurReference: arrondi(l.valeurReference),
      redevance: arrondi(l.redevance),
      avantage: arrondi(l.avantage),
      subventions: arrondi(l.subventions),
      total: arrondi(l.avantage + l.subventions),
    }))
    .sort((a, b) => b.total - a.total || a.nom.localeCompare(b.nom, "fr"));
}

/**
 * Une convention d'objectifs se conclut avec un organisme de droit privé (loi du 12 avril 2000,
 * art. 9-1) : une association, une entreprise. Un service de la Ville, une autre collectivité ou un
 * particulier ne sont pas « conventionnés », quoi que dise la case de leur fiche.
 */
export function peutEtreConventionnee(type: string | null | undefined): boolean {
  return Boolean(type) && !["service_interne", "collectivite", "particulier"].includes(type ?? "");
}

export type Seuils = { convention: number; certification: number };

/**
 * Les seuils franchis par les aides d'une organisation. Les deux ne comptent pas la même chose :
 * - la convention (loi n° 2000-321 du 12 avril 2000, art. 9-1 et 10) se juge sur le total des
 *   aides, une subvention étant une contribution « de toute nature », avantages en nature compris ;
 * - la certification des comptes (Code de commerce, art. L. 612-4) ne vise que les subventions en
 *   numéraire : une mise à disposition de salle n'y entre pas.
 * Seules les aides de la Ville sont connues : le seuil de certification s'apprécie en droit sur
 * toutes les subventions publiques reçues, il peut donc être franchi sans que cela se voie ici.
 * Ni l'un ni l'autre ne vaut pour un service, une collectivité ou un particulier : ces obligations
 * pèsent sur les organismes de droit privé (voir peutEtreConventionnee). La certification des
 * comptes (Code de commerce, art. L. 612-4) ne vise que les associations : une entreprise a ses
 * propres règles de commissariat aux comptes, sans rapport avec ce seuil.
 */
export function seuilsFranchis(
  aides: { total: number; subventions: number; type: string | null | undefined },
  s: Seuils,
): { convention: boolean; certification: boolean } {
  if (!peutEtreConventionnee(aides.type)) return { convention: false, certification: false };
  return {
    convention: s.convention > 0 && aides.total >= s.convention,
    certification:
      aides.type === "association" && s.certification > 0 && aides.subventions >= s.certification,
  };
}

/** Les organisations au-delà du seuil de convention qui n'en ont pas. */
/**
 * Le mot qui désigne celles qui dépassent le seuil sans convention : « association » tant qu'il n'y
 * a qu'elles (le cas courant), « organisation » dès qu'une entreprise est du nombre.
 */
export function motSansConvention(
  lignes: readonly { type: string }[],
): "association" | "organisation" {
  return lignes.every((l) => l.type === "association") ? "association" : "organisation";
}

export function sansConvention(
  lignes: readonly LigneValorisation[],
  s: Seuils,
): LigneValorisation[] {
  return lignes.filter((l) => seuilsFranchis(l, s).convention && !l.conventionnee);
}

/** Les totaux d'un exercice. */
export function totaux(lignes: readonly LigneValorisation[]) {
  const t = {
    organisations: lignes.length,
    heures: 0,
    valeurReference: 0,
    redevance: 0,
    avantage: 0,
    subventions: 0,
    total: 0,
  };
  for (const l of lignes) {
    t.heures += l.heures;
    t.valeurReference += l.valeurReference;
    t.redevance += l.redevance;
    t.avantage += l.avantage;
    t.subventions += l.subventions;
    t.total += l.total;
  }
  return {
    ...t,
    heures: arrondi(t.heures),
    valeurReference: arrondi(t.valeurReference),
    redevance: arrondi(t.redevance),
    avantage: arrondi(t.avantage),
    subventions: arrondi(t.subventions),
    total: arrondi(t.total),
  };
}

/** Les lignes de l'annexe du compte administratif (CSV). */
export function lignesAnnexe(
  exercice: number,
  lignes: readonly LigneValorisation[],
  s: Seuils,
): (string | number)[][] {
  const tete = [
    "Exercice",
    "Organisation",
    "Type",
    "Conventionnée",
    "Dossiers",
    "Heures",
    "Valeur de référence (€)",
    "Redevance due (€)",
    "Avantage en nature (€)",
    "Subventions (€)",
    "Total des aides (€)",
    `Seuil convention (${s.convention} €)`,
    `Seuil certification (${s.certification} € de subventions)`,
  ];
  return [
    tete,
    ...lignes.map((l) => {
      const f = seuilsFranchis(l, s);
      return [
        exercice,
        l.nom,
        l.type,
        l.conventionnee ? "oui" : "non",
        l.nbDossiers,
        l.heures,
        l.valeurReference,
        l.redevance,
        l.avantage,
        l.subventions,
        l.total,
        f.convention ? "dépassé" : "",
        f.certification ? "dépassé" : "",
      ];
    }),
  ];
}
