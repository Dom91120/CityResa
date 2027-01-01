/**
 * Paramètres : les onglets, les clés que chacun enregistre, et la lecture d'un onglet
 * depuis son formulaire (booléens non cochés → "false", secret vide → inchangé).
 */
import { ecrireAcomptes, lireAcomptes, typesAvecAcompte } from "@/lib/acompte";
import { ecrireBareme, lireBareme } from "@/lib/annulation";
import { ORGANISATION_TYPES } from "@/lib/constantes";
import { lireMomentSolde } from "@/lib/facturation";
import { coche } from "@/lib/forms-util";
import { lireModePayfip } from "@/lib/payfip";
import { lireReglePieces } from "@/lib/pieces";
import { normalizeColor } from "@/lib/theming";
import { BOOL_KEYS, FLOAT_KEYS, INT_KEYS, SECRET_KEYS } from "@/server/config-store";
import { FEATURES, type FeatureName } from "@/server/features";

/** `teinte` : la couleur de l'icône de l'onglet, celle du menu pour le même sujet. */
export type Onglet = { cle: string; label: string; icone: string; teinte?: string; cles: string[] };

const MODULES_CLES = (Object.keys(FEATURES) as FeatureName[])
  .map((n) => FEATURES[n][0])
  .filter(
    (k) =>
      k !== "PORTAIL_ENABLED" &&
      k !== "INSCRIPTION_ENABLED" &&
      k !== "DOCUMENTS_ENABLED" &&
      k !== "PAYFIP_ENABLED",
  );

export const ONGLETS: Onglet[] = [
  {
    cle: "collectivite",
    label: "Collectivité",
    icone: "landmark",
    teinte: "sky",
    cles: [
      "COLLECTIVITE_NOM",
      "COLLECTIVITE_ADRESSE",
      "COLLECTIVITE_EMAIL",
      "COLLECTIVITE_TELEPHONE",
      "COLLECTIVITE_SIRET",
      "COLLECTIVITE_SITE_WEB",
      "COLLECTIVITE_SIGNATAIRE",
      "COLLECTIVITE_SIGNATAIRE_QUALITE",
      "SUBVENTIONS_SERVICE_NOM",
      "SUBVENTIONS_SERVICE_EMAIL",
      "SUBVENTIONS_SERVICE_TELEPHONE",
    ],
  },
  {
    cle: "portail",
    label: "Portail",
    icone: "globe",
    teinte: "sky",
    // PORTAIL_ENABLED n'est pas ici : ouvrir ou fermer le portail passe par sa propre route
    // (/parametres/portail), qui crée les comptes ou ferme les sessions des usagers.
    cles: [
      "PORTAIL_TITRE",
      "PORTAIL_ACCROCHE",
      "PORTAIL_CONDITIONS",
      "PORTAIL_AFFICHER_TARIFS",
      "INSCRIPTION_ENABLED",
      "VALIDATION_COMPTE_USAGER",
      "ACCESSIBILITE_ETAT",
      "ACCESSIBILITE_TAUX",
      "ACCESSIBILITE_DATE",
      "ACCESSIBILITE_TEXTE",
      "MENTIONS_LEGALES_TEXTE",
      "DONNEES_PERSONNELLES_TEXTE",
    ],
  },
  {
    cle: "reservations",
    label: "Réservations",
    icone: "clipboard-list",
    teinte: "emerald",
    cles: [
      "DELAI_ANNULATION_JOURS",
      "ACOMPTE_PCT",
      "ACOMPTE_PAR_TYPE",
      "PAIEMENT_AVANCE",
      "SOLDE_MOMENT",
      "SOLDE_JOURS_AVANT",
      "ASSOCIATIONS_PAIENT_SALLE",
      "ASSOCIATIONS_PAIENT_SPORT",
      "ASSOCIATIONS_EXT_PAIENT_SALLE",
      "ASSOCIATIONS_EXT_PAIENT_SPORT",
      "ASSOCIATIONS_CAUTION_SALLE",
      "ASSOCIATIONS_CAUTION_SPORT",
      "ASSOCIATIONS_EXT_CAUTION_SALLE",
      "ASSOCIATIONS_EXT_CAUTION_SPORT",
      "CAMPAGNES_CAUTION",
      "TVA_TAUX",
      "ARCHIVAGE_AUTO_JOURS",
      "PLANNING_ARCHIVES_ANNEES",
      "RELANCE_SIGNATURE_JOURS",
      "SIGNATURE_VALIDITE_HEURES",
      "ALERTE_PIECES_JOURS",
      "PIECES_REGLE",
      "ANNULATION_BAREME",
      "CAUTION_SEUIL_VALIDATION",
      "CAUTION_DELAI_RESTITUTION_JOURS",
      "OPTION_RELANCE_JOURS",
      "VALORISATION_SEUIL_CONVENTION",
      "VALORISATION_SEUIL_CERTIFICATION",
      "RAPPEL_J7",
      "RAPPEL_J1",
      "PLANNING_HEBDO_ENABLED",
      "PLANNING_HEBDO_JOUR",
      "PLANNING_PERSONNEL_ENABLED",
      "AGENTS_NOTIFIES",
    ],
  },
  {
    cle: "convention",
    label: "Convention",
    icone: "file-signature",
    teinte: "violet",
    cles: ["CONVENTION_TEXTE"],
  },
  {
    cle: "messagerie",
    label: "Messagerie",
    icone: "mail",
    teinte: "rose",
    cles: [
      "MAIL_ENABLED",
      "MAIL_SERVER",
      "MAIL_PORT",
      "MAIL_USE_TLS",
      "MAIL_USERNAME",
      "MAIL_PASSWORD",
      "MAIL_DEFAULT_SENDER",
    ],
  },
  {
    cle: "sms",
    label: "SMS",
    icone: "smartphone",
    teinte: "violet",
    cles: ["SMS_ENABLED", "SMS_PROVIDER", "SMS_API_URL", "SMS_API_KEY", "SMS_SENDER"],
  },
  {
    cle: "payfip",
    label: "Paiement en ligne",
    icone: "credit-card",
    teinte: "emerald",
    cles: ["PAYFIP_ENABLED", "PAYFIP_MODE"],
  },
  { cle: "modules", label: "Modules", icone: "puzzle", teinte: "lime", cles: MODULES_CLES },
  {
    cle: "pieces",
    label: "Pièces jointes",
    icone: "paperclip",
    teinte: "amber",
    cles: ["DOCUMENTS_ENABLED", "DOCUMENT_MAX_MB"],
  },
  {
    cle: "apparence",
    label: "Apparence",
    icone: "palette",
    teinte: "rose",
    cles: ["UI_PRIMARY_COLOR"],
  },
  {
    cle: "rgpd",
    label: "Données personnelles",
    icone: "shield-check",
    teinte: "red",
    cles: ["RGPD_INACTIVITE_MOIS", "RGPD_PREAVIS_JOURS", "RGPD_CONSERVATION_ANNEES"],
  },
  {
    cle: "sauvegardes",
    label: "Sauvegardes",
    icone: "database",
    teinte: "slate",
    cles: ["BACKUP_DB_KEEP"],
  },
];

export function onglet(cle: string): Onglet | undefined {
  return ONGLETS.find((o) => o.cle === cle);
}

/** Les mises à jour {CLÉ: chaîne} d'un onglet, depuis son formulaire. */
export function lireOnglet(form: FormData, o: Onglet): Record<string, string> {
  const maj: Record<string, string> = {};
  for (const key of o.cles) {
    if (BOOL_KEYS.has(key)) {
      maj[key] = coche(form, key) ? "true" : "false";
      continue;
    }
    const brut = form.get(key);
    const v = typeof brut === "string" ? brut.trim() : "";
    if (SECRET_KEYS.has(key)) {
      if (v) maj[key] = v;
      continue;
    }
    if (INT_KEYS.has(key)) {
      const n = Number.parseInt(v, 10);
      maj[key] = Number.isFinite(n) && n >= 0 ? String(n) : "0";
      continue;
    }
    if (FLOAT_KEYS.has(key)) {
      const n = Number.parseFloat(v.replace(",", "."));
      maj[key] = Number.isFinite(n) && n >= 0 ? String(n) : "0";
      continue;
    }
    if (key === "UI_PRIMARY_COLOR") {
      maj[key] = normalizeColor(v);
      continue;
    }
    if (key === "SMS_PROVIDER") {
      maj[key] = v === "http" ? "http" : "console";
      continue;
    }
    if (key === "PAYFIP_MODE") {
      maj[key] = lireModePayfip(v);
      continue;
    }
    if (key === "SOLDE_MOMENT") {
      maj[key] = lireMomentSolde(v);
      continue;
    }
    if (key === "PIECES_REGLE") {
      maj[key] = lireReglePieces(v);
      continue;
    }
    if (key === "ACOMPTE_PAR_TYPE") {
      // Un champ par type d'usager ; un champ vide laisse le type au taux général.
      maj[key] = ecrireAcomptes(
        lireAcomptes(
          typesAvecAcompte(Object.keys(ORGANISATION_TYPES))
            .map((t) => [t, form.get(`ACOMPTE_TYPE_${t}`)] as const)
            .filter(([, x]) => typeof x === "string" && x.trim() !== "")
            .map(([t, x]) => `${t}:${String(x).trim()}`)
            .join(";"),
        ),
      );
      continue;
    }
    if (key === "ANNULATION_BAREME") {
      maj[key] = ecrireBareme(lireBareme(v));
      continue;
    }
    maj[key] = v;
  }
  return maj;
}
