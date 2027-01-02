/**
 * Les volets de la page Paramètres : un composant par onglet, qui rend les champs d'après
 * la configuration vivante. Les noms des champs sont les clés de configuration.
 */

import { Blason } from "@/components/blason";
import { BoutonOuvrir } from "@/components/fiche";
import { Champ, Grille, Interrupteur, Select, Zone } from "@/components/formulaire";
import { Icone } from "@/components/icones";
import { ETATS_ACCESSIBILITE } from "@/lib/accessibilite";
import { lireAcomptes, typesAvecAcompte } from "@/lib/acompte";
import { estAdresseLocale } from "@/lib/adresse-site";
import { decrireBareme, lireBareme } from "@/lib/annulation";
import { JOURS_ISO, ORGANISATION_TYPES } from "@/lib/constantes";
import { lireMomentSolde, tauxGeneralAcompte } from "@/lib/facturation";
import { adressePayfipValide, lireModePayfip, MODES_PAYFIP, type ModePayfip } from "@/lib/payfip";
import { lireReglePieces, REGLES_PIECES } from "@/lib/pieces";
import { colorMix, contraste, normalizeColor } from "@/lib/theming";
import type { AppSettings } from "@/server/config-store";
import { enabledIn, FEATURES, type FeatureName, payfipDisponibleIn } from "@/server/features";
import { urlLogo } from "@/server/logo";

export function VoletCollectivite({ cfg }: { cfg: AppSettings }) {
  return (
    <Grille colonnes={2}>
      <Champ
        label="Nom de la collectivité"
        name="COLLECTIVITE_NOM"
        valeur={cfg.COLLECTIVITE_NOM}
        requis
      />
      <Champ
        label="Adresse"
        name="COLLECTIVITE_ADRESSE"
        valeur={cfg.COLLECTIVITE_ADRESSE}
        aide="Le code postal qu'elle contient sert à reconnaître les usagers « de la commune »."
      />
      <Champ
        label="Courriel de contact"
        name="COLLECTIVITE_EMAIL"
        type="email"
        valeur={cfg.COLLECTIVITE_EMAIL}
      />
      <Champ
        label="Téléphone"
        name="COLLECTIVITE_TELEPHONE"
        type="tel"
        valeur={cfg.COLLECTIVITE_TELEPHONE}
      />
      <Champ
        label="SIRET"
        name="COLLECTIVITE_SIRET"
        valeur={cfg.COLLECTIVITE_SIRET}
        attrs={{ inputMode: "numeric" }}
        aide="14 chiffres. Porté par les factures, sous le nom de la collectivité."
      />
      <Champ
        label="Site web"
        name="COLLECTIVITE_SITE_WEB"
        type="url"
        valeur={cfg.COLLECTIVITE_SITE_WEB}
      />
      <Champ
        label="Signataire des conventions"
        name="COLLECTIVITE_SIGNATAIRE"
        valeur={cfg.COLLECTIVITE_SIGNATAIRE}
        placeholder="Prénom Nom"
      />
      <Champ
        label="Qualité du signataire"
        name="COLLECTIVITE_SIGNATAIRE_QUALITE"
        valeur={cfg.COLLECTIVITE_SIGNATAIRE_QUALITE}
        placeholder="Le Maire"
      />
      <Champ
        label="Subventions : service à contacter"
        name="SUBVENTIONS_SERVICE_NOM"
        valeur={cfg.SUBVENTIONS_SERVICE_NOM}
        placeholder="Service de la vie associative"
        aide="Affiché aux associations sur la campagne, le dossier de demande et son PDF."
      />
      <Champ
        label="Subventions : courriel du service"
        name="SUBVENTIONS_SERVICE_EMAIL"
        type="email"
        valeur={cfg.SUBVENTIONS_SERVICE_EMAIL}
        aide="Vide : le courriel de contact de la collectivité."
      />
      <Champ
        label="Subventions : téléphone du service"
        name="SUBVENTIONS_SERVICE_TELEPHONE"
        type="tel"
        valeur={cfg.SUBVENTIONS_SERVICE_TELEPHONE}
        aide="Vide : le téléphone de la collectivité."
      />
      <div style={{ gridColumn: "1 / -1" }}>
        <label className="form-label" htmlFor="f-logo">
          Logo ou blason
        </label>
        <div className="logo-apercu mb-2">
          <Blason logo={urlLogo(cfg)} taille={56} nom={cfg.COLLECTIVITE_NOM} />
          <div className="small text-muted">
            {cfg.COLLECTIVITE_LOGO
              ? "Affiché dans la barre latérale, sur le portail, les pages de connexion et en en-tête des conventions et factures."
              : "Aucun logo : un pictogramme générique est affiché. Déposez une image PNG, JPEG, WebP ou SVG (2 Mo maximum, fond transparent conseillé)."}
          </div>
        </div>
        <input
          type="file"
          name="logo"
          id="f-logo"
          className="form-control"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
        />
        {cfg.COLLECTIVITE_LOGO ? (
          <div className="form-check mt-2">
            <input
              className="form-check-input"
              type="checkbox"
              name="logo_supprimer"
              id="f-logo_supprimer"
            />
            <label className="form-check-label" htmlFor="f-logo_supprimer">
              Retirer le logo actuel
            </label>
          </div>
        ) : null}
      </div>
    </Grille>
  );
}

export function VoletPortail({ cfg }: { cfg: AppSettings }) {
  return (
    <>
      <div className="mb-3 d-flex flex-column gap-2">
        {/* L'ouverture et la fermeture ne s'enregistrent pas avec l'onglet : elles ont leur propre
            fenêtre de confirmation (comptes à créer, sessions à fermer). */}
        <div className={`alert ${cfg.PORTAIL_ENABLED ? "alert-success" : "alert-warning"} mb-1`}>
          <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div>
              <strong>
                {cfg.PORTAIL_ENABLED ? "Le portail est ouvert." : "Le portail est fermé."}
              </strong>{" "}
              {cfg.PORTAIL_ENABLED
                ? "Les usagers consultent le catalogue, déposent leurs demandes et suivent leurs dossiers en ligne."
                : "Aucun usager ne peut se connecter ni consulter le catalogue : les agents saisissent les demandes, les vœux et les dossiers à leur place. Les agents et les administrateurs se connectent normalement."}
            </div>
            <BoutonOuvrir
              cible={cfg.PORTAIL_ENABLED ? "modal-portail-fermer" : "modal-portail-ouvrir"}
              libelle={cfg.PORTAIL_ENABLED ? "Fermer le portail…" : "Ouvrir le portail…"}
              icone={cfg.PORTAIL_ENABLED ? "lock" : "lock-open"}
              classe={cfg.PORTAIL_ENABLED ? "btn-outline-danger" : "btn-primary"}
            />
          </div>
        </div>
        <Interrupteur
          label="Inscription libre des usagers"
          name="INSCRIPTION_ENABLED"
          coche={cfg.INSCRIPTION_ENABLED}
          aide="Désactivée, seuls les agents créent les comptes usagers."
        />
        <Interrupteur
          label="Validation des nouvelles organisations par un agent"
          name="VALIDATION_COMPTE_USAGER"
          coche={cfg.VALIDATION_COMPTE_USAGER}
          aide="Tant qu'elle n'est pas validée, une organisation n'a pas accès aux tarifs de son profil."
        />
        <Interrupteur
          label="Afficher les tarifs sur le portail"
          name="PORTAIL_AFFICHER_TARIFS"
          coche={cfg.PORTAIL_AFFICHER_TARIFS}
        />
      </div>
      <Grille colonnes={2}>
        <Champ
          label="Titre de la page d'accueil"
          name="PORTAIL_TITRE"
          valeur={cfg.PORTAIL_TITRE}
          pleine
        />
        <Zone label="Accroche" name="PORTAIL_ACCROCHE" valeur={cfg.PORTAIL_ACCROCHE} rows={2} />
        <Zone
          label="Conditions d'utilisation"
          name="PORTAIL_CONDITIONS"
          valeur={cfg.PORTAIL_CONDITIONS}
          rows={6}
          aide="Texte affiché à l'inscription et sur le formulaire de demande. Un usager dont le compte a été créé par la collectivité l'accepte à sa première connexion."
        />
        {/* Rappel permanent : il reste affiché tant que le texte est vide. */}
        {!cfg.PORTAIL_CONDITIONS.trim() ? (
          <div className="alert alert-warning mb-0" style={{ gridColumn: "1 / -1" }}>
            <Icone nom="triangle-alert" taille={15} />{" "}
            <strong>Aucune condition d'utilisation n'est saisie.</strong> Les usagers n'ont rien à
            lire ni à accepter
            {cfg.PORTAIL_ENABLED
              ? ", alors que le portail est ouvert."
              : " : saisissez-les avant d'ouvrir le portail."}{" "}
            Ce rappel et celui du tableau de bord restent affichés tant que ce champ est vide.
          </div>
        ) : null}
      </Grille>
      <p className="form-section-aide mt-3">
        Pages réglementaires du portail (liens en pied de page) : déclaration d'accessibilité,
        mentions légales, données personnelles. Les durées de conservation de la page « Données
        personnelles » viennent de l'onglet du même nom.
      </p>
      <Grille colonnes={3}>
        <Select
          label="État de conformité RGAA"
          name="ACCESSIBILITE_ETAT"
          valeur={cfg.ACCESSIBILITE_ETAT}
          options={Object.entries(ETATS_ACCESSIBILITE)}
        />
        <Champ
          label="Taux de conformité (%)"
          name="ACCESSIBILITE_TAUX"
          type="number"
          min={-1}
          max={100}
          valeur={cfg.ACCESSIBILITE_TAUX < 0 ? "" : cfg.ACCESSIBILITE_TAUX}
          aide="Vide ou -1 : non renseigné."
        />
        <Champ
          label="Date de l'audit"
          name="ACCESSIBILITE_DATE"
          valeur={cfg.ACCESSIBILITE_DATE}
          placeholder="12 mars 2026"
        />
        <Zone
          label="Déclaration : non-conformités, dérogations, plan d'amélioration"
          name="ACCESSIBILITE_TEXTE"
          valeur={cfg.ACCESSIBILITE_TEXTE}
          rows={5}
          aide="Complète les mentions obligatoires générées (état, voies de recours). Audit automatisé : pnpm tsx scripts/audit-accessibilite.ts."
        />
        <Zone
          label="Mentions légales"
          name="MENTIONS_LEGALES_TEXTE"
          valeur={cfg.MENTIONS_LEGALES_TEXTE}
          rows={5}
          aide="Éditeur, directeur de publication, hébergeur. Vide : éditeur et contact repris de l'onglet Collectivité."
        />
        <Zone
          label="Données personnelles : compléments"
          name="DONNEES_PERSONNELLES_TEXTE"
          valeur={cfg.DONNEES_PERSONNELLES_TEXTE}
          rows={5}
          aide="Délégué à la protection des données, base légale, destinataires… ajoutés sous les mentions générées."
        />
      </Grille>
    </>
  );
}

export function VoletReservations({ cfg }: { cfg: AppSettings }) {
  const acomptes = lireAcomptes(cfg.ACOMPTE_PAR_TYPE);
  return (
    <>
      <Grille colonnes={3}>
        <Champ
          label="Délai d'annulation par l'usager (jours)"
          name="DELAI_ANNULATION_JOURS"
          type="number"
          min={0}
          valeur={cfg.DELAI_ANNULATION_JOURS}
          aide="Au-delà, l'usager ne peut plus annuler seul."
        />
        <Champ
          label="Acompte (% du montant)"
          name="ACOMPTE_PCT"
          type="number"
          min={0}
          max={100}
          step="0.5"
          valeur={cfg.ACOMPTE_PCT}
          aide="Taux général, sans effet quand les usagers paient d'avance. À 0, aucun acompte : la convention signée confirme le dossier."
        />
        <Champ
          label="Taux de TVA (%)"
          name="TVA_TAUX"
          type="number"
          min={0}
          max={100}
          step="0.1"
          valeur={cfg.TVA_TAUX}
          aide="0 pour une mise à disposition hors champ de la TVA."
        />
        <Champ
          label="Archivage automatique (jours)"
          name="ARCHIVAGE_AUTO_JOURS"
          type="number"
          min={1}
          valeur={cfg.ARCHIVAGE_AUTO_JOURS}
          aide="Après ce délai, un dossier terminé, refusé ou annulé est archivé."
        />
        <Champ
          label="Dossiers archivés au planning (années)"
          name="PLANNING_ARCHIVES_ANNEES"
          type="number"
          min={0}
          valeur={cfg.PLANNING_ARCHIVES_ANNEES}
          aide="Les créneaux d'un dossier terminé puis archivé restent visibles au planning pendant ce nombre d'années. 0 : ils en disparaissent dès l'archivage."
        />
        <Champ
          label="Relance de signature après (jours)"
          name="RELANCE_SIGNATURE_JOURS"
          type="number"
          min={1}
          valeur={cfg.RELANCE_SIGNATURE_JOURS}
        />
        <Champ
          label="Validité d'un code de signature (heures)"
          name="SIGNATURE_VALIDITE_HEURES"
          type="number"
          min={1}
          valeur={cfg.SIGNATURE_VALIDITE_HEURES}
        />
        <Champ
          label="Alerte d'expiration des pièces (jours avant)"
          name="ALERTE_PIECES_JOURS"
          type="number"
          min={0}
          valeur={cfg.ALERTE_PIECES_JOURS}
          aide="Une pièce datée (assurance…) qui expire dans ce délai apparaît dans les alertes et l'usager est prévenu par courriel."
        />
        <Select
          label="Pièces attendues manquantes ou expirées"
          name="PIECES_REGLE"
          valeur={lireReglePieces(cfg.PIECES_REGLE)}
          options={REGLES_PIECES.map((o) => [o.value, o.label])}
          aide="Statuts et assurance pour une association, assurance pour une entreprise ou un particulier. Un dossier déjà accepté n'est jamais remis en cause."
          pleine
        />
        <Select
          label="Envoi de la facture de solde"
          name="SOLDE_MOMENT"
          valeur={lireMomentSolde(cfg.SOLDE_MOMENT)}
          options={[
            ["avant", "Quelques jours avant l'événement"],
            ["terminee", "Quand le dossier passe « Terminée »"],
          ]}
          aide="Le solde est créé à ce moment-là, pour le montant du dossier moins ce qui est déjà facturé. Sans objet pour un usager qui paie d'avance."
        />
        <Champ
          label="Solde : jours avant l'événement"
          name="SOLDE_JOURS_AVANT"
          type="number"
          min={0}
          valeur={cfg.SOLDE_JOURS_AVANT}
          aide="Utilisé quand le solde part avant l'événement."
        />
        <fieldset className="grille-pleine" style={{ gridColumn: "1 / -1" }}>
          <legend className="form-label">Acompte par type d'usager (% du montant)</legend>
          <Grille colonnes={3}>
            {typesAvecAcompte(Object.keys(ORGANISATION_TYPES)).map((type) => (
              <Champ
                key={type}
                label={ORGANISATION_TYPES[type]}
                name={`ACOMPTE_TYPE_${type}`}
                type="number"
                min={0}
                max={100}
                step="0.5"
                valeur={acomptes[type] ?? ""}
                placeholder={`Taux général (${tauxGeneralAcompte(cfg.PAIEMENT_AVANCE, cfg.ACOMPTE_PCT)} %)`}
              />
            ))}
          </Grille>
          <div className="form-text">
            Un champ vide laisse le type au taux général ; 0 dispense ce type d'acompte, 100 le fait
            payer d'avance. Un dossier sans organisation est celui d'un particulier ; un service de
            la collectivité ne paie rien et n'a donc pas de taux. Le taux s'applique aux devis à
            venir : les dossiers déjà chiffrés gardent leur acompte.
          </div>
        </fieldset>
        <Champ
          label="Barème de frais d'annulation"
          name="ANNULATION_BAREME"
          valeur={cfg.ANNULATION_BAREME}
          placeholder="30:20;7:50;2:100"
          pleine
          aide={`Tranches « à moins de N jours du début : % du montant TTC », séparées par des points-virgules ; au-delà de la plus large, aucun frais. Actuellement : ${decrireBareme(lireBareme(cfg.ANNULATION_BAREME))} Facturés à l'annulation d'un dossier accepté, signé ou confirmé ; un agent peut annuler sans frais.`}
        />
        <Champ
          label="Retenue sur caution : seuil de double validation (€)"
          name="CAUTION_SEUIL_VALIDATION"
          type="number"
          min={0}
          step="0.01"
          valeur={cfg.CAUTION_SEUIL_VALIDATION}
          aide="Au-delà, la retenue décidée par un agent attend la validation d'un administrateur."
        />
        <Champ
          label="Restitution de la caution : délai d'alerte (jours)"
          name="CAUTION_DELAI_RESTITUTION_JOURS"
          type="number"
          min={0}
          valeur={cfg.CAUTION_DELAI_RESTITUTION_JOURS}
          aide="Passé ce délai après la fin de l'événement, une caution encaissée ni restituée ni retenue apparaît dans les alertes."
        />
        <Champ
          label="Option : relance avant l'échéance (jours)"
          name="OPTION_RELANCE_JOURS"
          type="number"
          min={0}
          valeur={cfg.OPTION_RELANCE_JOURS}
          aide="Un dossier posé en option est relancé ce nombre de jours avant sa date limite, puis libéré d'office une fois l'échéance passée (les inscrits en liste d'attente sont prévenus)."
        />
        <Champ
          label="Valorisation : seuil de convention obligatoire (€)"
          name="VALORISATION_SEUIL_CONVENTION"
          type="number"
          min={0}
          step="0.01"
          valeur={cfg.VALORISATION_SEUIL_CONVENTION}
          aide="Total des aides d'un exercice (avantages en nature + subventions) au-delà duquel une convention avec l'association est obligatoire (23 000 € par défaut)."
        />
        <Champ
          label="Valorisation : seuil de certification des comptes (€)"
          name="VALORISATION_SEUIL_CERTIFICATION"
          type="number"
          min={0}
          step="0.01"
          valeur={cfg.VALORISATION_SEUIL_CERTIFICATION}
          aide="Subventions en numéraire d'un exercice au-delà desquelles l'association doit faire certifier ses comptes (153 000 € par défaut). Les avantages en nature n'y entrent pas ; seules les subventions de la Ville sont connues."
        />
      </Grille>
      <div className="d-flex flex-column gap-2 mt-2 mb-3">
        <Interrupteur
          label="Les usagers paient d'avance"
          name="PAIEMENT_AVANCE"
          coche={cfg.PAIEMENT_AVANCE}
          aide="Activé : à la signature de la convention, l'usager reçoit la facture de la totalité (et la caution) ; son règlement confirme le dossier, et aucun solde ne suit. Désactivé : il reçoit l'acompte et la caution, puis le solde plus tard. Un taux d'acompte saisi pour un type d'usager prime sur ce réglage."
        />
        <fieldset className="mb-1">
          <legend className="form-label">Associations, par secteur</legend>
          <table className="table table-sm align-middle mb-1" style={{ maxWidth: 620 }}>
            <thead>
              <tr>
                <th scope="col" rowSpan={2}>
                  Secteur
                </th>
                <th scope="colgroup" colSpan={2}>
                  Associations de la commune
                </th>
                <th scope="colgroup" colSpan={2}>
                  Associations extérieures
                </th>
              </tr>
              <tr>
                <th scope="col">Paient la redevance</th>
                <th scope="col">Versent la caution</th>
                <th scope="col">Paient la redevance</th>
                <th scope="col">Versent la caution</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  [
                    "Salles",
                    "SALLE",
                    cfg.ASSOCIATIONS_PAIENT_SALLE,
                    cfg.ASSOCIATIONS_CAUTION_SALLE,
                    cfg.ASSOCIATIONS_EXT_PAIENT_SALLE,
                    cfg.ASSOCIATIONS_EXT_CAUTION_SALLE,
                  ],
                  [
                    "Sports",
                    "SPORT",
                    cfg.ASSOCIATIONS_PAIENT_SPORT,
                    cfg.ASSOCIATIONS_CAUTION_SPORT,
                    cfg.ASSOCIATIONS_EXT_PAIENT_SPORT,
                    cfg.ASSOCIATIONS_EXT_CAUTION_SPORT,
                  ],
                ] as const
              ).map(([secteur, cle, paient, caution, paientExt, cautionExt]) => (
                <tr key={cle}>
                  <th scope="row" className="fw-normal">
                    {secteur}
                  </th>
                  <td>
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        name={`ASSOCIATIONS_PAIENT_${cle}`}
                        defaultChecked={paient}
                        aria-label={`Les associations de la commune paient la redevance sur le secteur ${secteur}`}
                      />
                    </div>
                  </td>
                  <td>
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        name={`ASSOCIATIONS_CAUTION_${cle}`}
                        defaultChecked={caution}
                        aria-label={`Les associations de la commune versent la caution sur le secteur ${secteur}`}
                      />
                    </div>
                  </td>
                  <td>
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        name={`ASSOCIATIONS_EXT_PAIENT_${cle}`}
                        defaultChecked={paientExt}
                        aria-label={`Les associations extérieures paient la redevance sur le secteur ${secteur}`}
                      />
                    </div>
                  </td>
                  <td>
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        name={`ASSOCIATIONS_EXT_CAUTION_${cle}`}
                        defaultChecked={cautionExt}
                        aria-label={`Les associations extérieures versent la caution sur le secteur ${secteur}`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="form-text">
            Redevance désactivée : toute réservation d'une association sur le secteur est gratuite
            d'office (ni redevance, ni acompte), quelle que soit la grille tarifaire. Caution
            désactivée : la caution des espaces du secteur ne lui est pas demandée. Est dite
            extérieure l'association dont la fiche porte le profil tarifaire « Association
            extérieure » ; toute autre suit les réglages de la commune. Ces réglages sont
            indépendants et valent pour les devis à venir.
          </div>
        </fieldset>
        <Interrupteur
          label="Caution sur les créneaux de campagne"
          name="CAMPAGNES_CAUTION"
          coche={cfg.CAMPAGNES_CAUTION}
          aide="Désactivé : un créneau de saison attribué par une campagne ne porte pas la caution de l'espace. Activé : il la porte, sauf pour les demandeurs que le tableau ci-dessus en dispense."
        />
        <Interrupteur
          label="Rappel aux usagers 7 jours avant"
          name="RAPPEL_J7"
          coche={cfg.RAPPEL_J7}
        />
        <Interrupteur label="Rappel aux usagers la veille" name="RAPPEL_J1" coche={cfg.RAPPEL_J1} />
        <Interrupteur
          label="Planning hebdomadaire par courriel aux gestionnaires"
          name="PLANNING_HEBDO_ENABLED"
          coche={cfg.PLANNING_HEBDO_ENABLED}
          aide="Chaque semaine, les gestionnaires et agents notifiés d'un espace reçoivent son planning en PDF, avec le résumé des créneaux."
        />
        {cfg.PERSONNEL_ENABLED && (
          <Interrupteur
            label="Planning de service par courriel au personnel"
            name="PLANNING_PERSONNEL_ENABLED"
            coche={cfg.PLANNING_PERSONNEL_ENABLED}
            aide="Le même jour, chaque personne de service ayant une adresse reçoit ses vacations de la semaine, avec le PDF."
          />
        )}
      </div>
      {cfg.PERSONNEL_ENABLED && (
        <p className="small mb-3">
          <a href="/personnel/plannings-types">Plannings types du personnel de service</a> : les
          horaires de travail par type de contrat.
        </p>
      )}
      <Grille colonnes={2}>
        <Select
          label="Jour d'envoi du planning hebdomadaire"
          name="PLANNING_HEBDO_JOUR"
          valeur={String(cfg.PLANNING_HEBDO_JOUR)}
          options={JOURS_ISO.map((j) => [String(j.iso), j.long])}
          aide="Du lundi au jeudi, la semaine en cours est envoyée ; du vendredi au dimanche, la semaine suivante."
        />
        <Champ
          label="Adresses supplémentaires à notifier"
          name="AGENTS_NOTIFIES"
          valeur={cfg.AGENTS_NOTIFIES}
          pleine
          placeholder="salles@ville.fr, sports@ville.fr"
          aide="Séparées par des virgules : reçoivent les nouvelles demandes en plus des gestionnaires des espaces."
        />
      </Grille>
    </>
  );
}

export function VoletConvention({ cfg }: { cfg: AppSettings }) {
  return (
    <>
      <p className="form-section-aide">
        Le corps de la convention de mise à disposition, imprimé entre l'identification des parties
        et le récapitulatif des créneaux et des montants. Un paragraphe par ligne vide.
      </p>
      <Grille colonnes={2}>
        <Zone
          label="Texte de la convention"
          name="CONVENTION_TEXTE"
          valeur={cfg.CONVENTION_TEXTE}
          rows={14}
        />
      </Grille>
      <button type="submit" name="retablir" value="1" className="btn btn-outline-secondary btn-sm">
        <Icone nom="rotate-ccw" taille={14} /> Rétablir le texte par défaut
      </button>
    </>
  );
}

export function VoletMessagerie({ cfg, emailTest }: { cfg: AppSettings; emailTest: string }) {
  const simule = !cfg.MAIL_ENABLED || !cfg.MAIL_SERVER || cfg.MAIL_SERVER === "localhost";
  return (
    <>
      {simule ? (
        <div className="astuce mb-3">
          <Icone nom="info" taille={16} />
          <span>
            Les courriels sont actuellement <strong>simulés</strong> (journalisés, pas envoyés) :
            activez l'envoi et renseignez un serveur SMTP.
          </span>
        </div>
      ) : null}
      {/* L'adresse que portent les liens des courriels : en lecture seule, elle se définit à
          l'installation (src/lib/adresse-site.ts). */}
      <div className="mb-3">
        <div className="form-label mb-1">Adresse du site dans les liens des courriels</div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <code>{cfg.APP_BASE_URL}</code>
          <span className="text-muted small">
            Définie à l'installation (<code>APP_URL</code> du fichier <code>.env</code>), non
            modifiable ici.
          </span>
        </div>
        {estAdresseLocale(cfg.APP_BASE_URL) ? (
          <div
            className={`alert ${process.env.NODE_ENV === "production" ? "alert-danger" : "alert-warning"} mt-2 mb-0`}
          >
            <Icone nom="triangle-alert" taille={15} />{" "}
            <strong>Cette adresse désigne ce poste.</strong> Les liens envoyés aux usagers (suivi
            d'une demande, invitation, mot de passe, agenda) ne s'ouvrent que depuis lui.{" "}
            {process.env.NODE_ENV === "production"
              ? "Faites renseigner l'adresse publique du site dans le fichier .env, puis redémarrer l'application."
              : "C'est normal en développement ; à remplacer par l'adresse publique à la mise en service."}
          </div>
        ) : null}
      </div>
      <div className="mb-3 d-flex flex-column gap-2">
        <Interrupteur
          label="Envoi des courriels activé"
          name="MAIL_ENABLED"
          coche={cfg.MAIL_ENABLED}
        />
        <Interrupteur
          label="Connexion chiffrée (STARTTLS)"
          name="MAIL_USE_TLS"
          coche={cfg.MAIL_USE_TLS}
          aide="Le port 465 utilise toujours TLS implicite."
        />
      </div>
      <Grille colonnes={3}>
        <Champ
          label="Serveur SMTP"
          name="MAIL_SERVER"
          valeur={cfg.MAIL_SERVER}
          placeholder="smtp.ville.fr"
        />
        <Champ
          label="Port"
          name="MAIL_PORT"
          type="number"
          min={1}
          max={65535}
          valeur={cfg.MAIL_PORT}
        />
        <Champ
          label="Expéditeur"
          name="MAIL_DEFAULT_SENDER"
          valeur={cfg.MAIL_DEFAULT_SENDER}
          placeholder="reservations@ville.fr"
        />
        <Champ
          label="Identifiant"
          name="MAIL_USERNAME"
          valeur={cfg.MAIL_USERNAME}
          autoComplete="off"
        />
        <Champ
          label="Mot de passe"
          name="MAIL_PASSWORD"
          type="password"
          valeur=""
          autoComplete="new-password"
          placeholder={cfg.MAIL_PASSWORD ? "•••••••• (inchangé si vide)" : ""}
          aide="Laissez vide pour conserver le mot de passe enregistré."
        />
      </Grille>
      <div className="d-flex align-items-end gap-2 flex-wrap mt-2">
        <div style={{ minWidth: 260 }}>
          <label className="form-label" htmlFor="f-test_email">
            Envoyer un courriel de test à
          </label>
          <input
            type="email"
            name="test_email"
            id="f-test_email"
            className="form-control"
            defaultValue={emailTest}
          />
        </div>
        <button type="submit" name="tester" value="1" className="btn btn-outline-primary">
          <Icone nom="send" taille={14} /> Enregistrer et envoyer un test
        </button>
      </div>
    </>
  );
}

export function VoletSms({ cfg }: { cfg: AppSettings }) {
  return (
    <>
      <div className="mb-3">
        <Interrupteur
          label="Envoi de SMS activé"
          name="SMS_ENABLED"
          coche={cfg.SMS_ENABLED}
          aide="Codes de signature par SMS. Désactivé, le code part par courriel."
        />
      </div>
      <Grille colonnes={2}>
        <Select
          label="Fournisseur"
          name="SMS_PROVIDER"
          options={[
            ["console", "Console (simulation, affiché dans les journaux)"],
            ["http", "Passerelle HTTP (API)"],
          ]}
          valeur={cfg.SMS_PROVIDER}
        />
        <Champ
          label="Expéditeur affiché"
          name="SMS_SENDER"
          valeur={cfg.SMS_SENDER}
          attrs={{ maxLength: 11 }}
          aide="11 caractères maximum."
        />
        <Champ
          label="URL de l'API"
          name="SMS_API_URL"
          type="url"
          valeur={cfg.SMS_API_URL}
          placeholder="https://api.fournisseur.fr/sms"
        />
        <Champ
          label="Clé d'API"
          name="SMS_API_KEY"
          type="password"
          valeur=""
          autoComplete="new-password"
          placeholder={cfg.SMS_API_KEY ? "•••••••• (inchangée si vide)" : ""}
          aide="Laissez vide pour conserver la clé enregistrée."
        />
      </Grille>
    </>
  );
}

export function VoletPayfip({
  cfg,
  regies,
}: {
  cfg: AppSettings;
  /** Les services actifs et le numéro client PayFiP de leur régie. */
  regies: { name: string; numcli: string | null }[];
}) {
  const raccordees = regies.filter((s) => s.numcli);
  const mode = lireModePayfip(cfg.PAYFIP_MODE);
  const base = cfg.APP_BASE_URL;
  // Pourquoi le bouton « Payer en ligne » n'apparaît pas, le cas échéant.
  const frein = !cfg.PAYFIP_ENABLED
    ? null
    : !enabledIn(cfg, "paiements")
      ? "le module « Facturation et paiements » est désactivé"
      : !enabledIn(cfg, "portail")
        ? "le portail est fermé"
        : mode !== "simulateur" && !raccordees.length
          ? "aucun service n'a de numéro client PayFiP (ADMINISTRATION › Circuits et services, onglet Services)"
          : mode !== "simulateur" && !adressePayfipValide(`${base}/api/payfip/notification`)
            ? `l'adresse du site (${base}) n'est pas de celles que PayFiP accepte : en http(s), sans indication de port`
            : !payfipDisponibleIn(cfg)
              ? "le simulateur n'est pas autorisé en production"
              : null;
  return (
    <>
      <p className="form-section-aide">
        PayFiP est le service de paiement en ligne de la DGFiP, ici en mode « web service » : sur
        son dossier, l'usager clique « Payer en ligne », règle par carte sur le site de la DGFiP,
        puis revient ; le règlement s'enregistre sur la facture après vérification auprès de PayFiP.
        Les cautions restent réglées en régie.
      </p>
      <div className="mb-3">
        <Interrupteur
          label={FEATURES.payfip[1]}
          name="PAYFIP_ENABLED"
          coche={cfg.PAYFIP_ENABLED}
          aide={FEATURES.payfip[2]}
        />
      </div>
      {frein ? (
        <div className="alert alert-warning small">
          Le paiement en ligne est activé mais n'est pas proposé aux usagers : {frein}.
        </div>
      ) : null}
      {cfg.PAYFIP_ENABLED && !frein && mode !== "production" ? (
        <div className="alert alert-warning small">
          {mode === "simulateur"
            ? "Mode simulateur : un écran de CityRésa remplace la page PayFiP. Les factures passent « Payée » sans qu'aucune somme soit encaissée."
            : "Mode de test ou d'activation : les factures passent « Payée » sur la foi de paiements qui ne sont pas des encaissements ordinaires. PayFiP n'y accepte que des montants sans centimes, différents d'un essai à l'autre. Passez en production avant d'ouvrir le service aux usagers."}
        </div>
      ) : null}
      <Grille colonnes={2}>
        <Select
          label="Mode"
          name="PAYFIP_MODE"
          valeur={mode}
          options={(Object.keys(MODES_PAYFIP) as ModePayfip[]).map((m) => [m, MODES_PAYFIP[m][0]])}
          aide={MODES_PAYFIP[mode][1]}
        />
      </Grille>
      <div className="form-text mt-3">
        <strong>Régies.</strong> Chaque paiement en ligne est adressé à la régie du service du
        dossier, par son numéro client PayFiP : il se saisit sur la fiche du service (
        <a href="/circuits-et-services?onglet=services">Circuits et services, onglet Services</a>).
        Une facture dont le dossier n'a pas de service, ou dont le service n'a pas de numéro client,
        ne se règle pas en ligne. Sans objet pour le simulateur.
        {regies.length ? (
          <ul className="mb-0 mt-1">
            {regies.map((s) => (
              <li key={s.name}>
                {s.name} : {s.numcli ? `n° client ${s.numcli}` : "pas de régie raccordée"}
              </li>
            ))}
          </ul>
        ) : (
          " Aucun service n'est déclaré."
        )}
      </div>
      {mode !== "simulateur" && raccordees.length ? (
        <div className="mt-3">
          <button type="submit" name="tester" value="1" className="btn btn-outline-primary">
            <Icone nom="send" taille={14} /> Enregistrer et tester la connexion
          </button>
          <div className="form-text">
            Demande à PayFiP s'il reconnaît le numéro client de chaque régie. Aucun paiement n'est
            créé.
          </div>
        </div>
      ) : null}
      <div className="form-text mt-3">
        Adresses à déclarer à la DGFiP et à laisser joignables depuis Internet (HTTPS) :
        notification <code>{base}/api/payfip/notification</code>, retour de l'usager{" "}
        <code>{base}/api/payfip/retour</code>. Web service appelé : <code>{cfg.PAYFIP_URL}</code>{" "}
        (variable d'environnement PAYFIP_URL). Une tâche planifiée relit les paiements restés sans
        réponse, chacun au plus toutes les trente minutes.
      </div>
    </>
  );
}

export function VoletModules({ cfg, cles }: { cfg: AppSettings; cles: string[] }) {
  const noms = (Object.keys(FEATURES) as FeatureName[]).filter((n) =>
    cles.includes(FEATURES[n][0]),
  );
  return (
    <>
      <p className="form-section-aide">
        Un module désactivé disparaît des écrans et refuse toute écriture ; les données déjà saisies
        restent en base. Le portail, l'inscription, le paiement en ligne et les pièces jointes se
        règlent dans leurs propres onglets.
      </p>
      <div className="d-flex flex-column gap-3">
        {noms.map((n) => {
          const [key, label, aide] = FEATURES[n];
          return (
            <Interrupteur
              key={key}
              label={label}
              name={key}
              coche={Boolean(cfg[key] ?? true)}
              aide={aide}
            />
          );
        })}
      </div>
    </>
  );
}

export function VoletPieces({ cfg }: { cfg: AppSettings }) {
  return (
    <>
      <div className="mb-3">
        <Interrupteur
          label={FEATURES.documents[1]}
          name="DOCUMENTS_ENABLED"
          coche={cfg.DOCUMENTS_ENABLED}
          aide={FEATURES.documents[2]}
        />
      </div>
      <Grille colonnes={3}>
        <Champ
          label="Taille maximale d'une pièce (Mo)"
          name="DOCUMENT_MAX_MB"
          type="number"
          min={1}
          max={200}
          valeur={cfg.DOCUMENT_MAX_MB}
        />
      </Grille>
    </>
  );
}

export function VoletApparence({ cfg }: { cfg: AppSettings }) {
  const couleur = normalizeColor(cfg.UI_PRIMARY_COLOR) || "#006e46";
  const style = {
    "--apercu": couleur,
    "--apercu-dark": colorMix(couleur, -0.18),
    "--apercu-soft": colorMix(couleur, 0.85),
    "--apercu-texte": contraste(couleur),
  } as React.CSSProperties;
  return (
    <>
      <p className="form-section-aide">
        La couleur d'accent de l'interface, du portail et des courriels. Vide ou réinitialisée : le
        thème Vert.
      </p>
      <div className="d-flex align-items-end gap-3 flex-wrap mb-3">
        <div>
          <label className="form-label" htmlFor="f-UI_PRIMARY_COLOR">
            Couleur principale
          </label>
          <input
            type="color"
            name="UI_PRIMARY_COLOR"
            id="f-UI_PRIMARY_COLOR"
            className="form-control form-control-color"
            defaultValue={couleur}
            data-apercu-couleur="#apercu-couleur"
            style={{ width: 80, height: 42 }}
          />
        </div>
        <code className="pb-2" data-apercu-code>
          {cfg.UI_PRIMARY_COLOR ? couleur : "par défaut"}
        </code>
        <button type="submit" name="reinitialiser" value="1" className="btn btn-outline-secondary">
          <Icone nom="rotate-ccw" taille={14} /> Réinitialiser
        </button>
      </div>
      <div id="apercu-couleur" className="d-flex align-items-center gap-2 flex-wrap" style={style}>
        <span
          className="chip"
          style={{ background: "var(--apercu-soft)", color: "var(--apercu-dark)" }}
        >
          Pastille
        </span>
        <span
          className="chip"
          style={{ background: "var(--apercu)", color: "var(--apercu-texte)" }}
        >
          Pastille pleine
        </span>
        <span
          className="btn btn-sm"
          style={{
            background: "var(--apercu)",
            color: "var(--apercu-texte)",
            borderColor: "var(--apercu)",
          }}
        >
          Bouton principal
        </span>
        <span
          className="btn btn-sm"
          style={{ color: "var(--apercu)", borderColor: "var(--apercu)" }}
        >
          Bouton secondaire
        </span>
        <span
          className="avatar avatar-sm"
          style={{ background: "var(--apercu)", color: "var(--apercu-texte)" }}
        >
          CR
        </span>
      </div>
    </>
  );
}

export function VoletRgpd({ cfg }: { cfg: AppSettings }) {
  return (
    <>
      <p className="form-section-aide">
        La tâche planifiée de 3 h 30 prévient par courriel les usagers inactifs, anonymise leur
        compte à l'échéance du préavis (coordonnées effacées, dossiers conservés sans identité) et
        purge les messages, pièces et notes des dossiers dont la conservation est échue. Les usagers
        téléchargent leurs données et demandent la suppression de leur compte depuis « Mon compte ».
      </p>
      <Grille colonnes={3}>
        <Champ
          label="Anonymisation après inactivité (mois)"
          name="RGPD_INACTIVITE_MOIS"
          type="number"
          min={0}
          max={240}
          valeur={cfg.RGPD_INACTIVITE_MOIS}
          aide="Mois sans connexion. 0 : jamais automatiquement."
        />
        <Champ
          label="Préavis avant anonymisation (jours)"
          name="RGPD_PREAVIS_JOURS"
          type="number"
          min={1}
          max={365}
          valeur={cfg.RGPD_PREAVIS_JOURS}
          aide="Une connexion pendant le préavis annule l'anonymisation."
        />
        <Champ
          label="Conservation des dossiers terminés (années)"
          name="RGPD_CONSERVATION_ANNEES"
          type="number"
          min={0}
          max={30}
          valeur={cfg.RGPD_CONSERVATION_ANNEES}
          aide="Au-delà, les données personnelles du dossier sont purgées. 0 : jamais."
        />
      </Grille>
    </>
  );
}

export function VoletSauvegardes({ cfg }: { cfg: AppSettings }) {
  return (
    <>
      <p className="form-section-aide">
        La sauvegarde quotidienne (1 h) écrit un fichier pg_dump dans{" "}
        <code>{cfg.BACKUP_DB_DIR || "backups/"}</code> (BACKUP_DB_DIR dans l'environnement). Gérez
        les fichiers depuis <a href="/sauvegardes">Sauvegardes</a>.
      </p>
      <Grille colonnes={3}>
        <Champ
          label="Sauvegardes conservées"
          name="BACKUP_DB_KEEP"
          type="number"
          min={1}
          max={365}
          valeur={cfg.BACKUP_DB_KEEP}
          aide="Les plus anciennes sont supprimées au-delà."
        />
      </Grille>
    </>
  );
}
