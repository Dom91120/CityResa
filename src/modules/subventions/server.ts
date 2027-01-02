/**
 * Module ASSO : demandes de subvention des associations. Lecture des formulaires, cycle
 * de vie (déposée → instruction → avis de la commission → votée / refusée → versée ; règles
 * dans `src/lib/subventions.ts`), avis de la commission, délibération, filtres de la liste,
 * synthèse par exercice, export.
 */

import type { Prisma } from "@/generated/prisma/client";
import { AVIS_LABELS, SUBVENTION_STATUS, SUBVENTION_TYPES } from "@/lib/constantes";
import { champ, champOuNull, idOuNull, parseDate, parseFloat_, parseInt_ } from "@/lib/forms-util";
import { dateCourte, montant } from "@/lib/libelles";
import { toParisWall } from "@/lib/paris-time";
import {
  avisCommissionOuvert,
  referenceDeliberation,
  refusDePassage,
  STATUTS_CLOS,
  STATUTS_EN_COURS,
  transitionsSubvention,
} from "@/lib/subventions";
import { auditRecord } from "@/server/audit";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { UserFacingError } from "@/server/errors";
import type { CurrentUser } from "@/server/guards";
import { envoyerDepuisModele } from "@/server/mailer";
import { invalidateNavCounts } from "@/server/nav";
import { notifier } from "@/server/notifications";
import { prochainNumero } from "@/server/numerotation";
import { normaliser, type Params, param } from "@/server/paging";
import { variablesServiceSubvention } from "@/server/services";
import { invaliderCacheValorisation } from "@/server/valorisation";

export const INCLUDE_SUBVENTION_LISTE = {
  organisation: { select: { id: true, name: true, type: true, sportive: true } },
  campagne: { select: { id: true, label: true } },
} satisfies Prisma.SubventionInclude;

export type SubventionLigne = Prisma.SubventionGetPayload<{
  include: typeof INCLUDE_SUBVENTION_LISTE;
}>;

export const INCLUDE_SUBVENTION = {
  organisation: {
    include: {
      users: {
        where: { isActive: true },
        select: { id: true, firstName: true, lastName: true, email: true },
      },
    },
  },
  campagne: true,
  secteur: true,
  service: { select: { id: true, name: true, email: true, phone: true } },
  dossierDocument: { select: { id: true, filename: true, createdAt: true } },
  histories: { orderBy: { performedAt: "desc" as const } },
} satisfies Prisma.SubventionInclude;

export type SubventionComplete = Prisma.SubventionGetPayload<{
  include: typeof INCLUDE_SUBVENTION;
}>;

export async function chargerSubvention(id: number): Promise<SubventionComplete | null> {
  return prisma.subvention.findUnique({ where: { id }, include: INCLUDE_SUBVENTION });
}

export async function chargerSubventions(): Promise<SubventionLigne[]> {
  return prisma.subvention.findMany({
    include: INCLUDE_SUBVENTION_LISTE,
    orderBy: [{ exercice: "desc" }, { createdAt: "desc" }],
  });
}

// ── Cycle de vie ──

/** Libellé du bouton de chaque transition. */
export const TRANSITION_LIBELLES: Record<string, { label: string; icone: string; aide: string }> = {
  deposee: { label: "Déposer", icone: "send", aide: "Enregistre le dossier." },
  instruction: {
    label: "Prendre en instruction",
    icone: "search",
    aide: "Vous devenez l'instructeur du dossier.",
  },
  avis: {
    label: "Soumettre à la commission",
    icone: "users",
    aide: "Le dossier attend l'avis de la commission.",
  },
  votee: {
    label: "Enregistrer le vote",
    icone: "gavel",
    aide: "Délibération du conseil municipal : fixe le montant accordé.",
  },
  refusee: { label: "Refuser", icone: "ban", aide: "Clôt la demande avec un motif." },
  versee: { label: "Marquer versée", icone: "banknote", aide: "La subvention a été payée." },
};

export { STATUTS_CLOS };

export function estModifiable(s: { status: string }): boolean {
  return !STATUTS_CLOS.includes(s.status);
}

/** Instruire, modifier, voter, refuser et verser demandent l'écriture sur les subventions. */
export function peutDecider(user: Pick<CurrentUser, "canEdit">): boolean {
  return user.canEdit("subventions");
}

/**
 * Instruire CE dossier (le prendre, le renvoyer, le soumettre, voter, verser, le modifier).
 * Le RÔLE dit ce qu'on a le droit de faire : il faut l'écriture sur les subventions. Le
 * SERVICE dit sur quels dossiers : quand le dossier a un service instructeur (module
 * Processus), il faut aussi agir pour lui. Appartenir au service ne donne aucun droit que le
 * rôle n'a pas.
 */
export function peutInstruire(
  user: Pick<CurrentUser, "canEdit" | "agitPour">,
  s: { serviceId: number | null },
): boolean {
  return user.canEdit("subventions") && user.agitPour(s.serviceId);
}

export const REFUS_SERVICE =
  "Ce dossier est instruit par un autre service : vous pouvez le consulter, pas le faire avancer.";

/** Le motif pour lequel l'utilisateur ne peut pas instruire ce dossier. */
export function refusInstruction(
  user: Pick<CurrentUser, "canEdit">,
  s: { serviceId: number | null },
): string {
  if (!user.canEdit("subventions")) return REFUS_ROLE;
  return s.serviceId ? REFUS_SERVICE : "Modification non autorisée.";
}

export const REFUS_ROLE =
  "Votre rôle n'a pas l'écriture sur les subventions : demandez-la à un administrateur.";

/** L'exercice proposé par défaut : l'année suivante dès octobre. */
export function exerciceParDefaut(now = new Date()): number {
  const w = toParisWall(now);
  return w.mo >= 10 ? w.y + 1 : w.y;
}

// ── Liste ──

export type FiltresSubventions = {
  statut: string;
  exercice: number | null;
  campagne: number | null;
  type: string;
  organisation: number | null;
  /** Service instructeur : son identifiant, « aucun » pour les dossiers sans service, « » = tous. */
  service: string;
  q: string;
};

/** Le filtre « sans service » des listes. */
export const SANS_SERVICE = "aucun";

export const ONGLETS_SUBVENTIONS: [string, string][] = [
  ["brouillon", "Brouillons"],
  ["deposee", "Déposées"],
  ["instruction", "En instruction"],
  ["avis", "Avis"],
  ["votee", "Votées"],
  ["refusee", "Refusées"],
  ["versee", "Versées"],
  ["", "Toutes"],
];

export function lireFiltres(params: Params): FiltresSubventions {
  const ex = Number.parseInt(param(params, "exercice") ?? "", 10);
  const org = Number.parseInt(param(params, "organisation") ?? "", 10);
  const camp = Number.parseInt(param(params, "campagne") ?? "", 10);
  const svc = (param(params, "service") ?? "").trim();
  return {
    statut: (param(params, "statut") ?? "").trim(),
    exercice: Number.isInteger(ex) && ex > 2000 ? ex : null,
    campagne: Number.isInteger(camp) && camp > 0 ? camp : null,
    type: (param(params, "type") ?? "").trim(),
    organisation: Number.isInteger(org) && org > 0 ? org : null,
    service: /^([1-9]\d*|aucun)$/.test(svc) ? svc : "",
    q: (param(params, "q") ?? "").trim(),
  };
}

export function filtrerSubventions(
  rows: SubventionLigne[],
  fl: FiltresSubventions,
): SubventionLigne[] {
  const ql = fl.q ? normaliser(fl.q) : "";
  return rows.filter((s) => {
    if (fl.statut && s.status !== fl.statut) return false;
    if (fl.exercice && s.exercice !== fl.exercice) return false;
    if (fl.campagne && s.campagneId !== fl.campagne) return false;
    if (fl.type && s.type !== fl.type) return false;
    if (fl.organisation && s.organisationId !== fl.organisation) return false;
    if (
      fl.service === SANS_SERVICE
        ? s.serviceId !== null
        : fl.service && String(s.serviceId) !== fl.service
    )
      return false;
    if (ql && !normaliser(`${s.numero} ${s.organisation.name} ${s.objet}`).includes(ql))
      return false;
    return true;
  });
}

export function compterOnglets(
  rows: SubventionLigne[],
  fl: FiltresSubventions,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [cle] of ONGLETS_SUBVENTIONS)
    out[cle] = filtrerSubventions(rows, { ...fl, statut: cle, q: "" }).length;
  return out;
}

export function exercicesDe(rows: { exercice: number }[], now = new Date()): number[] {
  const set = new Set(rows.map((r) => r.exercice));
  set.add(exerciceParDefaut(now));
  set.add(toParisWall(now).y);
  return [...set].sort((a, b) => b - a);
}

export function organisationsDe(rows: SubventionLigne[]): [string, string][] {
  const m = new Map<number, string>();
  for (const r of rows) m.set(r.organisation.id, r.organisation.name);
  return [...m.entries()]
    .sort((a, b) => a[1].localeCompare(b[1], "fr"))
    .map(([id, nom]) => [String(id), nom]);
}

export type SyntheseExercice = {
  exercice: number;
  nb: number;
  demande: number;
  accorde: number;
  verse: number;
  nbAccordees: number;
  nbVersees: number;
  enCours: number;
};

/** Les cartes du haut : l'exercice choisi. */
export function syntheseExercice(rows: SubventionLigne[], exercice: number): SyntheseExercice {
  const s: SyntheseExercice = {
    exercice,
    nb: 0,
    demande: 0,
    accorde: 0,
    verse: 0,
    nbAccordees: 0,
    nbVersees: 0,
    enCours: 0,
  };
  for (const r of rows) {
    if (r.exercice !== exercice || r.status === "brouillon") continue;
    s.nb += 1;
    s.demande += r.montantDemande;
    if (r.status === "votee" || r.status === "versee") {
      s.accorde += r.montantAccorde ?? 0;
      s.nbAccordees += 1;
    }
    if (r.status === "versee") {
      s.verse += r.montantAccorde ?? 0;
      s.nbVersees += 1;
    }
    if (STATUTS_EN_COURS.includes(r.status)) s.enCours += 1;
  }
  s.demande = Math.round(s.demande * 100) / 100;
  s.accorde = Math.round(s.accorde * 100) / 100;
  s.verse = Math.round(s.verse * 100) / 100;
  return s;
}

export function lignesCsv(rows: SubventionLigne[]): (string | number)[][] {
  const out: (string | number)[][] = [
    [
      "Numéro",
      "Exercice",
      "Organisation",
      "Type",
      "Objet",
      "Montant demandé",
      "Montant accordé",
      "Statut",
      "Budget total",
      "Bénéficiaires",
      "Avis de la commission",
      "Montant proposé par la commission",
      "Séance de la commission",
      "Déposée le",
      "Déposée par",
      "Instructeur",
      "Décision le",
      "Séance du conseil municipal",
      "Délibération n°",
      "Note de décision",
    ],
  ];
  for (const r of rows) {
    out.push([
      r.numero,
      r.exercice,
      r.organisation.name,
      SUBVENTION_TYPES[r.type] ?? r.type,
      r.objet,
      r.montantDemande,
      r.montantAccorde ?? "",
      SUBVENTION_STATUS[r.status]?.label ?? r.status,
      r.budgetTotal ?? "",
      r.beneficiaires ?? "",
      r.commissionAvis ? (AVIS_LABELS[r.commissionAvis]?.label ?? r.commissionAvis) : "",
      r.commissionMontant ?? "",
      r.commissionDate ? dateCourte(r.commissionDate) : "",
      dateCourte(r.createdAt),
      r.depositedBy ?? "",
      r.instructeur ?? "",
      r.decisionAt ? dateCourte(r.decisionAt) : "",
      r.deliberationDate ? dateCourte(r.deliberationDate) : "",
      r.deliberationNumero ?? "",
      r.decisionNote ?? "",
    ]);
  }
  return out;
}

// ── Formulaires ──

export type SubventionEntree = {
  organisationId: number;
  exercice: number;
  type: string;
  objet: string;
  description: string | null;
  montantDemande: number;
  budgetTotal: number | null;
  beneficiaires: number | null;
};

export function lireSubvention(form: FormData): SubventionEntree {
  const organisationId = idOuNull(form, "organisation_id");
  if (!organisationId) throw new UserFacingError("Choisissez l'association demandeuse.");
  const exercice = parseInt_(form.get("exercice"), null);
  if (!exercice || exercice < 2000 || exercice > 2100)
    throw new UserFacingError("Indiquez l'exercice (année) de la subvention.");
  const type = champ(form, "type");
  if (!(type in SUBVENTION_TYPES)) throw new UserFacingError("Type de subvention inconnu.");
  const objet = champ(form, "objet").slice(0, 200);
  if (!objet) throw new UserFacingError("Indiquez l'objet de la demande.");
  const demande = parseFloat_(form.get("montant_demande"), null);
  if (demande === null || !(demande > 0))
    throw new UserFacingError("Indiquez un montant demandé supérieur à zéro.");
  const budget = parseFloat_(form.get("budget_total"), null);
  const benef = parseInt_(form.get("beneficiaires"), null, 0);
  return {
    organisationId,
    exercice,
    type,
    objet,
    description: champOuNull(form, "description"),
    montantDemande: Math.round(demande * 100) / 100,
    budgetTotal: budget !== null && budget >= 0 ? Math.round(budget * 100) / 100 : null,
    beneficiaires: benef,
  };
}

/** Les associations (et autres organisations actives) qui peuvent demander. */
export async function organisationsDemandeuses(): Promise<
  { id: number; name: string; type: string; validee: boolean }[]
> {
  const rows = await prisma.organisation.findMany({
    where: { isActive: true, type: "association" },
    select: { id: true, name: true, type: true, validatedAt: true },
    orderBy: { name: "asc" },
  });
  return rows.map((o) => ({
    id: o.id,
    name: o.name,
    type: o.type,
    validee: Boolean(o.validatedAt),
  }));
}

function nomOrg(o: { legalFirstName: string | null }): string {
  return o.legalFirstName || "Madame, Monsieur";
}

/** Dépose une demande au nom d'une association (par un agent). */
export async function creerSubvention(
  e: SubventionEntree,
  acteur: CurrentUser,
): Promise<SubventionComplete> {
  const org = await prisma.organisation.findUnique({ where: { id: e.organisationId } });
  if (!org?.isActive) throw new UserFacingError("Organisation introuvable.");
  if (org.type !== "association")
    throw new UserFacingError("Seule une association peut demander une subvention.");
  const numero = await prochainNumero("SUB", e.exercice);
  const s = await prisma.subvention.create({
    data: {
      numero,
      organisationId: org.id,
      exercice: e.exercice,
      type: e.type,
      objet: e.objet,
      description: e.description,
      montantDemande: e.montantDemande,
      budgetTotal: e.budgetTotal,
      beneficiaires: e.beneficiaires,
      status: "deposee",
      depositedBy: acteur.name,
    },
    include: INCLUDE_SUBVENTION,
  });
  invalidateNavCounts();
  await auditRecord(
    "depot subvention",
    `${numero} · ${org.name} · ${montant(e.montantDemande)}`,
    "subventions",
    acteur.email,
  );
  if (org.email)
    await envoyerDepuisModele("subvention_recue", org.email, {
      prenom: nomOrg(org),
      numero,
      objet: e.objet,
      montant: montant(e.montantDemande),
      exercice: e.exercice,
      ...(await variablesServiceSubvention(s.id)),
    });
  for (const u of s.organisation.users)
    await notifier(
      u.id,
      "subvention",
      `Demande de subvention ${numero} enregistrée`,
      e.objet,
      `/portail/mes-subventions/${s.id}`,
    );
  return s;
}

/** Modifie une demande tant qu'elle n'est pas votée. */
export async function modifierSubvention(
  id: number,
  e: SubventionEntree,
  acteur: CurrentUser,
): Promise<void> {
  const s = await prisma.subvention.findUnique({ where: { id } });
  if (!s) throw new UserFacingError("Demande introuvable.");
  if (!estModifiable(s))
    throw new UserFacingError("Cette demande est close : elle ne peut plus être modifiée.");
  await prisma.subvention.update({
    where: { id },
    data: {
      organisationId: e.organisationId,
      exercice: e.exercice,
      type: e.type,
      objet: e.objet,
      description: e.description,
      montantDemande: e.montantDemande,
      budgetTotal: e.budgetTotal,
      beneficiaires: e.beneficiaires,
    },
  });
  await auditRecord("modification subvention", s.numero, "subventions", acteur.email);
}

export type AvisCommissionEntree = {
  avis: string;
  montant: number | null;
  date: Date | null;
  note: string | null;
};

export function lireAvisCommission(form: FormData): AvisCommissionEntree {
  const avis = champ(form, "avis");
  if (!(avis in AVIS_LABELS)) throw new UserFacingError("Choisissez l'avis de la commission.");
  const m = parseFloat_(form.get("montant"), null);
  const date = parseDate(form.get("date"));
  if (!date) throw new UserFacingError("Indiquez la date de la séance de la commission.");
  return {
    avis,
    montant: m !== null && m >= 0 ? Math.round(m * 100) / 100 : null,
    date,
    note: champOuNull(form, "note"),
  };
}

/**
 * Enregistre (ou corrige) l'avis de la commission, reporté par le service instructeur. Un seul
 * avis par dossier : celui de l'instance, pas celui d'une personne.
 */
export async function enregistrerAvisCommission(
  id: number,
  e: AvisCommissionEntree,
  acteur: CurrentUser,
): Promise<void> {
  const s = await prisma.subvention.findUnique({ where: { id } });
  if (!s) throw new UserFacingError("Demande introuvable.");
  if (!avisCommissionOuvert(s))
    throw new UserFacingError(
      "L'avis de la commission s'enregistre sur un dossier qui lui est soumis.",
    );
  await prisma.subvention.update({
    where: { id },
    data: {
      commissionAvis: e.avis,
      commissionMontant: e.montant,
      commissionDate: e.date,
      commissionNote: e.note,
    },
  });
  const detail = [
    AVIS_LABELS[e.avis].label,
    e.montant !== null ? montant(e.montant) : "",
    e.date ? `séance du ${dateCourte(e.date)}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  await prisma.subventionHistory.create({
    data: {
      subventionId: id,
      action: s.commissionAvis
        ? "Avis de la commission corrigé"
        : "Avis de la commission enregistré",
      comment: detail,
      performedBy: acteur.name,
    },
  });
  await auditRecord("avis commission", `${s.numero} · ${detail}`, "subventions", acteur.email);
}

export type DeliberationEntree = { date: Date | null; numero: string | null };

export function lireDeliberation(form: FormData): DeliberationEntree {
  return {
    date: parseDate(form.get("deliberation_date")),
    numero: champOuNull(form, "deliberation_numero")?.slice(0, 40) ?? null,
  };
}

/** Complète ou corrige la référence de la délibération d'un dossier voté. */
export async function enregistrerDeliberation(
  id: number,
  e: DeliberationEntree,
  acteur: CurrentUser,
): Promise<void> {
  const s = await prisma.subvention.findUnique({ where: { id } });
  if (!s) throw new UserFacingError("Demande introuvable.");
  if (s.status !== "votee" && s.status !== "versee")
    throw new UserFacingError("La délibération se renseigne sur un dossier voté.");
  if (!e.date) throw new UserFacingError("Indiquez la date de la séance du conseil municipal.");
  await prisma.subvention.update({
    where: { id },
    data: { deliberationDate: e.date, deliberationNumero: e.numero },
  });
  const ref = referenceDeliberation({ numero: e.numero, date: dateCourte(e.date) });
  await prisma.subventionHistory.create({
    data: {
      subventionId: id,
      action: "Délibération renseignée",
      comment: ref,
      performedBy: acteur.name,
    },
  });
  await auditRecord("deliberation subvention", `${s.numero} · ${ref}`, "subventions", acteur.email);
}

export type TransitionOpts = {
  montantAccorde?: number | null;
  note?: string | null;
  dateVersement?: Date | null;
  deliberationDate?: Date | null;
  deliberationNumero?: string | null;
};

export function lireTransition(form: FormData): { statut: string; opts: TransitionOpts } {
  return {
    statut: champ(form, "statut"),
    opts: {
      montantAccorde: parseFloat_(form.get("montant_accorde"), null),
      note: champOuNull(form, "note"),
      dateVersement: parseDate(form.get("date_versement")),
      ...lireDeliberationVote(form),
    },
  };
}

function lireDeliberationVote(
  form: FormData,
): Pick<TransitionOpts, "deliberationDate" | "deliberationNumero"> {
  const d = lireDeliberation(form);
  return { deliberationDate: d.date, deliberationNumero: d.numero };
}

/**
 * Ce qu'il faut pour enregistrer un vote : un montant, l'avis de la commission quand le dossier
 * lui a été soumis, la date de la séance du conseil municipal. Vérifié avant de solliciter une
 * étape du circuit, pour ne déranger personne sur un vote qui ne peut pas s'enregistrer.
 */
export function controlerVote(
  s: { status: string; commissionAvis: string | null },
  opts: TransitionOpts,
): { montant: number; date: Date } {
  const m = opts.montantAccorde;
  if (m === null || m === undefined || !(m >= 0))
    throw new UserFacingError("Indiquez le montant accordé (0 pour un vote sans attribution).");
  if (s.status === "avis" && !s.commissionAvis)
    throw new UserFacingError("Reportez d'abord l'avis de la commission sur ce dossier.");
  if (!opts.deliberationDate)
    throw new UserFacingError("Indiquez la date de la séance du conseil municipal.");
  return { montant: m, date: opts.deliberationDate };
}

/**
 * Fait avancer une demande. Vote et refus préviennent l'association (courriel
 * « subvention_decision » + cloche de ses membres) ; le versement prévient par la cloche.
 */
export async function changerStatutSubvention(
  id: number,
  nouveau: string,
  acteur: CurrentUser,
  opts: TransitionOpts = {},
): Promise<SubventionComplete> {
  const s = await chargerSubvention(id);
  if (!s) throw new UserFacingError("Demande introuvable.");
  const { commissionDuDossier } = await import("@/server/circuits-subvention");
  const commission = await commissionDuDossier(s);
  if (!transitionsSubvention(s.status, commission).includes(nouveau))
    throw new UserFacingError(refusDePassage(s.status, nouveau, commission));
  const now = new Date();
  const data: Prisma.SubventionUpdateInput = { status: nouveau };
  let detail = "";
  if (nouveau === "instruction") {
    data.instructeur = acteur.name;
  } else if (nouveau === "votee") {
    const { montant: m, date } = controlerVote(s, opts);
    data.montantAccorde = Math.round(m * 100) / 100;
    data.decisionAt = now;
    data.decisionNote = opts.note ?? null;
    data.deliberationDate = date;
    data.deliberationNumero = opts.deliberationNumero ?? null;
    detail = [
      montant(data.montantAccorde),
      referenceDeliberation(
        { numero: opts.deliberationNumero ?? null, date: dateCourte(date) },
        "délibération",
      ),
    ].join(" · ");
  } else if (nouveau === "refusee") {
    if (!opts.note) throw new UserFacingError("Indiquez le motif du refus.");
    data.decisionAt = now;
    data.decisionNote = opts.note;
    data.montantAccorde = null;
    detail = opts.note;
  } else if (nouveau === "versee") {
    const d = opts.dateVersement ?? now;
    detail = dateCourte(d);
    data.verseAt = d;
  }
  await prisma.subvention.update({ where: { id }, data });
  // Un vote, un versement ou un retour en arrière change le total des aides de l'association :
  // l'alerte « sans convention » du tableau de bord se recalcule sans attendre son cache.
  invaliderCacheValorisation();
  await prisma.subventionHistory.create({
    data: {
      subventionId: id,
      action: SUBVENTION_STATUS[nouveau]?.label ?? nouveau,
      comment: detail || null,
      performedBy: acteur.name,
    },
  });
  invalidateNavCounts();
  await auditRecord(
    `subvention ${nouveau}`,
    `${s.numero}${detail ? ` · ${detail}` : ""}`,
    "subventions",
    acteur.email,
  );
  const maj = (await chargerSubvention(id)) as SubventionComplete;
  const org = maj.organisation;
  if (nouveau === "votee" || nouveau === "refusee") {
    const accordee = nouveau === "votee";
    const cfg = await getSettings();
    if (org.email)
      await envoyerDepuisModele("subvention_decision", org.email, {
        prenom: nomOrg(org),
        numero: maj.numero,
        objet: maj.objet,
        decision: accordee ? "subvention accordée" : "demande refusée",
        montant_accorde: accordee ? `Montant accordé : ${montant(maj.montantAccorde ?? 0)}.` : "",
        // La référence de la délibération précède la note libre du service.
        note: [
          accordee && maj.deliberationDate
            ? `${referenceDeliberation({ numero: maj.deliberationNumero, date: dateCourte(maj.deliberationDate) })} du conseil municipal.`
            : "",
          opts.note ?? "",
        ]
          .filter(Boolean)
          .join(" "),
        exercice: maj.exercice,
        lien: `${cfg.APP_BASE_URL}/portail/mes-subventions/${maj.id}`,
        ...(await variablesServiceSubvention(maj.id)),
      });
    for (const u of org.users)
      await notifier(
        u.id,
        "subvention",
        accordee
          ? `Subvention ${maj.numero} accordée · ${montant(maj.montantAccorde ?? 0)}`
          : `Demande de subvention ${maj.numero} refusée`,
        maj.objet,
        `/portail/mes-subventions/${maj.id}`,
      );
  } else if (nouveau === "versee") {
    for (const u of org.users)
      await notifier(
        u.id,
        "subvention",
        `Subvention ${maj.numero} versée · ${montant(maj.montantAccorde ?? 0)}`,
        maj.objet,
        `/portail/mes-subventions/${maj.id}`,
      );
  }
  return maj;
}

/** Supprime une demande (seulement déposée). */
export async function supprimerSubvention(id: number, acteur: CurrentUser): Promise<string> {
  const s = await prisma.subvention.findUnique({ where: { id } });
  if (!s) throw new UserFacingError("Demande introuvable.");
  if (s.status !== "deposee" && s.status !== "brouillon")
    throw new UserFacingError("Seule une demande simplement déposée peut être supprimée.");
  await prisma.subvention.delete({ where: { id } });
  invalidateNavCounts();
  await auditRecord("suppression subvention", s.numero, "subventions", acteur.email);
  return s.numero;
}
