/**
 * Session et droits.
 *
 * `getSession` est mémoïsée par requête (React.cache) ; `getCurrentUser` y ajoute la
 * fiche utilisateur complète, son rôle, son organisation, les espaces dont il a la
 * charge et la configuration vivante, pour répondre à `canView` / `canEdit` /
 * `canDelete` / `isAdmin` / `isAgent`.
 *
 * Deux populations : les AGENTS (back-office, droits par catégorie) et les USAGERS
 * (portail : ne voient que leurs propres dossiers).
 */
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Role as RoleRow, User as UserRow } from "@/generated/prisma/client";
import { PERMISSION_CATEGORIES, type PermissionCategory } from "@/lib/constantes";
import { lireNiveaux, niveauEffectif } from "@/lib/droits";
import { conditionsAAccepter, connexionOuverte, PAGE_CONDITIONS } from "@/lib/portail";
import { dansPerimetre, perimetreDeConsultation } from "@/lib/secteurs";
import {
  type Acteur,
  agitPour,
  dossierOuvert,
  factureOuverte,
  fileDeTravail,
  usagerSuivi,
} from "@/lib/services";
import { auth } from "@/server/auth";
import { type AppSettings, getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { categoryEnabledIn, enabledIn } from "@/server/features";
import { redirigerAvecFlashDepuisRendu } from "@/server/flash";
import { servicesDe, voientTousEspaces } from "@/server/services";

const TOUCH_THROTTLE_MS = 60_000;

type SessionResult = Awaited<ReturnType<typeof auth.api.getSession>>;

/** Lit la session Better Auth et applique le délai d'inactivité (SESSION_LIFETIME_MINUTES). */
async function readSession(): Promise<SessionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const lifetimeMs =
    (Number.parseInt(process.env.SESSION_LIFETIME_MINUTES ?? "480", 10) || 480) * 60_000;
  const lastSeen = session.session.updatedAt.getTime();
  if (Date.now() - lastSeen > lifetimeMs) {
    await prisma.session.deleteMany({ where: { id: session.session.id } });
    return null;
  }
  if (Date.now() - lastSeen >= TOUCH_THROTTLE_MS) {
    try {
      await prisma.session.update({
        where: { id: session.session.id },
        data: { updatedAt: new Date() },
      });
    } catch (e) {
      console.error("[guards] horodatage d'activité échoué :", e);
    }
  }
  return session;
}

export const getSession = cache(async () => readSession());

/** L'utilisateur connecté, avec ses droits. */
export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  fonction: string | null;
  role: string;
  roleObj: RoleRow | null;
  kind: string;
  /** Date d'acceptation des conditions d'utilisation ; null = jamais acceptées. */
  acceptedCguAt: Date | null;
  /** Mot de passe généré par la collectivité : à remplacer avant d'accéder à quoi que ce soit. */
  motDePasseProvisoire: boolean;
  isAgent: boolean;
  isUsager: boolean;
  isAdmin: boolean;
  organisationId: number | null;
  /** Secteur de l'agent (salle | sport) ; null = transversal. */
  secteur: string | null;
  hasTwoFactor: boolean;
  createdAt: Date;
  icsToken: string | null;
  dashboardPrefs: string | null;
  listPrefs: string | null;
  notifEmail: boolean;
  totpFailedCount: number;
  totpLockedUntil: Date | null;
  /**
   * Les espaces dont l'agent a la charge (vide = tous). Un agent d'un secteur sans aucun
   * rattachement a pour périmètre tous les espaces de son secteur.
   */
  espacesGeres: number[];
  /** Le périmètre vient de rattachements nominatifs (et non de tout le secteur, ou de tout). */
  perimetreExplicite: boolean;
  settings: AppSettings;
  permLevel: (category: string) => number;
  canView: (category?: string | null) => boolean;
  canEdit: (category?: string | null) => boolean;
  canDelete: (category: string) => boolean;
  /** L'agent peut-il décider sur cet espace (droit + périmètre) ? */
  gereEspace: (espaceId: number) => boolean;
  /**
   * L'espace est-il dans le périmètre de GESTION de l'agent (sans condition de droit) ? C'est
   * la porte de tout ce qui modifie : fiche d'espace, saisie d'une réservation.
   */
  voitEspace: (espaceId: number) => boolean;
  /**
   * Le périmètre de CONSULTATION (vide = tous) : celui de gestion, ou tout quand un service de
   * l'agent « voit tous les espaces ». Il borne ce qui se lit : planning, fiches, dossiers.
   */
  espacesVus: number[];
  /** L'agent peut-il CONSULTER cet espace (lecture seule au-delà de son périmètre de gestion) ? */
  consulteEspace: (espaceId: number) => boolean;
  /** Les services pour lesquels l'agent agit aujourd'hui (membre, responsable, suppléant). */
  services: number[];
  /** L'agent agit-il pour ce service ? Vrai sans service, pour un administrateur, module coupé. */
  agitPour: (serviceId: number | null | undefined) => boolean;
  /** L'agent peut-il décider sur ce dossier : droit, périmètre d'espaces ET service du dossier. */
  gereDossier: (d: { espaceId: number; serviceId: number | null }) => boolean;
  /** Les services auxquels se limite sa file de travail ; null = pas de limite. */
  fileDeTravail: number[] | null;
  /** Peut-il toucher à la facture d'un dossier de ce service ? (un agent sans service : oui) */
  factureOuverte: (serviceId: number | null | undefined) => boolean;
  /** Geste de terrain (présence, personnel de service) sur un dossier de ce service. */
  dossierOuvert: (serviceId: number | null | undefined) => boolean;
  /** L'usager dont c'est le service de référence entre-t-il dans sa file de travail ? */
  suitUsager: (referenceId: number | null | undefined) => boolean;
};

export function buildCurrentUser(
  row: UserRow,
  roleObj: RoleRow | null,
  settings: AppSettings,
  espacesGeres: number[] = [],
  perimetreExplicite = espacesGeres.length > 0,
  services: number[] = [],
  voitTousEspaces = false,
): CurrentUser {
  const espacesVus = perimetreDeConsultation(espacesGeres, voitTousEspaces);
  const isAdmin = roleObj ? Boolean(roleObj.isAdmin) : row.role === "admin";
  const acteur: Acteur = { actif: enabledIn(settings, "processus"), isAdmin, services };
  const isUsager = roleObj ? Boolean(roleObj.isUsager) : row.kind === "usager";
  const isAgent = !isUsager;
  const permLevel = (category: string): number => {
    if (isUsager) return 0;
    if (!categoryEnabledIn(settings, category)) return 0;
    if (roleObj) {
      if (roleObj.isAdmin) return 3;
      // Les droits du rôle, corrigés par les dérogations propres au compte (src/lib/droits.ts).
      return niveauEffectif(
        lireNiveaux(roleObj.permissions),
        lireNiveaux(row.permissions),
        category,
      );
    }
    return row.role === "admin" ? 3 : 1;
  };
  const canEdit = (category?: string | null): boolean => {
    if (category === undefined || category === null) {
      return isAdmin || PERMISSION_CATEGORIES.some((c) => permLevel(c) >= 2);
    }
    return permLevel(category) >= 2;
  };
  const name = `${row.firstName} ${row.lastName}`.trim() || row.name || row.email;
  return {
    id: row.id,
    email: row.email,
    name,
    firstName: row.firstName,
    lastName: row.lastName,
    phone: row.phone,
    fonction: row.fonction,
    role: row.role,
    roleObj,
    kind: row.kind,
    acceptedCguAt: row.acceptedCguAt ?? null,
    motDePasseProvisoire: row.motDePasseProvisoire,
    isAgent,
    isUsager,
    isAdmin,
    organisationId: row.organisationId,
    secteur: row.secteur ?? null,
    hasTwoFactor: Boolean(row.twoFactorEnabled),
    createdAt: row.createdAt,
    icsToken: row.icsToken,
    dashboardPrefs: row.dashboardPrefs,
    listPrefs: row.listPrefs,
    notifEmail: row.notifEmail,
    totpFailedCount: row.totpFailedCount,
    totpLockedUntil: row.totpLockedUntil,
    espacesGeres,
    perimetreExplicite,
    settings,
    permLevel,
    canView: (category) =>
      category === undefined || category === null ? isAgent : permLevel(category) >= 1,
    canEdit,
    canDelete: (category) => permLevel(category) >= 3,
    gereEspace: (espaceId) =>
      canEdit("reservations") && (espacesGeres.length === 0 || espacesGeres.includes(espaceId)),
    voitEspace: (espaceId) => dansPerimetre(espacesGeres, espaceId),
    espacesVus,
    consulteEspace: (espaceId) => dansPerimetre(espacesVus, espaceId),
    services,
    agitPour: (serviceId) => agitPour(acteur, serviceId),
    gereDossier: (d) =>
      canEdit("reservations") &&
      (espacesGeres.length === 0 || espacesGeres.includes(d.espaceId)) &&
      agitPour(acteur, d.serviceId),
    fileDeTravail: fileDeTravail(acteur),
    factureOuverte: (serviceId) => factureOuverte(acteur, serviceId),
    dossierOuvert: (serviceId) => dossierOuvert(acteur, serviceId),
    suitUsager: (referenceId) => usagerSuivi(acteur, referenceId),
  };
}

/** Charge un utilisateur et son rôle en CurrentUser (hors requête : tâches, tests). */
export async function loadUser(userId: string): Promise<CurrentUser | null> {
  const [row, settings] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    getSettings(),
  ]);
  if (!row?.isActive) return null;
  const [roleObj, espaces] = await Promise.all([
    row.role ? prisma.role.findUnique({ where: { name: row.role } }) : null,
    prisma.espaceGestionnaire.findMany({ where: { userId }, select: { espaceId: true } }),
  ]);
  const services =
    row.kind === "agent" && enabledIn(settings, "processus") ? await servicesDe(row.id) : [];
  return buildCurrentUser(
    row,
    roleObj,
    settings,
    await perimetre(row, espaces),
    espaces.length > 0,
    services,
    // Un de ses services consulte tous les espaces : sa vue s'élargit, pas ses décisions.
    services.length > 0 && (await voientTousEspaces(services)),
  );
}

/**
 * Le périmètre d'un agent : ses rattachements ; à défaut, tous les espaces de son secteur ;
 * sans secteur ni rattachement, tout (liste vide). Un secteur sans aucun espace ne donne accès
 * à rien : l'identifiant 0, qu'aucun espace ne porte, tient lieu de périmètre vide.
 */
async function perimetre(row: UserRow, rattachements: { espaceId: number }[]): Promise<number[]> {
  if (rattachements.length) return rattachements.map((e) => e.espaceId);
  if (row.kind !== "agent" || !row.secteur) return [];
  const duSecteur = await prisma.espace.findMany({
    where: { secteur: row.secteur },
    select: { id: true },
  });
  return duSecteur.length ? duSecteur.map((e) => e.id) : [0];
}

/** `current_user` : null si personne n'est connecté. Mémoïsé par requête. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSession();
  if (!session) return null;
  const user = await loadUser(session.user.id);
  // Portail coupé : la session d'un usager ne vaut plus rien (il est traité comme déconnecté).
  // Un agent n'est jamais concerné.
  if (user && !connexionOuverte(user.kind, user.settings.PORTAIL_ENABLED)) return null;
  return user;
});

/** La page où un compte créé par la collectivité remplace son mot de passe provisoire. */
export const PAGE_PREMIER_MOT_DE_PASSE = "/premier-mot-de-passe";

/** Chemin courant, pour le paramètre `next` de la page de connexion. */
async function cheminCourant(): Promise<string> {
  const h = await headers();
  const p = h.get("x-pathname") ?? "/";
  const s = h.get("x-search") ?? "";
  return p + s;
}

/** Connexion requise : redirige vers /connexion sinon. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    const next = await cheminCourant();
    redirect(next && next !== "/" ? `/connexion?next=${encodeURIComponent(next)}` : "/connexion");
  }
  // Mot de passe généré par la collectivité : la personne en choisit un avant tout le reste,
  // pages comme routes d'écriture. La page et la route de ce choix n'appellent pas cette garde.
  if (user.motDePasseProvisoire) redirect(PAGE_PREMIER_MOT_DE_PASSE);
  return user;
}

/** Un AGENT connecté (back-office) ; un usager est renvoyé vers le portail. */
export async function requireAgent(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!user.isAgent) redirect("/portail/mes-reservations");
  return user;
}

/** Un USAGER connecté (portail) ; un agent est renvoyé vers le back-office. */
export async function requireUsager(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.isAgent) redirect("/");
  // Un compte créé par la collectivité (ou invité) accepte les conditions avant tout le reste :
  // pages comme routes d'écriture de son espace. La page d'acceptation, elle, n'appelle pas
  // cette garde.
  if (conditionsAAccepter(user, user.settings.PORTAIL_CONDITIONS)) redirect(PAGE_CONDITIONS);
  return user;
}

/** Un USAGER connecté, qu'il ait accepté les conditions ou non (page et route d'acceptation). */
export async function requireUsagerSansConditions(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.isAgent) redirect("/");
  return user;
}

async function deny(
  message = "Vous n'avez pas les droits pour effectuer cette action.",
): Promise<never> {
  redirigerAvecFlashDepuisRendu("/", message, "danger");
}

/** Lecture d'une catégorie. */
export async function requireView(category: PermissionCategory | string): Promise<CurrentUser> {
  const user = await requireAgent();
  if (!user.canView(category)) await deny("Accès non autorisé à cette section.");
  return user;
}

/** Écriture sur une catégorie (ou n'importe laquelle si absente). */
export async function requireEdit(
  category?: PermissionCategory | string | null,
): Promise<CurrentUser> {
  const user = await requireAgent();
  if (!user.canEdit(category ?? null)) await deny();
  return user;
}

/** Suppression sur une catégorie. */
export async function requireDelete(category: PermissionCategory | string): Promise<CurrentUser> {
  const user = await requireAgent();
  if (!user.canDelete(category)) await deny();
  return user;
}

/** Réservé aux administrateurs. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireAgent();
  if (!user.isAdmin) await deny("Accès réservé aux administrateurs.");
  return user;
}

/** Variante pour les routes API (route.ts) : lève au lieu de rediriger. */
export class ApiAuthError extends Error {
  constructor(
    readonly statut: 401 | 403,
    message: string,
  ) {
    super(message);
    this.name = "ApiAuthError";
  }
}

export async function requireUserApi(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiAuthError(401, "Authentification requise.");
  return user;
}

export async function requireViewApi(category: string): Promise<CurrentUser> {
  const user = await requireUserApi();
  if (!user.canView(category)) throw new ApiAuthError(403, "Droits insuffisants.");
  return user;
}

export async function requireEditApi(category?: string | null): Promise<CurrentUser> {
  const user = await requireUserApi();
  if (!user.canEdit(category ?? null)) throw new ApiAuthError(403, "Droits insuffisants.");
  return user;
}

export async function requireAdminApi(): Promise<CurrentUser> {
  const user = await requireUserApi();
  if (!user.isAdmin) throw new ApiAuthError(403, "Accès réservé aux administrateurs.");
  return user;
}

/** Enveloppe d'une route API : convertit un refus en réponse HTTP. */
export async function reponseApi(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ApiAuthError) {
      return Response.json({ error: e.message }, { status: e.statut });
    }
    throw e;
  }
}

/** Un identifiant de fiche depuis un paramètre de route ; 404 sinon. */
export function idDeRoute(raw: string | undefined): number {
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isInteger(n) || n <= 0) notFound();
  return n;
}
