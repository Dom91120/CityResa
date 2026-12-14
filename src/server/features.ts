/**
 * Modules débrayables depuis Paramètres. Désactivé, un module disparaît des écrans et
 * ses routes d'écriture répondent 404 ; les données déjà saisies restent en base.
 */
import { notFound } from "next/navigation";
import type { PermissionCategory } from "@/lib/constantes";
import { adressePayfipValide, lireModePayfip, regieRaccordee } from "@/lib/payfip";
import { type AppSettings, getSettings } from "@/server/config-store";

export type FeatureName =
  | "portail"
  | "inscription"
  | "paiements"
  | "signature"
  | "materiel"
  | "subventions"
  | "documents"
  | "campagnes"
  | "personnel"
  | "processus"
  | "payfip";

/** nom court → (clé de configuration, libellé, aide) */
export const FEATURES: Record<FeatureName, [string, string, string]> = {
  portail: [
    "PORTAIL_ENABLED",
    "Portail public",
    "Le catalogue des espaces et le dépôt de demandes en ligne par les usagers.",
  ],
  inscription: [
    "INSCRIPTION_ENABLED",
    "Inscription des usagers",
    "Les usagers créent eux-mêmes leur compte sur le portail (sinon, les agents les créent).",
  ],
  paiements: [
    "PAIEMENTS_ENABLED",
    "Facturation et paiements",
    "Factures d'acompte, de solde et de caution, suivi des règlements.",
  ],
  signature: [
    "SIGNATURE_ENABLED",
    "Signature électronique des conventions",
    "La convention est signée en ligne par un code reçu par SMS ou par courriel.",
  ],
  materiel: [
    "MATERIEL_ENABLED",
    "Matériel",
    "Mobilisation de matériel (tables, chaises, sono…) avec une réservation, stocks suivis.",
  ],
  subventions: [
    "SUBVENTIONS_ENABLED",
    "Demandes de subvention (module ASSO)",
    "Les associations déposent leurs demandes de subvention ; les élus donnent un avis.",
  ],
  documents: [
    "DOCUMENTS_ENABLED",
    "Pièces jointes",
    "Dépôt de pièces (attestation d'assurance, statuts, programme) sur les dossiers.",
  ],
  campagnes: [
    "CAMPAGNES_ENABLED",
    "Campagnes annuelles de créneaux",
    "Les usagers déposent leurs vœux de créneaux hebdomadaires sur une saison ; la Ville arbitre par priorité et attribue en lot.",
  ],
  personnel: [
    "PERSONNEL_ENABLED",
    "Planning du personnel de service",
    "Gardiens, agents d'accueil et vacataires planifiés par vacations sur les sites ; créneaux réservés sans personne de service signalés.",
  ],
  processus: [
    "PROCESSUS_ENABLED",
    "Processus et circuits",
    "Services, aiguillage des demandes et étapes de relecture, d'avis ou de visa décrites par la collectivité.",
  ],
  payfip: [
    "PAYFIP_ENABLED",
    "Paiement en ligne (PayFiP)",
    "Les usagers règlent leurs factures par carte depuis leur espace, sur la page de paiement de la DGFiP ; le règlement s'enregistre tout seul.",
  ],
};

/** Un module qui est un ÉCRAN ENTIER se coupe par sa catégorie de droit. */
export const MODULE_CATEGORIES: Record<string, PermissionCategory> = {
  materiel: "materiel",
  paiements: "paiements",
  subventions: "subventions",
  personnel: "personnel",
  processus: "processus",
};

export type FeatureFlags = Record<FeatureName, boolean>;

export function enabledIn(settings: AppSettings, name: FeatureName): boolean {
  const key = FEATURES[name][0];
  const v = settings[key];
  return v === undefined ? true : Boolean(v);
}

export async function enabled(name: FeatureName): Promise<boolean> {
  return enabledIn(await getSettings(), name);
}

/**
 * L'usager peut-il signer EN LIGNE (convention, avenant) ? Il faut le module de signature et un
 * portail ouvert : portail coupé, la signature reste suivie mais se fait sur papier, et l'agent
 * l'enregistre (« signature manuelle »).
 */
export function signatureEnLigneIn(settings: AppSettings): boolean {
  return enabledIn(settings, "signature") && enabledIn(settings, "portail");
}

/**
 * Le paiement en ligne est-il proposé aux usagers ? Il faut la facturation, un portail ouvert, le
 * module PayFiP et de quoi l'appeler : une adresse de site que PayFiP accepte pour ses retours
 * (sans port), ou le simulateur (jamais en production, sauf PAYFIP_SIMULATEUR=true pour une
 * démonstration). Le numéro client, lui, est celui de la régie du service : `payfipPourService`.
 */
export function payfipDisponibleIn(settings: AppSettings): boolean {
  if (!enabledIn(settings, "payfip") || !enabledIn(settings, "paiements")) return false;
  if (!enabledIn(settings, "portail")) return false;
  if (lireModePayfip(settings.PAYFIP_MODE) === "simulateur")
    return process.env.NODE_ENV !== "production" || process.env.PAYFIP_SIMULATEUR === "true";
  return adressePayfipValide(`${settings.APP_BASE_URL}/api/payfip/notification`);
}

/**
 * Une facture de ce service se règle-t-elle en ligne ? Le paiement en ligne est proposé, et la
 * régie du service est raccordée à PayFiP (`numcli` : le numéro client du service du dossier,
 * lu par `numcliPayfipDe`).
 */
export function payfipPourService(
  settings: AppSettings,
  numcli: string | null | undefined,
): boolean {
  return (
    payfipDisponibleIn(settings) && regieRaccordee(lireModePayfip(settings.PAYFIP_MODE), numcli)
  );
}

/** La catégorie de droit relève-t-elle d'un module actif ? */
export function categoryEnabledIn(settings: AppSettings, category: string): boolean {
  return Object.entries(MODULE_CATEGORIES).every(
    ([name, cat]) => cat !== category || enabledIn(settings, name as FeatureName),
  );
}

/** À poser en tête d'une route d'écriture : un module coupé n'accepte plus rien. */
export async function require(name: FeatureName): Promise<void> {
  if (!(await enabled(name))) notFound();
}

export function allFlagsIn(settings: AppSettings): FeatureFlags {
  return Object.fromEntries(
    (Object.keys(FEATURES) as FeatureName[]).map((n) => [n, enabledIn(settings, n)]),
  ) as FeatureFlags;
}

/** La signature des conventions est-elle suivie ? (le mot du statut « Acceptée » en dépend) */
/** Le module Paiements est-il actif ? (pour l'étape « Acompte » de la frise) */
export async function paiementsSuivis(): Promise<boolean> {
  return enabledIn(await getSettings(), "paiements");
}

/** Les deux modules dont dépend le mot d'un statut (« À signer », « Paiement attendu »). */
export async function suiviStatuts(): Promise<{ signature: boolean; paiements: boolean }> {
  const cfg = await getSettings();
  return { signature: enabledIn(cfg, "signature"), paiements: enabledIn(cfg, "paiements") };
}

export async function signatureSuivie(): Promise<boolean> {
  return enabledIn(await getSettings(), "signature");
}

export async function allFlags(): Promise<FeatureFlags> {
  return allFlagsIn(await getSettings());
}
