/**
 * Processus et circuits : la partie PURE.
 *
 * Un circuit décrit, pour un type de dossier, à quel service il revient (règle
 * d'aiguillage) et quels contrôles s'ajoutent au cycle de fond (relecture,
 * avis, visa), à quelles conditions et par qui. Rien ici ne touche la base : les
 * conditions s'évaluent sur des « faits » calculés ailleurs (src/server/circuits.ts).
 *
 * Tout est en listes fermées (critères, natures, intervenants) : la Ville compose, elle
 * ne programme pas.
 */
import {
  etapesFrise,
  RESERVATION_STATUS,
  type ReservationStatus,
  SUBVENTION_STATUS,
} from "@/lib/constantes";
import {
  controlerParcours,
  faitSigner,
  lireParcours,
  memeParcours,
  type Parcours,
  parcoursEffectif,
  permetComplement,
  traitsParcours,
} from "@/lib/parcours-circuit";
import { jalonsSubvention } from "@/lib/subventions";

// ── Critères ──

export type TypeCritere = "bool" | "liste" | "nombre";

/** Les types de dossier qui suivent un circuit. */
export const OBJETS = {
  reservation: "Réservations",
  subvention: "Subventions",
  campagne: "Campagnes de créneaux",
} as const;
export type Objet = keyof typeof OBJETS;

export function lireObjet(v: unknown): Objet {
  return v === "subvention" || v === "campagne" ? v : "reservation";
}

export type Critere = {
  cle: string;
  label: string;
  type: TypeCritere;
  groupe: "Espace" | "Demandeur" | "Dossier";
  /** Pour une liste : ses valeurs fixes, ou la source à charger (espaces, sites, profils). */
  options?: readonly (readonly [string, string])[];
  source?: "espaces" | "sites" | "profils" | "secteurs";
  /** Les types de dossier auxquels le critère s'applique ; absent = les réservations. */
  objets?: readonly Objet[];
  /** Pour un nombre : unité affichée. */
  unite?: string;
  aide?: string;
  /** Une aide propre à un type de dossier : elle remplace `aide` pour ce type. */
  aides?: Partial<Record<Objet, string>>;
};

export const CRITERES: readonly Critere[] = [
  {
    cle: "secteur",
    label: "Secteur de l'espace",
    type: "liste",
    groupe: "Espace",
    objets: ["reservation", "campagne"],
    aides: { campagne: "Le secteur des espaces de la campagne, s'ils sont tous du même." },
    options: [
      ["salle", "Salles"],
      ["sport", "Sports"],
    ],
  },
  { cle: "site", label: "Site", type: "liste", groupe: "Espace", source: "sites" },
  { cle: "espace", label: "Espace", type: "liste", groupe: "Espace", source: "espaces" },
  {
    cle: "type_demandeur",
    label: "Type de demandeur",
    type: "liste",
    groupe: "Demandeur",
    options: [
      ["association", "Association"],
      ["entreprise", "Entreprise"],
      ["particulier", "Particulier"],
      ["service_interne", "Service de la Ville"],
      ["collectivite", "Autre collectivité"],
      ["autre", "Autre"],
    ],
  },
  {
    cle: "profil",
    label: "Profil tarifaire",
    type: "liste",
    groupe: "Demandeur",
    source: "profils",
  },
  {
    cle: "sportive",
    label: "Association sportive",
    type: "bool",
    groupe: "Demandeur",
    objets: ["reservation", "subvention"],
  },
  {
    cle: "conventionnee",
    label: "Association conventionnée",
    type: "bool",
    groupe: "Demandeur",
    objets: ["reservation", "subvention"],
  },
  {
    cle: "type_subvention",
    label: "Type de subvention",
    type: "liste",
    groupe: "Dossier",
    objets: ["subvention"],
    options: [
      ["fonctionnement", "Fonctionnement"],
      ["projet", "Projet"],
      ["exceptionnelle", "Exceptionnelle"],
      ["investissement", "Investissement"],
    ],
  },
  {
    cle: "nature_demande",
    label: "Nature de la demande",
    type: "liste",
    groupe: "Dossier",
    objets: ["subvention"],
    options: [
      ["premiere", "Première demande"],
      ["renouvellement", "Renouvellement"],
    ],
  },
  {
    cle: "secteur_instruction",
    label: "Secteur d'instruction",
    type: "liste",
    groupe: "Dossier",
    source: "secteurs",
    objets: ["subvention"],
    aide: "Renseigné par l'agent après le dépôt : le dossier est alors aiguillé de nouveau.",
  },
  {
    cle: "montant_demande",
    label: "Montant demandé",
    type: "nombre",
    groupe: "Dossier",
    unite: "€",
    objets: ["subvention"],
  },
  {
    cle: "fiche_validee",
    label: "Fiche de l'usager validée",
    type: "bool",
    groupe: "Demandeur",
  },
  {
    cle: "derogation_delai",
    label: "Demande hors du délai de l'espace",
    type: "bool",
    groupe: "Dossier",
    aide: "L'événement commence avant le délai minimal de réservation de l'espace.",
  },
  { cle: "public", label: "Événement ouvert au public", type: "bool", groupe: "Dossier" },
  { cle: "recurrent", label: "Réservation récurrente", type: "bool", groupe: "Dossier" },
  { cle: "materiel", label: "Matériel demandé", type: "bool", groupe: "Dossier" },
  {
    cle: "origine",
    label: "Origine de la demande",
    type: "liste",
    groupe: "Dossier",
    options: [
      ["portail", "Portail"],
      ["backoffice", "Back-office"],
    ],
  },
  { cle: "montant", label: "Montant TTC", type: "nombre", groupe: "Dossier", unite: "€" },
  {
    cle: "participants",
    label: "Participants",
    type: "nombre",
    groupe: "Dossier",
    unite: "pers.",
  },
  {
    cle: "jours_avant",
    label: "Jours avant l'événement",
    type: "nombre",
    groupe: "Dossier",
    unite: "j",
  },
];

const PAR_CLE = new Map(CRITERES.map((c) => [c.cle, c]));

/** Les critères proposés pour un type de dossier. */
export function criteresDe(objet: Objet): Critere[] {
  return CRITERES.filter((c) => (c.objets ?? ["reservation"]).includes(objet)).map((c) =>
    c.aides?.[objet] ? { ...c, aide: c.aides[objet] } : c,
  );
}

export function critere(cle: string): Critere | undefined {
  return PAR_CLE.get(cle);
}

/** Ce que l'on sait d'un dossier au moment d'évaluer une règle. */
export type Faits = Record<string, string | number | boolean | null>;

/** Un test : `valeur` est un booléen, une liste de valeurs admises, ou une borne. */
export type Test =
  | { champ: string; op: "est"; valeur: boolean }
  | { champ: string; op: "parmi"; valeur: string[] }
  | { champ: string; op: "min" | "max"; valeur: number };

/** Des tests réunis par « et » (tous) ou par « ou » (au moins un). */
export type Condition = { mode: "tous" | "un"; tests: Test[] };

export function testVrai(t: Test, faits: Faits): boolean {
  const v = faits[t.champ];
  if (v === null || v === undefined) return false;
  if (t.op === "est") return Boolean(v) === t.valeur;
  if (t.op === "parmi") return t.valeur.includes(String(v));
  const n = Number(v);
  if (!Number.isFinite(n)) return false;
  return t.op === "min" ? n >= t.valeur : n <= t.valeur;
}

/** Une condition absente ou vide est toujours vraie. */
export function conditionVraie(c: Condition | null | undefined, faits: Faits): boolean {
  if (!c?.tests.length) return true;
  return c.mode === "un"
    ? c.tests.some((t) => testVrai(t, faits))
    : c.tests.every((t) => testVrai(t, faits));
}

/** Nettoie une condition lue d'un formulaire ou de la base : critères connus, valeurs typées. */
export function lireCondition(brut: unknown): Condition | null {
  if (!brut || typeof brut !== "object") return null;
  const b = brut as { mode?: unknown; tests?: unknown };
  if (!Array.isArray(b.tests)) return null;
  const tests: Test[] = [];
  for (const x of b.tests as { champ?: unknown; op?: unknown; valeur?: unknown }[]) {
    const c = critere(String(x?.champ ?? ""));
    if (!c) continue;
    if (c.type === "bool" && x.op === "est" && typeof x.valeur === "boolean")
      tests.push({ champ: c.cle, op: "est", valeur: x.valeur });
    else if (c.type === "liste" && x.op === "parmi" && Array.isArray(x.valeur)) {
      const valeur = [...new Set(x.valeur.map(String).filter(Boolean))];
      if (valeur.length) tests.push({ champ: c.cle, op: "parmi", valeur });
    } else if (c.type === "nombre" && (x.op === "min" || x.op === "max")) {
      const n = Number(x.valeur);
      if (Number.isFinite(n)) tests.push({ champ: c.cle, op: x.op, valeur: n });
    }
  }
  return tests.length ? { mode: b.mode === "un" ? "un" : "tous", tests } : null;
}

/** Libellés des valeurs de liste chargées en base (espaces, sites, profils). */
export type Libelles = Partial<Record<string, Record<string, string>>>;

function libelleValeur(c: Critere, v: string, libelles: Libelles): string {
  const fixe = c.options?.find(([k]) => k === v)?.[1];
  return fixe ?? libelles[c.cle]?.[v] ?? `#${v}`;
}

export function decrireTest(t: Test, libelles: Libelles = {}): string {
  const c = critere(t.champ);
  if (!c) return t.champ;
  if (t.op === "est") return t.valeur ? c.label : `${c.label} : non`;
  if (t.op === "parmi")
    return `${c.label} : ${t.valeur.map((v) => libelleValeur(c, v, libelles)).join(" ou ")}`;
  return `${c.label} ${t.op === "min" ? "≥" : "≤"} ${t.valeur}${c.unite ? ` ${c.unite}` : ""}`;
}

/** « Type de demandeur : Association et Secteur de l'espace : Salles ». */
export function decrireCondition(
  c: Condition | null | undefined,
  libelles: Libelles = {},
  siVide = "Toujours",
): string {
  if (!c?.tests.length) return siVide;
  return c.tests.map((t) => decrireTest(t, libelles)).join(c.mode === "un" ? " ou " : " et ");
}

// ── Contrôles ──

export const NATURES = {
  relecture: {
    label: "Relecture",
    bloquante: true,
    icone: "eye",
    teinte: "sky",
    aide: "Un second regard avant que la décision parte à l'usager.",
    issues: ["Relu, bon pour envoi", "À revoir"],
  },
  avis: {
    label: "Avis",
    bloquante: false,
    icone: "message-circle",
    teinte: "violet",
    aide: "Un avis consultatif : il éclaire la décision sans la retenir.",
    issues: ["Avis favorable", "Avis défavorable"],
  },
  visa: {
    label: "Visa",
    bloquante: true,
    icone: "stamp",
    teinte: "amber",
    aide: "Un accord préalable : sans lui, le dossier ne peut pas être accepté.",
    issues: ["Visa accordé", "Visa refusé"],
  },
} as const;

export type Nature = keyof typeof NATURES;

/** Le moment du cycle de fond où le contrôle s'insère. */
export const MOMENTS = {
  avant_acceptation: "Avant l'acceptation de la demande",
  avant_refus: "Avant le refus de la demande",
  avant_annulation: "Avant une annulation par la collectivité",
  avant_requisition: "Avant une réquisition pour la Ville",
  avant_retenue: "Avant une retenue sur caution",
  avant_facture: "Avant l'émission d'une facture",
  avant_vote: "Avant le vote de la subvention",
  avant_versement: "Avant le versement de la subvention",
  avant_notification: "Avant de prévenir les demandeurs",
} as const;
export type Moment = keyof typeof MOMENTS;

/** Ce qu'un contrôle bloquant retient, selon son moment (« retient l'acceptation »). */
export const RETENU: Record<Moment, string> = {
  avant_acceptation: "l'acceptation",
  avant_refus: "le refus",
  avant_annulation: "l'annulation",
  avant_requisition: "la réquisition",
  avant_retenue: "la retenue sur caution",
  avant_facture: "l'émission de la facture",
  avant_vote: "le vote",
  avant_versement: "le versement",
  avant_notification: "l'envoi des décisions",
};

/**
 * Les statuts d'une réservation pendant lesquels un contrôle de ce moment a un sens : on
 * n'attend plus un visa de refus sur un dossier accepté, ni un visa d'annulation sur un
 * dossier clos.
 */
export const STATUTS_DU_MOMENT: Record<Moment, readonly string[]> = {
  avant_acceptation: ["a_traiter", "en_traitement"],
  avant_refus: ["a_traiter", "en_traitement"],
  avant_annulation: ["a_traiter", "en_traitement", "acceptee", "a_regler", "confirmee"],
  avant_requisition: ["acceptee", "a_regler", "confirmee"],
  // La caution se retient après l'événement, tant que le dossier n'est pas archivé.
  avant_retenue: ["confirmee", "terminee"],
  // Une facture s'émet d'un dossier accepté jusqu'à sa clôture.
  avant_facture: ["acceptee", "a_regler", "confirmee", "terminee"],
  avant_vote: ["deposee", "instruction", "avis"],
  avant_versement: ["votee"],
  // Une campagne se nomme « instruction » pendant l'arbitrage ; les décisions partent ensuite.
  avant_notification: ["instruction"],
};

/**
 * Où un contrôle se dessine sur le parcours : avant la décision du dossier, ou après elle
 * (annulation, réquisition, retenue, facture, versement).
 */
export type Emplacement = "avant" | "apres";
const TARDIFS: readonly Moment[] = [
  "avant_annulation",
  "avant_requisition",
  "avant_retenue",
  "avant_facture",
  "avant_versement",
];
export function emplacementDe(moment: Moment): Emplacement {
  return TARDIFS.includes(moment) ? "apres" : "avant";
}

/** Les moments qu'un type de dossier admet à un emplacement du parcours. */
export function momentsDe(objet: Objet, emplacement: Emplacement): Moment[] {
  return INSERTION[objet].moments.filter((m) => emplacementDe(m) === emplacement);
}

/**
 * Le voisin avec lequel un contrôle échange sa place : le précédent ou le suivant du même
 * emplacement, puisque c'est là qu'ils se lisent l'un sous l'autre. Rien s'il est au bout.
 */
export function voisinDe(etapes: readonly Etape[], cle: string, sens: "monter" | "descendre") {
  const i = etapes.findIndex((e) => e.cle === cle);
  if (i < 0) return -1;
  const ou = emplacementDe(etapes[i].moment);
  const pas = sens === "monter" ? -1 : 1;
  for (let j = i + pas; j >= 0 && j < etapes.length; j += pas)
    if (emplacementDe(etapes[j].moment) === ou) return j;
  return -1;
}

/** Les contrôles, celui-ci déplacé d'un rang parmi ceux de son emplacement. */
export function deplacerEtape(
  etapes: readonly Etape[],
  cle: string,
  sens: "monter" | "descendre",
): Etape[] {
  const i = etapes.findIndex((e) => e.cle === cle);
  const j = voisinDe(etapes, cle, sens);
  const suite = [...etapes];
  if (j < 0) return suite;
  [suite[i], suite[j]] = [suite[j], suite[i]];
  return suite;
}

export function lireMoment(v: unknown, objet: Objet = "reservation"): Moment {
  const moments = INSERTION[objet].moments;
  return moments.includes(v as Moment) ? (v as Moment) : moments[0];
}

/** Le moment où s'insèrent les contrôles d'un type de dossier, et les natures qu'il admet. */
export const INSERTION: Record<
  Objet,
  { moments: readonly Moment[]; natures: readonly Nature[]; titre: string }
> = {
  reservation: {
    moments: [
      "avant_acceptation",
      "avant_refus",
      "avant_annulation",
      "avant_requisition",
      "avant_retenue",
      "avant_facture",
    ],
    natures: ["relecture", "avis", "visa"],
    titre: "Contrôles du circuit",
  },
  subvention: {
    moments: ["avant_vote", "avant_versement"],
    natures: ["relecture", "avis", "visa"],
    titre: "Contrôles avant le vote et avant le versement",
  },
  campagne: {
    moments: ["avant_notification"],
    natures: ["relecture", "avis", "visa"],
    titre: "Contrôles avant de prévenir les demandeurs",
  },
};

export type Intervenant =
  | { type: "service"; id: number }
  | { type: "service_dossier" }
  | { type: "responsable_dossier" }
  | { type: "delegation"; id: number }
  | { type: "role"; role: string };

export const TYPES_INTERVENANT: Record<Intervenant["type"], string> = {
  service: "Un service",
  service_dossier: "Le service du dossier",
  responsable_dossier: "Le responsable du service du dossier",
  delegation: "L'élu d'une délégation",
  role: "Les comptes d'un rôle",
};

// ── Règle de réunion : quand plusieurs personnes sont attendues ──

export const REUNIONS = {
  un: {
    label: "Une réponse suffit",
    court: "une réponse suffit",
    aide: "La première personne qui répond clôt le contrôle.",
  },
  tous: {
    label: "Tous doivent répondre",
    court: "accord de tous",
    aide: "Le contrôle est validé quand chacun a donné son accord ; un seul refus le refuse.",
  },
  majorite: {
    label: "La majorité",
    court: "à la majorité",
    aide: "Le contrôle est validé dès que plus de la moitié a donné son accord ; il est refusé quand cette majorité n'est plus atteignable.",
  },
} as const;
export type Reunion = keyof typeof REUNIONS;

export function lireReunion(v: unknown): Reunion {
  return v === "tous" || v === "majorite" ? v : "un";
}

/**
 * L'issue d'un contrôle d'après les réponses reçues : validé, refusée, ou `null` tant qu'il en
 * manque. Une personne qui a répondu compte, même si elle n'est plus attendue depuis.
 */
export function issueReunion(
  regle: Reunion,
  attendus: readonly string[],
  reponses: readonly { userId: string; accord: boolean }[],
): "validee" | "refusee" | null {
  if (!reponses.length) return null;
  if (regle === "un") return reponses[0].accord ? "validee" : "refusee";
  const accords = new Set(reponses.filter((r) => r.accord).map((r) => r.userId));
  const refus = reponses.filter((r) => !r.accord).length;
  if (regle === "tous") {
    if (refus) return "refusee";
    return attendus.length && attendus.every((id) => accords.has(id)) ? "validee" : null;
  }
  const n = new Set([...attendus, ...reponses.map((r) => r.userId)]).size;
  if (accords.size * 2 > n) return "validee";
  return refus * 2 >= n ? "refusee" : null;
}

/** Ce qui se passe quand personne n'a répondu à l'échéance d'un contrôle. */
export const A_ECHEANCE = {
  relance: {
    label: "Relancer",
    court: "",
    aide: "Les personnes attendues sont relancées une fois ; le contrôle continue d'attendre.",
  },
  accord: {
    label: "Tenir le contrôle pour accordé",
    court: "accord d'office à l'échéance",
    aide: "Sans réponse dans le délai, le contrôle est validé d'office : le silence vaut accord.",
  },
} as const;
export type AEcheance = keyof typeof A_ECHEANCE;

export function lireAEcheance(v: unknown): AEcheance {
  return v === "accord" ? "accord" : "relance";
}

/** L'échéance indicative d'un contrôle demandé à `depuis` ; null sans délai. */
export function echeanceDe(depuis: Date, delaiJours: number): Date | null {
  return delaiJours > 0 ? new Date(depuis.getTime() + delaiJours * 86_400_000) : null;
}

/** Ceux dont la réponse est encore attendue. */
export function restantARepondre<T extends { id: string }>(
  attendus: readonly T[],
  reponses: readonly { userId: string }[],
): T[] {
  return attendus.filter((a) => !reponses.some((r) => r.userId === a.id));
}

export type Etape = {
  cle: string;
  libelle: string;
  /** Ce que l'usager lit pendant le contrôle ; vide = contrôle invisible de l'usager. */
  libelleUsager: string;
  nature: Nature;
  moment: Moment;
  intervenant: Intervenant;
  condition: Condition | null;
  /** Délai indicatif, en jours ; 0 = sans échéance. */
  delaiJours: number;
  /** Combien de réponses closent le contrôle quand il s'adresse à plusieurs personnes. */
  reunion: Reunion;
  /** À l'échéance sans réponse : une relance, ou le contrôle tenu pour accordé. */
  aEcheance: AEcheance;
  /** Mis en copie : prévenus de la demande et de la réponse, sans avoir à répondre. */
  copie?: Intervenant | null;
  /** Consigne propre au contrôle, ajoutée au courriel de demande (ce qu'il faut regarder…). */
  consigne?: string;
  /** Joindre au courriel de demande le document du dossier (convention, dossier de subvention). */
  joindre?: boolean;
};

export const CONSIGNE_MAX = 600;

export type Definition = {
  /** Règle d'aiguillage : le circuit prend les dossiers qui la vérifient. */
  condition: Condition | null;
  /** Service auquel le dossier est confié. */
  serviceId: number | null;
  etapes: Etape[];
  /**
   * Les statuts et les passages propres à ce circuit de réservation. Absent : le dossier suit
   * le cycle d'origine (`parcoursEffectif`). Lu par le serveur pour décider des passages (§ 9, lot 3a).
   */
  parcours?: Parcours;
  /**
   * Circuit de subvention : `false` quand ses dossiers ne passent pas par la commission (de
   * l'instruction directement au vote). Absent : ils y passent (`passeEnCommission`).
   */
  commission?: false;
};

/** Les dossiers de ce circuit de subvention passent-ils par la commission avant le vote ? */
export function passeEnCommission(def: Pick<Definition, "commission"> | null | undefined): boolean {
  return def?.commission !== false;
}

export const DEFINITION_VIDE: Definition = { condition: null, serviceId: null, etapes: [] };

function lireIntervenant(brut: unknown): Intervenant | null {
  const b = (brut ?? {}) as { type?: unknown; id?: unknown; role?: unknown };
  const id = Number(b.id);
  switch (b.type) {
    case "service":
      return Number.isInteger(id) && id > 0 ? { type: "service", id } : null;
    case "delegation":
      return Number.isInteger(id) && id > 0 ? { type: "delegation", id } : null;
    case "service_dossier":
      return { type: "service_dossier" };
    case "responsable_dossier":
      return { type: "responsable_dossier" };
    case "role":
      return typeof b.role === "string" && b.role ? { type: "role", role: b.role } : null;
    default:
      return null;
  }
}

/** Clé de contrôle : minuscules, chiffres et tirets. */
export function cleEtape(libelle: string, prises: readonly string[] = []): string {
  const base =
    libelle
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "etape";
  let cle = base;
  for (let i = 2; prises.includes(cle); i++) cle = `${base}-${i}`;
  return cle;
}

/** Nettoie une définition lue de la base : ce qui est illisible est écarté, jamais deviné. */
export function lireDefinition(brut: unknown): Definition {
  const b = (brut ?? {}) as { condition?: unknown; serviceId?: unknown; etapes?: unknown };
  const etapes: Etape[] = [];
  for (const x of Array.isArray(b.etapes) ? (b.etapes as Record<string, unknown>[]) : []) {
    const intervenant = lireIntervenant(x?.intervenant);
    const nature = String(x?.nature ?? "");
    const cle = String(x?.cle ?? "");
    if (!intervenant || !(nature in NATURES) || !/^[a-z0-9-]{1,40}$/.test(cle)) continue;
    if (etapes.some((e) => e.cle === cle)) continue;
    const moment: Moment =
      typeof x.moment === "string" && x.moment in MOMENTS
        ? (x.moment as Moment)
        : "avant_acceptation";
    etapes.push({
      cle,
      libelle: String(x.libelle ?? "").slice(0, 120),
      libelleUsager: String(x.libelleUsager ?? "").slice(0, 160),
      nature: nature as Nature,
      moment,
      intervenant,
      condition: lireCondition(x.condition),
      delaiJours: Math.max(0, Math.min(365, Math.trunc(Number(x.delaiJours) || 0))),
      reunion: lireReunion(x.reunion),
      aEcheance: lireAEcheance(x.aEcheance),
      copie: lireIntervenant(x.copie),
      ...(String(x.consigne ?? "").trim()
        ? { consigne: String(x.consigne).trim().slice(0, CONSIGNE_MAX) }
        : {}),
      ...(x.joindre === true ? { joindre: true } : {}),
    });
  }
  const serviceId = Number(b.serviceId);
  const parcours = lireParcours((brut as { parcours?: unknown } | null)?.parcours);
  return {
    condition: lireCondition(b.condition),
    serviceId: Number.isInteger(serviceId) && serviceId > 0 ? serviceId : null,
    etapes,
    ...(parcours ? { parcours } : {}),
    ...((brut as { commission?: unknown } | null)?.commission === false
      ? { commission: false as const }
      : {}),
  };
}

/** Les contrôles d'un circuit qui s'appliquent à un dossier, dans l'ordre du circuit. */
export function etapesApplicables(def: Definition, faits: Faits, moment?: Moment): Etape[] {
  return def.etapes.filter(
    (e) => (!moment || e.moment === moment) && conditionVraie(e.condition, faits),
  );
}

// ── Aiguillage ──

export type CircuitPublie = {
  id: number;
  versionId: number;
  name: string;
  position: number;
  parDefaut: boolean;
  definition: Definition;
};

export type Aiguillage = {
  retenu: CircuitPublie | null;
  /** Chaque circuit examiné, dans l'ordre, avec la raison de son sort. */
  examen: { circuit: CircuitPublie; retenu: boolean; raison: string }[];
};

/** L'ordre d'examen : les circuits à règle par position, le circuit par défaut en dernier. */
function ordreAiguillage(circuits: readonly CircuitPublie[]): CircuitPublie[] {
  return [...circuits].sort(
    (a, b) => Number(a.parDefaut) - Number(b.parDefaut) || a.position - b.position || a.id - b.id,
  );
}

// ── Avant que le dossier existe : ce qu'on peut affirmer avec une partie des faits ──

/** Vrai, faux, ou suspendu à un fait qu'on ne connaît pas encore. */
export type Verdict = "vrai" | "faux" | "incertain";

/**
 * Évalue une règle avec une partie des faits : un critère absent de `connus` est inconnu (à ne
 * pas confondre avec un fait connu et vide, `null`, qui rend le test faux).
 */
export function conditionPossible(c: Condition | null | undefined, connus: Faits): Verdict {
  if (!c?.tests.length) return "vrai";
  const verdicts = c.tests.map(
    (t): Verdict =>
      Object.hasOwn(connus, t.champ) ? (testVrai(t, connus) ? "vrai" : "faux") : "incertain",
  );
  const decisif: Verdict = c.mode === "un" ? "vrai" : "faux";
  if (verdicts.includes(decisif)) return decisif;
  if (verdicts.includes("incertain")) return "incertain";
  return c.mode === "un" ? "faux" : "vrai";
}

/**
 * Les circuits qu'une demande pourrait se voir attribuer quand on n'en connaît qu'une partie :
 * tous ceux dont la règle n'est pas écartée, jusqu'au premier dont elle est acquise.
 */
export function circuitsPossibles(
  circuits: readonly CircuitPublie[],
  connus: Faits,
): CircuitPublie[] {
  const possibles: CircuitPublie[] = [];
  for (const c of ordreAiguillage(circuits)) {
    if (c.parDefaut) {
      possibles.push(c);
      break;
    }
    if (!c.definition.condition?.tests.length) continue;
    const v = conditionPossible(c.definition.condition, connus);
    if (v === "faux") continue;
    possibles.push(c);
    if (v === "vrai") break;
  }
  return possibles;
}

/**
 * La demande fera-t-elle signer une convention ? Oui ou non quand tous les circuits possibles
 * s'accordent ; `null` quand ils divergent : on ne l'affirme pas. Sans circuit possible, le
 * dossier suit le cycle d'origine, qui fait signer.
 */
export function signaturePrevue(circuits: readonly CircuitPublie[], connus: Faits): boolean | null {
  const avis = new Set(
    circuitsPossibles(circuits, connus).map((c) =>
      faitSigner(parcoursEffectif(c.definition.parcours)),
    ),
  );
  if (!avis.size) return true;
  return avis.size === 1 ? [...avis][0] : null;
}

/**
 * Choisit le circuit d'un dossier : les circuits à règle dans l'ordre de leur position, le
 * premier dont la règle est vraie l'emporte ; à défaut, le circuit par défaut.
 */
export function aiguiller(
  circuits: readonly CircuitPublie[],
  faits: Faits,
  libelles: Libelles = {},
): Aiguillage {
  const ordonnes = ordreAiguillage(circuits);
  const examen: Aiguillage["examen"] = [];
  let retenu: CircuitPublie | null = null;
  for (const c of ordonnes) {
    if (retenu) {
      examen.push({ circuit: c, retenu: false, raison: "Non examiné : un circuit précède." });
      continue;
    }
    if (c.parDefaut) {
      retenu = c;
      examen.push({ circuit: c, retenu: true, raison: "Circuit par défaut." });
      continue;
    }
    const regle = c.definition.condition;
    if (!regle?.tests.length) {
      examen.push({ circuit: c, retenu: false, raison: "Aucune règle d'aiguillage." });
      continue;
    }
    if (conditionVraie(regle, faits)) {
      retenu = c;
      examen.push({ circuit: c, retenu: true, raison: decrireCondition(regle, libelles) });
    } else {
      const faux = regle.tests.filter((t) => !testVrai(t, faits));
      examen.push({
        circuit: c,
        retenu: false,
        raison: `Règle non vérifiée : ${faux.map((t) => decrireTest(t, libelles)).join(" ; ")}`,
      });
    }
  }
  return { retenu, examen };
}

// ── Contrôles avant publication ──

export type Referentiel = {
  /** Services actifs : identifiant → nombre de personnes qui peuvent agir pour lui. */
  services: Map<number, { name: string; personnes: number; responsable: boolean }>;
  /** Délégations actives : identifiant → nombre d'élus (titulaire et suppléant). */
  delegations: Map<number, { label: string; personnes: number }>;
  /** Rôles du back-office : nom → nombre de comptes actifs. */
  roles: Map<string, { label: string; personnes: number }>;
};

/** « Vie associative », « Élu · Sports », « Rôle Gestionnaire »… */
export function libelleIntervenant(i: Intervenant, ref: Referentiel): string {
  switch (i.type) {
    case "service":
      return ref.services.get(i.id)?.name ?? "Service supprimé";
    case "delegation": {
      const d = ref.delegations.get(i.id);
      return d ? `Élu · ${d.label}` : "Délégation supprimée";
    }
    case "service_dossier":
      return "Service du dossier";
    case "responsable_dossier":
      return "Responsable du service du dossier";
    case "role":
      return `Rôle ${ref.roles.get(i.role)?.label ?? i.role}`;
  }
}

/**
 * Ce qui empêche de publier une version. `autres` : les autres circuits du même type de
 * dossier (pour l'unicité du circuit par défaut).
 */
export function controler(
  circuit: { parDefaut: boolean; name: string },
  def: Definition,
  ref: Referentiel,
  autres: readonly { name: string; parDefaut: boolean }[] = [],
): string[] {
  const erreurs: string[] = [];
  if (circuit.parDefaut) {
    if (def.condition?.tests.length)
      erreurs.push(
        "Le circuit par défaut ne porte pas de règle d'aiguillage : il reçoit le reste.",
      );
    const autre = autres.find((a) => a.parDefaut);
    if (autre) erreurs.push(`Un autre circuit est déjà le circuit par défaut : « ${autre.name} ».`);
  } else if (!def.condition?.tests.length) {
    erreurs.push(
      "Indiquez la règle d'aiguillage : sans elle, ce circuit ne recevrait aucun dossier.",
    );
  }
  if (def.serviceId && !ref.services.has(def.serviceId))
    erreurs.push("Le service désigné n'existe plus ou n'est plus actif.");
  // Un parcours incohérent laisserait des dossiers sans issue (§ 9, lot 3d).
  if (def.parcours) erreurs.push(...controlerParcours(def.parcours).map((e) => `Parcours : ${e}`));
  const dependDuService = def.etapes.some(
    (e) => e.intervenant.type === "service_dossier" || e.intervenant.type === "responsable_dossier",
  );
  if (dependDuService && !def.serviceId)
    erreurs.push(
      "Un contrôle s'adresse au service du dossier : désignez le service auquel ce circuit confie les dossiers.",
    );
  const service = def.serviceId ? ref.services.get(def.serviceId) : undefined;
  for (const e of def.etapes) {
    const nom = `Contrôle « ${e.libelle || e.cle} »`;
    if (!e.libelle.trim()) erreurs.push(`${nom} : donnez-lui un libellé.`);
    if (e.aEcheance === "accord" && !e.delaiJours)
      erreurs.push(`${nom} : pour la tenir pour accordée à l'échéance, donnez-lui un délai.`);
    const i = e.intervenant;
    if (i.type === "service") {
      const s = ref.services.get(i.id);
      if (!s) erreurs.push(`${nom} : le service attendu n'existe plus.`);
      else if (!s.personnes) erreurs.push(`${nom} : le service « ${s.name} » n'a aucun membre.`);
    } else if (i.type === "delegation") {
      const d = ref.delegations.get(i.id);
      if (!d) erreurs.push(`${nom} : la délégation attendue n'existe plus.`);
      else if (!d.personnes)
        erreurs.push(`${nom} : aucun élu n'est désigné pour la délégation « ${d.label} ».`);
    } else if (i.type === "role") {
      const r = ref.roles.get(i.role);
      if (!r) erreurs.push(`${nom} : le rôle attendu n'existe plus.`);
      else if (!r.personnes)
        erreurs.push(`${nom} : aucun compte actif n'a le rôle « ${r.label} ».`);
    } else if (service) {
      if (i.type === "service_dossier" && !service.personnes)
        erreurs.push(`${nom} : le service « ${service.name} » n'a aucun membre.`);
      if (i.type === "responsable_dossier" && !service.responsable)
        erreurs.push(`${nom} : le service « ${service.name} » n'a pas de responsable.`);
    }
  }
  return erreurs;
}

// ── État des contrôles d'un dossier ──

export type EtatEtape = "a_demander" | "ouverte" | "validee" | "refusee";

/** L'état d'un contrôle applicable, d'après sa dernière ouverture sur le dossier. */
export function etatEtape(derniere: { status: string } | null | undefined): EtatEtape {
  if (!derniere || derniere.status === "annulee") return "a_demander";
  if (derniere.status === "validee") return "validee";
  if (derniere.status === "refusee") return "refusee";
  return "ouverte";
}

/**
 * Les contrôles qui retiennent encore la décision : bloquants, applicables, et pas validés.
 * Un avis ne retient jamais rien.
 */
export function etapesRetenant<T extends { nature: Nature }>(
  etapes: readonly (T & { etat: EtatEtape })[],
): (T & { etat: EtatEtape })[] {
  return etapes.filter((e) => NATURES[e.nature].bloquante && e.etat !== "validee");
}

/**
 * Un dossier qui passe sur une autre version de son circuit : les contrôles déjà demandés dont
 * la clé existe encore sont reportés (avec leur réponse), les contrôles ouverts qui n'existent
 * plus sont annulés ; un contrôle clos qui n'existe plus reste à l'historique, sans effet.
 */
export function repartirEtapes(
  etapes: readonly { id: number; cle: string; status: string }[],
  nouvelle: Definition,
): { reportees: number[]; annulees: number[] } {
  const cles = new Set(nouvelle.etapes.map((e) => e.cle));
  return {
    reportees: etapes.filter((e) => cles.has(e.cle)).map((e) => e.id),
    annulees: etapes.filter((e) => !cles.has(e.cle) && e.status === "ouverte").map((e) => e.id),
  };
}

/** Deux versions d'un circuit : ce qui a changé, en clair. */
export function comparer(avant: Definition, apres: Definition, ref: Referentiel): string[] {
  const out: string[] = [];
  if (decrireCondition(avant.condition) !== decrireCondition(apres.condition))
    out.push("Règle d'aiguillage modifiée.");
  if (avant.serviceId !== apres.serviceId) out.push("Service du circuit modifié.");
  const parcours = parcoursEffectif(apres.parcours);
  if (!memeParcours(parcoursEffectif(avant.parcours), parcours))
    out.push(`Parcours modifié (${traitsParcours(parcours)}).`);
  if (passeEnCommission(avant) !== passeEnCommission(apres))
    out.push(
      passeEnCommission(apres)
        ? "Les dossiers passent par la commission avant le vote."
        : "Les dossiers ne passent plus par la commission : de l'instruction au vote.",
    );
  const cles = (d: Definition) => d.etapes.map((e) => e.cle);
  for (const e of apres.etapes) {
    const a = avant.etapes.find((x) => x.cle === e.cle);
    if (!a) out.push(`Contrôle ajouté : ${e.libelle} (${libelleIntervenant(e.intervenant, ref)}).`);
    else if (
      JSON.stringify({ ...a, copie: a.copie ?? null }) !==
      JSON.stringify({ ...e, copie: e.copie ?? null })
    )
      out.push(`Contrôle modifié : ${e.libelle}.`);
  }
  for (const a of avant.etapes)
    if (!apres.etapes.some((e) => e.cle === a.cle)) out.push(`Contrôle retiré : ${a.libelle}.`);
  if (
    !out.some((l) => l.startsWith("Contrôle")) &&
    cles(avant).join() !== cles(apres).join() &&
    cles(avant).length === cles(apres).length
  )
    out.push("Ordre des contrôles modifié.");
  return out;
}

// ── Le cycle de fond de chaque type de dossier, en clair ──

/**
 * Les libellés propres à chaque type de dossier : le cycle fixe autour duquel un circuit
 * insère ses contrôles (logigramme), et les phrases de l'éditeur.
 */
export const CYCLES: Record<
  Objet,
  {
    sousTitre: string;
    /** Qui instruit quand le circuit ne désigne aucun service. */
    sansService: string;
    sansEtape: string;
    depart: { titre: string; texte: string };
    decision: { titre: string; texte: string };
    fin: { titre: string; texte: string };
  }
> = {
  reservation: {
    sousTitre: "Circuit des demandes de réservation",
    sansService: "les agents chargés de l'espace",
    sansEtape: "Aucun contrôle : une demande se traite sans relecture, avis ni visa.",
    depart: {
      titre: "Demande reçue · À traiter",
      texte: "échanges avec l'usager, demande d'informations",
    },
    decision: {
      titre: "Acceptée",
      texte: "Disponibilité revérifiée, convention générée, usager prévenu",
    },
    fin: {
      titre: "Signée · Confirmée · Terminée",
      texte: "Signature, acompte, événement, clôture",
    },
  },
  subvention: {
    sousTitre: "Circuit des demandes de subvention",
    sansService: "les agents qui ont l'écriture sur les subventions",
    sansEtape: "Aucun contrôle : le service instructeur enregistre le vote directement.",
    depart: {
      titre: "Dossier déposé · Instruction · Avis de la commission",
      texte: "pièces, renvoi comme incomplet, avis de la commission reporté par le service",
    },
    decision: {
      titre: "Votée ou refusée",
      texte: "Délibération du conseil municipal enregistrée par le service, association prévenue",
    },
    fin: { titre: "Versée", texte: "Versement daté : cycle de fond, non paramétrable" },
  },
  campagne: {
    sousTitre: "Circuit des campagnes de créneaux",
    sansService: "le service qui conduit la campagne",
    sansEtape: "Aucun contrôle : les demandeurs sont prévenus dès que les vœux sont arbitrés.",
    depart: {
      titre: "Dépôt clos · Instruction",
      texte: "arbitrage des vœux, attribution des créneaux",
    },
    decision: {
      titre: "Demandeurs prévenus",
      texte: "Un courriel par organisation : créneaux attribués et vœux refusés",
    },
    fin: { titre: "Clôturée", texte: "Cycle de fond, non paramétrable" },
  },
};

/**
 * Le cycle que dessine le logigramme d'un circuit. Pour une réservation il suit le parcours du
 * circuit : statut de naissance imposé, demande de complément, convention à signer.
 */
export function cycleDe(
  objet: Objet,
  parcours?: Parcours | null,
  commission = true,
): Pick<(typeof CYCLES)[Objet], "depart" | "decision" | "fin"> {
  const fond = CYCLES[objet];
  if (objet === "subvention" && !commission)
    return {
      ...fond,
      depart: {
        titre: "Dossier déposé · Instruction",
        texte: "pièces, renvoi comme incomplet ; pas de passage en commission",
      },
    };
  if (objet !== "reservation") return fond;
  const p = parcoursEffectif(parcours);
  const signe = faitSigner(p);
  const complement = permetComplement(p);
  return {
    depart: {
      titre:
        p.depart === "confirmee"
          ? "Demande reçue · Confirmée d'emblée"
          : p.depart === "a_traiter"
            ? "Demande reçue · toujours À traiter"
            : fond.depart.titre,
      texte: complement
        ? fond.depart.texte
        : "échanges avec l'usager par la messagerie, sans demande de complément",
    },
    decision: signe
      ? fond.decision
      : {
          titre: "Acceptée",
          texte: "Disponibilité revérifiée, convention éditée sans signature, usager prévenu",
        },
    fin: signe
      ? fond.fin
      : {
          titre: "Confirmée · Terminée",
          texte: "Acompte s'il y en a un, événement, clôture : pas de convention à signer",
        },
  };
}

// ── Export et import d'un circuit en fichier ──

export const FORMAT_EXPORT = "cityresa-circuit";

/**
 * Le fichier d'un circuit : sa définition, et le nom des services et des délégations qu'elle
 * cite, pour les retrouver à l'import même si leurs identifiants diffèrent.
 */
export type ExportCircuit = {
  format: typeof FORMAT_EXPORT;
  version: 1;
  objet: Objet;
  name: string;
  description: string | null;
  definition: Definition;
  references: { services: Record<string, string>; delegations: Record<string, string> };
};

export function exporterCircuit(
  c: { objet: Objet; name: string; description: string | null },
  def: Definition,
  ref: Referentiel,
): ExportCircuit {
  const services: Record<string, string> = {};
  const delegations: Record<string, string> = {};
  const service = (id: number | null) => {
    const s = id ? ref.services.get(id) : null;
    if (id && s) services[String(id)] = s.name;
  };
  service(def.serviceId);
  for (const i of def.etapes.flatMap((e) =>
    e.copie ? [e.intervenant, e.copie] : [e.intervenant],
  )) {
    if (i.type === "service") service(i.id);
    if (i.type === "delegation") {
      const d = ref.delegations.get(i.id);
      if (d) delegations[String(i.id)] = d.label;
    }
  }
  return {
    format: FORMAT_EXPORT,
    version: 1,
    objet: c.objet,
    name: c.name,
    description: c.description,
    definition: def,
    references: { services, delegations },
  };
}

/**
 * Lit le fichier d'un circuit pour l'importer dans un circuit de type `objet` : la définition,
 * services et délégations retrouvés par leur nom, ou les erreurs qui empêchent l'import. Les
 * critères qui citent un espace, un site ou un profil gardent leurs identifiants : à relire.
 */
export function lireImportCircuit(
  brut: unknown,
  objet: Objet,
  ref: Referentiel,
): { definition: Definition; avertissements: string[] } | { erreurs: string[] } {
  const b = (brut ?? {}) as Partial<ExportCircuit> & { definition?: { etapes?: unknown } };
  if (b.format !== FORMAT_EXPORT)
    return { erreurs: ["Ce fichier n'est pas l'export d'un circuit CityRésa."] };
  if (b.objet !== objet)
    return {
      erreurs: [
        `Ce fichier décrit un circuit « ${OBJETS[lireObjet(b.objet)]} » : il ne s'importe pas dans un circuit « ${OBJETS[objet]} ».`,
      ],
    };
  const lue = lireDefinition(b.definition);
  const erreurs: string[] = [];
  const avertissements: string[] = [];
  const noms = (b.references ?? {}) as Partial<ExportCircuit["references"]>;
  const retrouver = (
    id: number,
    exportes: Record<string, string> | undefined,
    ici: Map<number, { name?: string; label?: string }>,
    quoi: string,
  ): number | null => {
    const nom = exportes?.[String(id)];
    if (!nom) {
      if (ici.has(id)) return id;
      erreurs.push(`${quoi} n° ${id} : introuvable ici, et le fichier ne donne pas son nom.`);
      return null;
    }
    for (const [k, v] of ici) if ((v.name ?? v.label) === nom) return k;
    erreurs.push(`${quoi} « ${nom} » n'existe pas ici : à créer d'abord, sous le même nom.`);
    return null;
  };
  const serviceId = lue.serviceId
    ? retrouver(lue.serviceId, noms.services, ref.services, "Le service")
    : null;
  const etapes: Etape[] = [];
  for (const e of lue.etapes) {
    if (!INSERTION[objet].moments.includes(e.moment)) {
      avertissements.push(
        `Contrôle « ${e.libelle} » écarté : son moment ne convient pas à ce type.`,
      );
      continue;
    }
    const ici = (i: Intervenant): Intervenant | null => {
      if (i.type === "service") {
        const id = retrouver(i.id, noms.services, ref.services, "Le service");
        return id ? { type: "service", id } : null;
      }
      if (i.type === "delegation") {
        const id = retrouver(i.id, noms.delegations, ref.delegations, "La délégation");
        return id ? { type: "delegation", id } : null;
      }
      if (i.type === "role" && !ref.roles.has(i.role))
        erreurs.push(`Le rôle « ${i.role} » n'existe pas ici.`);
      return i;
    };
    const intervenant = ici(e.intervenant);
    const copie = e.copie ? ici(e.copie) : null;
    if (intervenant) etapes.push({ ...e, intervenant, copie });
  }
  const brutes = Array.isArray(b.definition?.etapes) ? b.definition.etapes.length : 0;
  if (brutes > lue.etapes.length)
    avertissements.push(
      `${brutes - lue.etapes.length} contrôle(s) illisible(s) du fichier ont été écartés.`,
    );
  if (erreurs.length) return { erreurs: [...new Set(erreurs)] };
  return {
    definition: {
      condition: lue.condition,
      serviceId,
      etapes,
      ...(lue.parcours ? { parcours: lue.parcours } : {}),
      ...(lue.commission === false ? { commission: false as const } : {}),
    },
    avertissements,
  };
}

// ── Le parcours déplié : une case par étape de la frise ──

/** Une pastille de statut dans une case du parcours. */
export type PastilleCase = { label: string; teinte: string };

/** Une case du parcours d'un circuit : une étape de la frise d'un dossier, et ses statuts. */
export type CaseParcours = {
  cle: string;
  titre: string;
  icone: string;
  /** Les statuts que porte un dossier à cette étape. */
  statuts: PastilleCase[];
  texte: string;
  /** Le service du circuit y instruit : la vue le nomme devant le texte. */
  instruit?: boolean;
  /** Par où un dossier peut quitter le parcours depuis cette étape. */
  sorties: PastilleCase[];
  /** Les contrôles de cet emplacement se dessinent sous cette case. */
  suivi?: Emplacement;
};

/**
 * Le parcours que dessine la fiche d'un circuit, étape par étape. Pour une réservation ce sont
 * les étapes de la frise d'un dossier (`etapesFrise`), réduites comme le parcours du circuit :
 * pas de « Signature » sans convention à signer, pas de « Complément demandé » sans complément.
 * « Acompte » y figure toujours : un dossier ne s'y arrête que si un acompte lui est dû.
 */
export function casesDe(
  objet: Objet,
  parcours?: Parcours | null,
  commission = true,
): CaseParcours[] {
  if (objet === "campagne") {
    const c = CYCLES.campagne;
    return [
      {
        cle: "depart",
        icone: "inbox",
        ...c.depart,
        statuts: [],
        sorties: [],
        instruit: true,
        suivi: "avant",
      },
      { cle: "decision", icone: "send", ...c.decision, statuts: [], sorties: [] },
      { cle: "fin", icone: "lock", ...c.fin, statuts: [], sorties: [] },
    ];
  }
  if (objet === "subvention") {
    const p = (cle: string): PastilleCase => SUBVENTION_STATUS[cle];
    const textes: Record<string, [string, string]> = {
      deposee: [
        "inbox",
        "Dossier reçu de l'association ; il peut lui être renvoyé comme incomplet",
      ],
      instruction: ["search", "pièces, montant proposé"],
      avis: ["users", "Avis de la commission, reporté par le service"],
      votee: [
        "landmark",
        "Délibération du conseil municipal enregistrée par le service, association prévenue",
      ],
      versee: ["hand-coins", "Versement daté"],
    };
    const avantVote = commission ? "avis" : "instruction";
    return jalonsSubvention(commission)
      .filter((j) => j.cle !== "brouillon")
      .map((j) => ({
        cle: j.cle,
        titre: j.label,
        icone: textes[j.cle][0],
        statuts: [p(j.cle)],
        texte: textes[j.cle][1],
        instruit: j.cle === "instruction" || undefined,
        sorties: j.cle === "votee" ? [p("refusee")] : [],
        suivi: j.cle === avantVote ? "avant" : j.cle === "votee" ? "apres" : undefined,
      }));
  }
  const p = parcoursEffectif(parcours);
  const signe = faitSigner(p);
  const cycle = cycleDe("reservation", p);
  const s = (cle: ReservationStatus): PastilleCase => RESERVATION_STATUS[cle];
  const annulee = [s("annulee")];
  const naissance =
    p.depart === "confirmee"
      ? " ; les demandes naissent confirmées, sans instruction"
      : p.depart === "a_traiter"
        ? " ; toute demande naît « À traiter »"
        : "";
  const cases: CaseParcours[] = [];
  for (const e of etapesFrise(true, !signe)) {
    if (e.cle === "demande") {
      cases.push({
        cle: e.cle,
        titre: e.label,
        icone: "inbox",
        statuts: [s("a_traiter"), ...(permetComplement(p) ? [s("en_traitement")] : [])],
        texte: `${cycle.depart.texte}${naissance}`,
        instruit: true,
        sorties: [s("refusee"), ...annulee],
        suivi: "avant",
      });
      // Sans convention à signer, l'accord n'est pas une étape de la frise : il reste le moment
      // où la décision se prend, et où s'accrochent les contrôles qui la suivent.
      if (!signe)
        cases.push({
          cle: "acceptation",
          titre: "Acceptation",
          icone: "circle-check",
          statuts: [],
          texte: cycle.decision.texte,
          sorties: [],
          suivi: "apres",
        });
    } else if (e.cle === "signature")
      cases.push({
        cle: e.cle,
        titre: e.label,
        icone: "pen-line",
        statuts: [s("acceptee")],
        texte: `${cycle.decision.texte} ; la convention attend la signature de l'usager`,
        sorties: annulee,
        suivi: "apres",
      });
    else if (e.cle === "acompte")
      cases.push({
        cle: e.cle,
        titre: e.label,
        icone: "banknote",
        statuts: [signe ? s("a_regler") : { ...s("a_regler"), label: "Paiement attendu" }],
        texte: "Seulement si un acompte est dû : son règlement confirme le dossier",
        sorties: annulee,
      });
    else if (e.cle === "confirmation")
      cases.push({
        cle: e.cle,
        titre: e.label,
        icone: "calendar-check",
        statuts: [s("confirmee")],
        texte: "L'espace est réservé : l'événement peut avoir lieu",
        sorties: annulee,
      });
    else
      cases.push({
        cle: e.cle,
        titre: e.label,
        icone: "archive",
        statuts: [s("terminee"), s("archivee")],
        texte: "Événement passé, caution et factures soldées, puis dossier archivé",
        sorties: [],
      });
  }
  return cases;
}
