/**
 * Configuration applicative persistée en base (table app_config).
 *
 * - Le `.env` ne sert que pour l'amorçage et comme repli.
 * - Les valeurs sensibles (mots de passe, clés) sont chiffrées (server/secret-crypto.ts).
 * - Toute clé MANAGED est modifiable depuis Paramètres.
 */
import { prisma } from "@/server/db";
import { decryptSecret, encryptSecret } from "@/server/secret-crypto";

export const SECRET_KEYS = new Set(["MAIL_PASSWORD", "SMS_API_KEY"]);

export const BOOL_KEYS = new Set([
  "MAIL_ENABLED",
  "MAIL_USE_TLS",
  "SMS_ENABLED",
  "PORTAIL_ENABLED",
  "INSCRIPTION_ENABLED",
  "PAIEMENTS_ENABLED",
  "SIGNATURE_ENABLED",
  "MATERIEL_ENABLED",
  "SUBVENTIONS_ENABLED",
  "DOCUMENTS_ENABLED",
  "CAMPAGNES_ENABLED",
  "PERSONNEL_ENABLED",
  "PROCESSUS_ENABLED",
  "PAYFIP_ENABLED",
  "PLANNING_PERSONNEL_ENABLED",
  "RAPPEL_J7",
  "ASSOCIATIONS_PAIENT_SALLE",
  "ASSOCIATIONS_PAIENT_SPORT",
  "ASSOCIATIONS_EXT_PAIENT_SALLE",
  "ASSOCIATIONS_EXT_PAIENT_SPORT",
  "ASSOCIATIONS_CAUTION_SALLE",
  "ASSOCIATIONS_CAUTION_SPORT",
  "ASSOCIATIONS_EXT_CAUTION_SALLE",
  "ASSOCIATIONS_EXT_CAUTION_SPORT",
  "CAMPAGNES_CAUTION",
  "PAIEMENT_AVANCE",
  "RAPPEL_J1",
  "PLANNING_HEBDO_ENABLED",
  "VALIDATION_COMPTE_USAGER",
  "PORTAIL_AFFICHER_TARIFS",
]);
export const INT_KEYS = new Set([
  "MAIL_PORT",
  "DOCUMENT_MAX_MB",
  "BACKUP_DB_KEEP",
  "RELANCE_SIGNATURE_JOURS",
  "ARCHIVAGE_AUTO_JOURS",
  "PLANNING_ARCHIVES_ANNEES",
  "SOLDE_JOURS_AVANT",
  "DELAI_ANNULATION_JOURS",
  "SIGNATURE_VALIDITE_HEURES",
  "ALERTE_PIECES_JOURS",
  "CAUTION_DELAI_RESTITUTION_JOURS",
  "OPTION_RELANCE_JOURS",
  "PLANNING_HEBDO_JOUR",
  "ACCESSIBILITE_TAUX",
  "RGPD_INACTIVITE_MOIS",
  "RGPD_PREAVIS_JOURS",
  "RGPD_CONSERVATION_ANNEES",
]);
export const FLOAT_KEYS = new Set([
  "TVA_TAUX",
  "ACOMPTE_PCT",
  "CAUTION_SEUIL_VALIDATION",
  "VALORISATION_SEUIL_CONVENTION",
  "VALORISATION_SEUIL_CERTIFICATION",
]);

/** Ensemble des clés gérées en base (= celles écrites par la page Paramètres). */
export const MANAGED = new Set<string>([
  ...BOOL_KEYS,
  ...INT_KEYS,
  ...FLOAT_KEYS,
  "COLLECTIVITE_NOM",
  "COLLECTIVITE_ADRESSE",
  "COLLECTIVITE_EMAIL",
  "PIECES_REGLE",
  "SOLDE_MOMENT",
  "ANNULATION_BAREME",
  "ACOMPTE_PAR_TYPE",
  "COLLECTIVITE_TELEPHONE",
  "COLLECTIVITE_SIRET",
  "COLLECTIVITE_SITE_WEB",
  "COLLECTIVITE_SIGNATAIRE",
  "COLLECTIVITE_SIGNATAIRE_QUALITE",
  "COLLECTIVITE_LOGO",
  "UI_PRIMARY_COLOR",
  "PORTAIL_TITRE",
  "PORTAIL_ACCROCHE",
  "PORTAIL_CONDITIONS",
  "MAIL_SERVER",
  "MAIL_USERNAME",
  "MAIL_PASSWORD",
  "MAIL_DEFAULT_SENDER",
  "SMS_PROVIDER",
  "SMS_API_URL",
  "SMS_API_KEY",
  "SMS_SENDER",
  "PAYFIP_MODE",
  "CONVENTION_TEXTE",
  "AGENTS_NOTIFIES",
  "ACCESSIBILITE_ETAT",
  "ACCESSIBILITE_DATE",
  "ACCESSIBILITE_TEXTE",
  "MENTIONS_LEGALES_TEXTE",
  "DONNEES_PERSONNELLES_TEXTE",
  "SUBVENTIONS_SERVICE_NOM",
  "SUBVENTIONS_SERVICE_EMAIL",
  "SUBVENTIONS_SERVICE_TELEPHONE",
]);

/** Réglages NON gérés en base (amorçage et sécurité), lus dans l'environnement seul. */
export type EnvOnly = {
  SESSION_LIFETIME_MINUTES: number;
  PASSWORD_MIN_LENGTH: number;
  LOGIN_MAX_ATTEMPTS: number;
  LOGIN_LOCKOUT_MINUTES: number;
  REQUIRE_2FA_ADMIN: boolean;
  TRUST_PROXY: boolean;
  APP_BASE_URL: string;
  /** Adresse du web service PayFiP (celle de la DGFiP par défaut ; une autre pour un bouchon). */
  PAYFIP_URL: string;
  BACKUP_DB_DIR: string;
  ADMIN_EMAIL: string;
};

/** La configuration vivante. */
export type AppSettings = EnvOnly & {
  COLLECTIVITE_NOM: string;
  COLLECTIVITE_ADRESSE: string;
  COLLECTIVITE_EMAIL: string;
  COLLECTIVITE_TELEPHONE: string;
  /** Le SIRET de la collectivité, porté par ses factures (« 219 200 201 00016 »). */
  COLLECTIVITE_SIRET: string;
  COLLECTIVITE_SITE_WEB: string;
  /** Logo de la collectivité en URL de données (vide = pictogramme par défaut). */
  COLLECTIVITE_LOGO: string;
  COLLECTIVITE_SIGNATAIRE: string;
  COLLECTIVITE_SIGNATAIRE_QUALITE: string;
  UI_PRIMARY_COLOR: string;
  PORTAIL_TITRE: string;
  PORTAIL_ACCROCHE: string;
  PORTAIL_CONDITIONS: string;
  MAIL_ENABLED: boolean;
  MAIL_SERVER: string;
  MAIL_PORT: number;
  MAIL_USE_TLS: boolean;
  MAIL_USERNAME: string;
  MAIL_PASSWORD: string;
  MAIL_DEFAULT_SENDER: string;
  SMS_ENABLED: boolean;
  SMS_PROVIDER: string;
  SMS_API_URL: string;
  SMS_API_KEY: string;
  SMS_SENDER: string;
  PORTAIL_ENABLED: boolean;
  INSCRIPTION_ENABLED: boolean;
  PAIEMENTS_ENABLED: boolean;
  SIGNATURE_ENABLED: boolean;
  MATERIEL_ENABLED: boolean;
  SUBVENTIONS_ENABLED: boolean;
  DOCUMENTS_ENABLED: boolean;
  CAMPAGNES_ENABLED: boolean;
  PERSONNEL_ENABLED: boolean;
  /** Module Processus et circuits : services, aiguillage et étapes de contrôle. */
  PROCESSUS_ENABLED: boolean;
  /** Paiement en ligne des factures sur le portail, par PayFiP (DGFiP), mode web service. */
  PAYFIP_ENABLED: boolean;
  /** simulateur | test | activation | production (voir src/lib/payfip.ts). */
  PAYFIP_MODE: string;
  /** Planning de service hebdomadaire envoyé par courriel à chaque personne de service (même jour que PLANNING_HEBDO_JOUR). */
  PLANNING_PERSONNEL_ENABLED: boolean;
  DOCUMENT_MAX_MB: number;
  TVA_TAUX: number;
  ACOMPTE_PCT: number;
  /** Taux d'acompte propres à certains types d'usager : « association:0;entreprise:50 ». */
  ACOMPTE_PAR_TYPE: string;
  /**
   * Les associations de la commune paient-elles sur les espaces du secteur Salles ? Sinon gratuit
   * d'office. Les associations extérieures (profil « Association extérieure ») ont leur réglage.
   */
  ASSOCIATIONS_PAIENT_SALLE: boolean;
  /** Même réglage pour le secteur Sports. */
  ASSOCIATIONS_PAIENT_SPORT: boolean;
  /** Les associations extérieures à la commune paient-elles sur le secteur Salles ? Sports ? */
  ASSOCIATIONS_EXT_PAIENT_SALLE: boolean;
  ASSOCIATIONS_EXT_PAIENT_SPORT: boolean;
  /** Les associations versent-elles la caution de l'espace sur le secteur Salles ? Sports ? */
  ASSOCIATIONS_CAUTION_SALLE: boolean;
  ASSOCIATIONS_CAUTION_SPORT: boolean;
  /** Même réglage de caution pour les associations extérieures à la commune. */
  ASSOCIATIONS_EXT_CAUTION_SALLE: boolean;
  ASSOCIATIONS_EXT_CAUTION_SPORT: boolean;
  /** Un créneau de saison attribué par une campagne porte-t-il la caution de l'espace ? */
  CAMPAGNES_CAUTION: boolean;
  /** Les usagers paient d'avance : le taux général d'acompte vaut 100 % (un taux par type prime). */
  PAIEMENT_AVANCE: boolean;
  /** Quand part la facture de solde : « avant » (SOLDE_JOURS_AVANT jours avant l'événement) ou « terminee ». */
  SOLDE_MOMENT: string;
  SOLDE_JOURS_AVANT: number;
  RAPPEL_J7: boolean;
  RAPPEL_J1: boolean;
  /** Planning hebdomadaire (PDF) envoyé aux gestionnaires de chaque espace. */
  PLANNING_HEBDO_ENABLED: boolean;
  /** Jour ISO de l'envoi (1 = lundi … 7 = dimanche). */
  PLANNING_HEBDO_JOUR: number;
  VALIDATION_COMPTE_USAGER: boolean;
  PORTAIL_AFFICHER_TARIFS: boolean;
  RELANCE_SIGNATURE_JOURS: number;
  ARCHIVAGE_AUTO_JOURS: number;
  /** Années pendant lesquelles les créneaux d'un dossier archivé restent au planning (0 : jamais). */
  PLANNING_ARCHIVES_ANNEES: number;
  DELAI_ANNULATION_JOURS: number;
  SIGNATURE_VALIDITE_HEURES: number;
  ALERTE_PIECES_JOURS: number;
  /** avertir | depot | acceptation : effet des pièces attendues manquantes ou expirées. */
  PIECES_REGLE: string;
  /** Barème de frais d'annulation « 30:0;7:50;0:100 » (jours avant : % du TTC) ; vide = aucun. */
  ANNULATION_BAREME: string;
  /** Au-delà de ce montant (€), une retenue sur caution attend la validation d'un administrateur. */
  CAUTION_SEUIL_VALIDATION: number;
  /** Jours après la fin de l'événement avant qu'une caution non restituée soit en alerte. */
  CAUTION_DELAI_RESTITUTION_JOURS: number;
  /** Jours avant l'échéance d'une option où l'usager est relancé. */
  OPTION_RELANCE_JOURS: number;
  /** Total d'aides (avantages en nature + subventions) à partir duquel une convention est obligatoire. */
  VALORISATION_SEUIL_CONVENTION: number;
  /** Total d'aides à partir duquel les comptes de l'association doivent être certifiés. */
  VALORISATION_SEUIL_CERTIFICATION: number;
  /** Mois sans connexion après lesquels un compte usager est anonymisé (0 = jamais). */
  RGPD_INACTIVITE_MOIS: number;
  /** Jours entre le courriel de préavis et l’anonymisation. */
  RGPD_PREAVIS_JOURS: number;
  /** Années de conservation d’un dossier archivé avant purge de ses données personnelles (0 = jamais). */
  RGPD_CONSERVATION_ANNEES: number;
  CONVENTION_TEXTE: string;
  /** Déclaration d'accessibilité : non_evalue | non_conforme | partiellement_conforme | totalement_conforme. */
  ACCESSIBILITE_ETAT: string;
  /** Taux de conformité RGAA (%) ; -1 = non renseigné. */
  ACCESSIBILITE_TAUX: number;
  /** Date de l'audit (texte libre, « 12 mars 2026 »). */
  ACCESSIBILITE_DATE: string;
  /** Non-conformités, dérogations, plan d'amélioration (texte libre). */
  ACCESSIBILITE_TEXTE: string;
  /** Mentions légales (texte libre) : éditeur, directeur de publication, hébergeur. */
  MENTIONS_LEGALES_TEXTE: string;
  /** Compléments de la page « Données personnelles » (délégué à la protection des données…). */
  DONNEES_PERSONNELLES_TEXTE: string;
  /** Le service qui accompagne les associations pour leur dossier de subvention. */
  SUBVENTIONS_SERVICE_NOM: string;
  /** Son courriel et son téléphone ; vides : ceux de la collectivité. */
  SUBVENTIONS_SERVICE_EMAIL: string;
  SUBVENTIONS_SERVICE_TELEPHONE: string;
  AGENTS_NOTIFIES: string;
  BACKUP_DB_KEEP: number;
  [key: string]: unknown;
};

function envBool(name: string, def: boolean): boolean {
  const v = process.env[name];
  if (v === undefined || v === "") return def;
  return ["true", "1", "yes", "on"].includes(v.toLowerCase());
}
function envInt(name: string, def: number): number {
  const n = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(n) ? n : def;
}
function envFloat(name: string, def: number): number {
  const n = Number.parseFloat((process.env[name] ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : def;
}
function envStr(name: string, def = ""): string {
  return process.env[name] ?? def;
}

export const CONVENTION_TEXTE_DEFAUT = `La collectivité met à disposition de l'occupant l'espace désigné ci-dessus, aux dates et horaires indiqués, pour l'objet déclaré et pour lui seul.

L'occupant s'engage à respecter le règlement intérieur de l'espace, les consignes de sécurité, la capacité d'accueil autorisée, et à restituer les lieux dans l'état où il les a trouvés. Il est responsable des dommages causés aux locaux, au mobilier et au matériel pendant la durée de l'occupation et déclare être couvert par une assurance responsabilité civile.

Toute sous-location est interdite. La collectivité se réserve le droit d'annuler la mise à disposition pour un motif d'intérêt général.

La redevance, la caution et les éventuelles prestations complémentaires sont celles détaillées dans la présente convention ; leur règlement s'effectue selon les modalités indiquées.`;

/** Les défauts, lus dans l'environnement. */
export function envDefaults(): AppSettings {
  return {
    SESSION_LIFETIME_MINUTES: envInt("SESSION_LIFETIME_MINUTES", 480),
    PASSWORD_MIN_LENGTH: envInt("PASSWORD_MIN_LENGTH", 10),
    LOGIN_MAX_ATTEMPTS: envInt("LOGIN_MAX_ATTEMPTS", 5),
    LOGIN_LOCKOUT_MINUTES: envInt("LOGIN_LOCKOUT_MINUTES", 15),
    REQUIRE_2FA_ADMIN: envBool("REQUIRE_2FA_ADMIN", false),
    TRUST_PROXY: envBool("TRUST_PROXY", false),
    APP_BASE_URL: envStr(
      "APP_BASE_URL",
      process.env.APP_URL ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    ),
    PAYFIP_URL: envStr("PAYFIP_URL", "https://www.payfip.gouv.fr/tpa/services/securite"),
    BACKUP_DB_DIR: envStr("BACKUP_DB_DIR"),
    ADMIN_EMAIL: envStr("ADMIN_EMAIL"),

    COLLECTIVITE_NOM: envStr("COLLECTIVITE_NOM", "Ville de Châtillon"),
    COLLECTIVITE_ADRESSE: envStr(
      "COLLECTIVITE_ADRESSE",
      "1 place de la Libération, 92320 Châtillon",
    ),
    COLLECTIVITE_EMAIL: envStr("COLLECTIVITE_EMAIL", "reservations@chatillon92.fr"),
    COLLECTIVITE_TELEPHONE: envStr("COLLECTIVITE_TELEPHONE", ""),
    COLLECTIVITE_SIRET: envStr("COLLECTIVITE_SIRET", "219 200 201 00016"),
    COLLECTIVITE_SITE_WEB: envStr("COLLECTIVITE_SITE_WEB", "https://www.ville-chatillon.fr"),
    COLLECTIVITE_LOGO: envStr("COLLECTIVITE_LOGO", ""),
    COLLECTIVITE_SIGNATAIRE: envStr("COLLECTIVITE_SIGNATAIRE", ""),
    COLLECTIVITE_SIGNATAIRE_QUALITE: envStr("COLLECTIVITE_SIGNATAIRE_QUALITE", "Le Maire"),
    UI_PRIMARY_COLOR: envStr("UI_PRIMARY_COLOR"),
    PORTAIL_TITRE: envStr("PORTAIL_TITRE", "Réservez une salle ou un équipement de la ville"),
    PORTAIL_ACCROCHE: envStr(
      "PORTAIL_ACCROCHE",
      "Associations, entreprises, habitants : trouvez l'espace adapté à votre événement et déposez votre demande en ligne.",
    ),
    PORTAIL_CONDITIONS: envStr("PORTAIL_CONDITIONS", ""),
    MAIL_ENABLED: envBool("MAIL_ENABLED", true),
    MAIL_SERVER: envStr("MAIL_SERVER", "localhost"),
    MAIL_PORT: envInt("MAIL_PORT", 587),
    MAIL_USE_TLS: envBool("MAIL_USE_TLS", true),
    MAIL_USERNAME: envStr("MAIL_USERNAME"),
    MAIL_PASSWORD: envStr("MAIL_PASSWORD"),
    MAIL_DEFAULT_SENDER: envStr("MAIL_DEFAULT_SENDER", "noreply@localhost"),
    SMS_ENABLED: envBool("SMS_ENABLED", false),
    SMS_PROVIDER: envStr("SMS_PROVIDER", "console"),
    SMS_API_URL: envStr("SMS_API_URL"),
    SMS_API_KEY: envStr("SMS_API_KEY"),
    SMS_SENDER: envStr("SMS_SENDER", "CityResa"),
    PORTAIL_ENABLED: envBool("PORTAIL_ENABLED", true),
    INSCRIPTION_ENABLED: envBool("INSCRIPTION_ENABLED", true),
    PAIEMENTS_ENABLED: envBool("PAIEMENTS_ENABLED", true),
    SIGNATURE_ENABLED: envBool("SIGNATURE_ENABLED", true),
    MATERIEL_ENABLED: envBool("MATERIEL_ENABLED", true),
    SUBVENTIONS_ENABLED: envBool("SUBVENTIONS_ENABLED", true),
    CAMPAGNES_ENABLED: envBool("CAMPAGNES_ENABLED", true),
    DOCUMENTS_ENABLED: envBool("DOCUMENTS_ENABLED", true),
    PERSONNEL_ENABLED: envBool("PERSONNEL_ENABLED", true),
    PROCESSUS_ENABLED: envBool("PROCESSUS_ENABLED", true),
    PAYFIP_ENABLED: envBool("PAYFIP_ENABLED", false),
    PAYFIP_MODE: envStr("PAYFIP_MODE", "simulateur"),
    PLANNING_PERSONNEL_ENABLED: envBool("PLANNING_PERSONNEL_ENABLED", false),
    DOCUMENT_MAX_MB: envInt("DOCUMENT_MAX_MB", 10),
    TVA_TAUX: envFloat("TVA_TAUX", 0),
    ACOMPTE_PCT: envFloat("ACOMPTE_PCT", 30),
    ACOMPTE_PAR_TYPE: envStr("ACOMPTE_PAR_TYPE", ""),
    ASSOCIATIONS_PAIENT_SALLE: envBool("ASSOCIATIONS_PAIENT_SALLE", true),
    ASSOCIATIONS_PAIENT_SPORT: envBool("ASSOCIATIONS_PAIENT_SPORT", true),
    ASSOCIATIONS_EXT_PAIENT_SALLE: envBool("ASSOCIATIONS_EXT_PAIENT_SALLE", true),
    ASSOCIATIONS_EXT_PAIENT_SPORT: envBool("ASSOCIATIONS_EXT_PAIENT_SPORT", true),
    ASSOCIATIONS_CAUTION_SALLE: envBool("ASSOCIATIONS_CAUTION_SALLE", false),
    ASSOCIATIONS_CAUTION_SPORT: envBool("ASSOCIATIONS_CAUTION_SPORT", true),
    ASSOCIATIONS_EXT_CAUTION_SALLE: envBool("ASSOCIATIONS_EXT_CAUTION_SALLE", true),
    ASSOCIATIONS_EXT_CAUTION_SPORT: envBool("ASSOCIATIONS_EXT_CAUTION_SPORT", true),
    CAMPAGNES_CAUTION: envBool("CAMPAGNES_CAUTION", false),
    PAIEMENT_AVANCE: envBool("PAIEMENT_AVANCE", false),
    SOLDE_MOMENT: envStr("SOLDE_MOMENT", "avant"),
    SOLDE_JOURS_AVANT: envInt("SOLDE_JOURS_AVANT", 7),
    RAPPEL_J7: envBool("RAPPEL_J7", true),
    RAPPEL_J1: envBool("RAPPEL_J1", true),
    PLANNING_HEBDO_ENABLED: envBool("PLANNING_HEBDO_ENABLED", false),
    PLANNING_HEBDO_JOUR: envInt("PLANNING_HEBDO_JOUR", 1),
    VALIDATION_COMPTE_USAGER: envBool("VALIDATION_COMPTE_USAGER", false),
    PORTAIL_AFFICHER_TARIFS: envBool("PORTAIL_AFFICHER_TARIFS", true),
    RELANCE_SIGNATURE_JOURS: envInt("RELANCE_SIGNATURE_JOURS", 3),
    ARCHIVAGE_AUTO_JOURS: envInt("ARCHIVAGE_AUTO_JOURS", 30),
    PLANNING_ARCHIVES_ANNEES: envInt("PLANNING_ARCHIVES_ANNEES", 3),
    DELAI_ANNULATION_JOURS: envInt("DELAI_ANNULATION_JOURS", 7),
    SIGNATURE_VALIDITE_HEURES: envInt("SIGNATURE_VALIDITE_HEURES", 72),
    ALERTE_PIECES_JOURS: envInt("ALERTE_PIECES_JOURS", 30),
    PIECES_REGLE: envStr("PIECES_REGLE", "avertir"),
    ANNULATION_BAREME: envStr("ANNULATION_BAREME", ""),
    CAUTION_SEUIL_VALIDATION: envFloat("CAUTION_SEUIL_VALIDATION", 500),
    CAUTION_DELAI_RESTITUTION_JOURS: envInt("CAUTION_DELAI_RESTITUTION_JOURS", 30),
    OPTION_RELANCE_JOURS: envInt("OPTION_RELANCE_JOURS", 3),
    VALORISATION_SEUIL_CONVENTION: envFloat("VALORISATION_SEUIL_CONVENTION", 23000),
    VALORISATION_SEUIL_CERTIFICATION: envFloat("VALORISATION_SEUIL_CERTIFICATION", 153000),
    RGPD_INACTIVITE_MOIS: envInt("RGPD_INACTIVITE_MOIS", 36),
    RGPD_PREAVIS_JOURS: envInt("RGPD_PREAVIS_JOURS", 30),
    RGPD_CONSERVATION_ANNEES: envInt("RGPD_CONSERVATION_ANNEES", 5),
    ACCESSIBILITE_ETAT: envStr("ACCESSIBILITE_ETAT", "non_evalue"),
    ACCESSIBILITE_TAUX: envInt("ACCESSIBILITE_TAUX", -1),
    ACCESSIBILITE_DATE: envStr("ACCESSIBILITE_DATE", ""),
    ACCESSIBILITE_TEXTE: envStr("ACCESSIBILITE_TEXTE", ""),
    MENTIONS_LEGALES_TEXTE: envStr("MENTIONS_LEGALES_TEXTE", ""),
    DONNEES_PERSONNELLES_TEXTE: envStr("DONNEES_PERSONNELLES_TEXTE", ""),
    SUBVENTIONS_SERVICE_NOM: envStr("SUBVENTIONS_SERVICE_NOM", "Service de la vie associative"),
    SUBVENTIONS_SERVICE_EMAIL: envStr("SUBVENTIONS_SERVICE_EMAIL", "asso@chatillon92.fr"),
    SUBVENTIONS_SERVICE_TELEPHONE: envStr("SUBVENTIONS_SERVICE_TELEPHONE", "01 42 31 82 31"),
    CONVENTION_TEXTE: envStr("CONVENTION_TEXTE", CONVENTION_TEXTE_DEFAUT),
    AGENTS_NOTIFIES: envStr("AGENTS_NOTIFIES", ""),
    BACKUP_DB_KEEP: envInt("BACKUP_DB_KEEP", 14),
  };
}

/** Convertit la chaîne stockée vers le type attendu. */
export function cast(key: string, raw: string | null | undefined): unknown {
  const r = raw ?? "";
  if (BOOL_KEYS.has(key)) return ["true", "1", "yes", "on"].includes(String(r).toLowerCase());
  if (INT_KEYS.has(key)) {
    const n = Number.parseInt(String(r), 10);
    return Number.isFinite(n) ? n : 0;
  }
  if (FLOAT_KEYS.has(key)) {
    const n = Number.parseFloat(String(r).replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  }
  return r;
}

/** Convertit une valeur typée vers la chaîne à stocker. */
export function serialize(key: string, value: unknown): string {
  if (BOOL_KEYS.has(key)) return value ? "true" : "false";
  if (value === null || value === undefined) return "";
  return String(value);
}

// Cache en mémoire de processus (60 s), sur globalThis (HMR).
const CACHE_TTL_MS = process.env.CITYRESA_TEST ? 0 : 60_000;
type CacheReglages = { at: number; settings: AppSettings } | null;
const partage = globalThis as unknown as { __cityresaReglages?: { cache: CacheReglages } };
partage.__cityresaReglages ??= { cache: null };
const memo = partage.__cityresaReglages;

async function load(): Promise<AppSettings> {
  const settings = envDefaults();
  try {
    const rows = await prisma.appConfig.findMany();
    for (const row of rows) {
      if (!MANAGED.has(row.key)) continue;
      const raw = row.isSecret ? decryptSecret(row.value ?? "") : (row.value ?? "");
      settings[row.key] = cast(row.key, raw);
    }
  } catch (e) {
    console.error("[config-store] lecture de app_config impossible :", e);
  }
  return settings;
}

/** La configuration vivante (base + repli env), mémoïsée 60 s. */
export async function getSettings(): Promise<AppSettings> {
  const cache = memo.cache;
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.settings;
  const settings = await load();
  memo.cache = { at: Date.now(), settings };
  return settings;
}

/** Force la relecture au prochain appel. */
export function invalidateSettings(): void {
  memo.cache = null;
}

/** Persiste un dict {CLÉ: valeur-chaîne} en base (chiffre les secrets). */
export async function saveSettings(
  updates: Record<string, string | null | undefined>,
): Promise<void> {
  const ops = Object.entries(updates)
    .filter(([key]) => MANAGED.has(key))
    .map(([key, val]) => {
      const v = val === null || val === undefined ? "" : String(val);
      const secret = SECRET_KEYS.has(key);
      const stored = secret ? encryptSecret(v) : v;
      return prisma.appConfig.upsert({
        where: { key },
        update: { value: stored, isSecret: secret },
        create: { key, value: stored, isSecret: secret },
      });
    });
  if (ops.length) await prisma.$transaction(ops);
  invalidateSettings();
}

/** Migration initiale : si la table est vide, on y copie les valeurs du .env. */
export async function seedFromEnv(): Promise<number> {
  const first = await prisma.appConfig.findFirst({ select: { key: true } });
  if (first) return 0;
  const defaults = envDefaults();
  const rows = [...MANAGED].map((key) => {
    const secret = SECRET_KEYS.has(key);
    const s = serialize(key, defaults[key]);
    return { key, value: secret ? encryptSecret(s) : s, isSecret: secret };
  });
  await prisma.appConfig.createMany({ data: rows });
  invalidateSettings();
  return rows.length;
}
