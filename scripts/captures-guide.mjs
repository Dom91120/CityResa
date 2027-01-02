/**
 * Captures d'écran du guide utilisateur (docs/guide/captures/*.webp).
 *
 *   node scripts/captures-guide.mjs [nom…]
 *
 * Prérequis : serveur de développement lancé (pnpm dev) et jeu de démonstration chargé
 * (pnpm db:demo). Les écrans d'administration demandent un compte administrateur :
 * GUIDE_ADMIN / GUIDE_ADMIN_MDP (défaut : ADMIN_EMAIL du .env ; mot de passe à fournir).
 * Sans argument, refait toutes les captures ; sinon seulement celles nommées.
 *
 * Variables facultatives : CITYRESA_URL (défaut http://localhost:3000), CHROME_PATH,
 * GUIDE_SI_TEXTE (ne refait que les écrans où ce texte apparaît), GUIDE_SI_SELECTEUR (ne refait
 * que les écrans où un élément visible répond à ce sélecteur CSS : « .form-section-titre » après
 * une retouche du style des formulaires, par exemple), GUIDE_SANS_ADMIN (laisse de
 * côté les écrans d'administration quand on n'a pas le mot de passe de l'administrateur).
 * Pour ajouter un écran : une ligne dans CAPTURES ci-dessous, puis la référencer dans le guide.
 *
 * Un dossier ou une facture ne se désigne jamais par son identifiant, qui change d'un chargement
 * du jeu de démonstration à l'autre, mais par un repère résolu en base (scripts/reperes-guide.ts) :
 * `{dossier:Titre du dossier}`, `{creneau:Titre du dossier}` (son prochain créneau à venir) et
 * `{facture:F260005}`. Un repère introuvable laisse la capture existante en place.
 */
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";
import puppeteer from "puppeteer";
import sharp from "sharp";

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SORTIE = path.join(racine, "docs", "guide", "captures");
const BASE = process.env.CITYRESA_URL ?? "http://localhost:3000";

const readme = readFileSync(path.join(racine, "README.md"), "utf8");
const MDP_DEMO = /mot de passe commun \*\*`([^`]+)`\*\*/.exec(readme)?.[1];

/** Les comptes utilisés (voir README, « Comptes de démonstration »). */
const COMPTES = {
  admin: [
    process.env.GUIDE_ADMIN ?? process.env.ADMIN_EMAIL ?? "admin@localhost",
    process.env.GUIDE_ADMIN_MDP,
  ],
  gestionnaire: ["sophie.martin@exemple.fr"],
  agent: ["karim.benali@exemple.fr"],
  elu: ["pierre.durand@exemple.fr"],
  particulier: ["martine.dupont@exemple.fr"],
  association: ["sandra.da-silva@exemple.fr"],
  basket: ["redouane.el-bennane@exemple.fr"],
  yoga: ["madeleine.legouez@exemple.fr"],
  entreprise: ["isabelle.roux@exemple.fr"],
  avalider: ["josette.nickels@exemple.fr"],
  service: ["lea.fontaine@exemple.fr"],
  twirling: ["sylvie.savignac@exemple.fr"],
  // Créé le temps de la capture (scripts/compte-provisoire.ts), avec un mot de passe tiré au sort.
  provisoire: ["julie.moreau@exemple.fr", `${randomBytes(9).toString("base64url")}a1`],
};

/**
 * Une capture : `compte` (null = visiteur), `url`, `hauteur` max de la page entière (px CSS),
 * `lien` (texte d'un lien de la page à suivre), `lienVers` (fragment de l'adresse d'un lien à suivre),
 * `provisoire` (le compte, au mot de passe provisoire, est créé avant et retiré après),
 * `scene` (un état posé en base le temps de la capture, puis retiré : `"payfip"` pose deux
 * paiements en ligne par scripts/scene-payfip.ts ; ces captures passent en dernier, pour que la
 * mise en scène ne paraisse sur aucune autre),
 * `montre` (texte que l'écran doit afficher, faute de quoi la capture existante est conservée :
 * le garde-fou contre un écran qui ne correspond plus à sa légende),
 * `clic` (sélecteur cliqué avant la capture), `script` (code exécuté dans la page avant), `selecteur` (un élément seul), `marge` (pixels gardés autour de cet élément), `fenetre`.
 */
const MOIS_SUIVANT = (() => {
  const d = new Date();
  const m = new Date(Date.UTC(d.getFullYear(), d.getMonth() + 1, 1));
  return `${m.getUTCFullYear()}-${String(m.getUTCMonth() + 1).padStart(2, "0")}`;
})();

const CAPTURES = [
  // Circuits et services
  { nom: "processus-circuits", compte: "admin", url: "/circuits-et-services", hauteur: 1100 },
  {
    nom: "processus-services",
    compte: "admin",
    url: "/circuits-et-services?onglet=services",
    hauteur: 1000,
  },
  {
    nom: "processus-delegations",
    compte: "admin",
    url: "/circuits-et-services?onglet=delegations",
    hauteur: 800,
  },
  {
    nom: "processus-circuit",
    compte: "admin",
    url: "/circuits-et-services/circuits/3",
    hauteur: 1300,
  },
  {
    nom: "processus-aiguillage",
    compte: "admin",
    url: "/circuits-et-services/circuits/3/aiguillage",
    hauteur: 1700,
  },
  // Le circuit au parcours réduit du jeu de démonstration (terrain multisport).
  {
    nom: "processus-parcours",
    compte: "admin",
    url: "/circuits-et-services/circuits/8/naissance",
    hauteur: 1100,
  },
  {
    nom: "processus-etape",
    compte: "admin",
    url: "/circuits-et-services/circuits/4/etape?cle=visa-retenue",
    hauteur: 1900,
  },
  {
    nom: "processus-simulation",
    compte: "admin",
    url: "/circuits-et-services/simulation?numero=R260006",
    hauteur: 1400,
  },
  { nom: "etapes-attente", compte: "gestionnaire", url: "/etapes?vue=toutes", hauteur: 900 },
  { nom: "etapes-circuits", compte: "gestionnaire", url: "/etapes?vue=circuits", hauteur: 1500 },
  { nom: "etapes-delais", compte: "gestionnaire", url: "/etapes?vue=delais", hauteur: 1100 },
  {
    nom: "reservation-circuit",
    compte: "gestionnaire",
    url: "/reservations/{dossier:Anniversaire 50 ans}",
    montre: "Circuit",
    hauteur: 1300,
  },

  // Accès
  { nom: "connexion", compte: null, url: "/connexion", hauteur: 900 },
  { nom: "inscription", compte: null, url: "/inscription", hauteur: 1500 },
  {
    nom: "premier-mot-de-passe",
    compte: "provisoire",
    provisoire: true,
    url: "/premier-mot-de-passe",
    hauteur: 900,
  },
  { nom: "mot-de-passe-oublie", compte: null, url: "/mot-de-passe-oublie", hauteur: 900 },

  // Portail public
  { nom: "portail-accueil", compte: null, url: "/portail", hauteur: 1800 },
  {
    nom: "portail-espace",
    compte: null,
    // Le mois suivant : le délai de dépôt grise presque tout le mois en cours.
    url: `/portail/espaces/salle-gabriel-peri?mois=${MOIS_SUIVANT}`,
    hauteur: 3200,
  },
  { nom: "portail-accessibilite", compte: null, url: "/portail/accessibilite", hauteur: 1400 },

  // Espace usager : particulier
  {
    nom: "usager-mes-reservations",
    compte: "particulier",
    url: "/portail/mes-reservations",
    hauteur: 1800,
  },
  {
    nom: "usager-demande",
    compte: "particulier",
    url: "/portail/reserver/salle-gabriel-peri",
    hauteur: 3000,
  },
  {
    nom: "usager-dossier-a-signer",
    compte: "particulier",
    url: "/portail/mes-reservations/{dossier:Fête de départ en retraite}",
    montre: "Signer la convention",
    hauteur: 2600,
  },
  {
    nom: "usager-dossier-confirme",
    compte: "particulier",
    url: "/portail/mes-reservations/{dossier:Repas de quartier des Pierrelais}",
    montre: "Confirmée",
    hauteur: 2600,
  },
  { nom: "usager-messages", compte: "particulier", url: "/portail/mes-messages", hauteur: 1400 },
  { nom: "usager-mon-compte", compte: "particulier", url: "/portail/mon-compte", hauteur: 2400 },

  // Espace usager : association
  {
    nom: "asso-mes-reservations",
    compte: "association",
    url: "/portail/mes-reservations",
    hauteur: 1800,
  },
  {
    nom: "asso-mon-organisation",
    compte: "association",
    url: "/portail/mon-organisation",
    hauteur: 2600,
  },
  {
    nom: "asso-mes-subventions",
    compte: "association",
    url: "/portail/mes-subventions",
    hauteur: 1400,
  },
  {
    nom: "asso-subvention",
    compte: "association",
    url: "/portail/mes-subventions/3",
    hauteur: 2200,
  },
  {
    nom: "asso-dossier-subvention",
    compte: "yoga",
    url: "/portail/mes-subventions/5/dossier/budget",
    hauteur: 2600,
  },
  {
    nom: "asso-subvention-pieces",
    compte: "yoga",
    url: "/portail/mes-subventions/5/dossier/pieces",
    hauteur: 1800,
  },
  {
    nom: "asso-subvention-attestation",
    compte: "yoga",
    url: "/portail/mes-subventions/5/dossier/attestation",
    hauteur: 2600,
  },
  { nom: "asso-mes-voeux", compte: "twirling", url: "/portail/mes-voeux", hauteur: 2200 },
  {
    nom: "asso-dossier-recurrent",
    compte: "association",
    url: "/portail/mes-reservations/{dossier:Éveil à la danse des tout-petits}",
    montre: "Éveil à la danse des tout-petits",
    hauteur: 2600,
  },
  { nom: "asso-a-valider", compte: "avalider", url: "/portail/mon-organisation", hauteur: 1800 },

  // Espace usager : entreprise
  {
    nom: "entreprise-dossier-signe",
    compte: "entreprise",
    url: "/portail/mes-reservations/{dossier:Convention annuelle Médéric Formation}",
    montre: "À régler",
    hauteur: 2600,
  },

  // Back-office : quotidien
  { nom: "tableau-de-bord", compte: "gestionnaire", url: "/", hauteur: 2200 },
  { nom: "recherche", compte: "gestionnaire", url: "/recherche?q=Dupont", hauteur: 1200 },
  { nom: "notifications", compte: "gestionnaire", url: "/notifications", hauteur: 1400 },
  { nom: "profil", compte: "gestionnaire", url: "/profil", hauteur: 2000 },
  { nom: "aide", compte: "gestionnaire", url: "/aide", hauteur: 1800 },

  // Réservations
  { nom: "reservations-liste", compte: "gestionnaire", url: "/reservations", hauteur: 1500 },
  {
    nom: "reservations-a-traiter",
    compte: "gestionnaire",
    url: "/reservations?statut=a_traiter",
    hauteur: 1100,
  },
  {
    nom: "reservation-a-traiter",
    compte: "gestionnaire",
    url: "/reservations/{dossier:Mariage de Claire et Mehdi}",
    montre: "Une décision est attendue",
    hauteur: 3200,
  },
  {
    nom: "reservation-acceptee",
    compte: "gestionnaire",
    url: "/reservations/{dossier:Fête de départ en retraite}",
    montre: "À signer",
    hauteur: 3200,
  },
  {
    nom: "reservation-confirmee",
    compte: "gestionnaire",
    url: "/reservations/{dossier:Repas de quartier des Pierrelais}",
    montre: "Confirmée",
    hauteur: 3600,
  },
  {
    nom: "reservation-recurrente",
    compte: "gestionnaire",
    url: "/reservations/{dossier:Entraînement jeunes et adultes}",
    montre: "Entraînement jeunes et adultes",
    hauteur: 3200,
  },
  {
    nom: "reservation-nouvelle",
    compte: "gestionnaire",
    url: "/reservations/nouvelle?espace=7&date=2026-12-12&organisation=11",
    hauteur: 3400,
  },
  {
    // Une exposition de cinq jours : la récurrence quotidienne et l'occupation continue cochées.
    nom: "reservation-nouvelle-continue",
    compte: "gestionnaire",
    url: "/reservations/nouvelle?espace=5&date=2027-02-16&organisation=42",
    script: `(() => {
      const poser = (s, v) => {
        const e = document.querySelector(s);
        e.value = v;
        e.dispatchEvent(new Event("change", { bubbles: true }));
      };
      poser('[name="heure_debut"]', "14:00");
      poser('[name="heure_fin"]', "18:00");
      poser('[name="title"]', "Exposition des créateurs");
      poser('[name="participants"]', "40");
      document.querySelector("#f-recurrence").click();
      poser('[name="freq"]', "daily");
      poser('[name="until"]', "2027-02-20");
      document.querySelector("#f-continu").click();
      document.querySelector("#f-continu").scrollIntoView({ block: "center" });
    })()`,
    montre: "Occupation continue",
    hauteur: 2300,
  },
  {
    nom: "reservation-occupation-continue",
    compte: "gestionnaire",
    url: "/reservations/{dossier:Démonstration et initiation à l'aïkido}",
    montre: "entre les créneaux aussi",
    hauteur: 1500,
  },
  {
    nom: "reservation-modifier",
    compte: "gestionnaire",
    url: "/reservations/{dossier:Mariage de Claire et Mehdi}/modifier",
    hauteur: 2400,
  },
  {
    nom: "creneau-modifier",
    compte: "gestionnaire",
    url: "/reservations/{dossier:Entraînement jeunes et adultes}/creneaux/{creneau:Entraînement jeunes et adultes}/modifier",
    hauteur: 1600,
  },
  {
    nom: "creneau-requisition",
    compte: "gestionnaire",
    // Le créneau visé : on suit le lien de réquisition de la fiche.
    url: "/reservations/{dossier:Repas de quartier des Pierrelais}",
    lienVers: "/requisition",
    hauteur: 1800,
  },

  // Planning
  { nom: "planning-semaine", compte: "gestionnaire", url: "/planning", hauteur: 1500 },
  {
    nom: "planning-jour",
    compte: "gestionnaire",
    // Le jour de deux demandes à traiter : les dates du jeu de démonstration suivent son chargement.
    url: "/planning?vue=jour&date={jour:Exposition des ateliers}",
    hauteur: 1500,
  },
  {
    nom: "planning-agenda",
    compte: "gestionnaire",
    // Un seul espace : la semaine devient son agenda (Salle de la Folie Desmares, espace 7).
    url: "/planning?espace=7",
    hauteur: 1500,
  },
  { nom: "planning-mois", compte: "gestionnaire", url: "/planning?vue=mois", hauteur: 1500 },
  { nom: "planning-liste", compte: "gestionnaire", url: "/planning?vue=liste", hauteur: 1500 },
  {
    nom: "planning-semaine-type",
    compte: "gestionnaire",
    url: "/planning/semaine-type",
    hauteur: 1600,
  },
  {
    // La semaine d'un blocage long : sa bande continue.
    nom: "planning-blocage-long",
    // Karim : l'agent des équipements sportifs, dont le Terrain multisport.
    compte: "agent",
    url: "/planning?date={blocage:Réfection du sol}",
    hauteur: 900,
  },
  {
    nom: "blocage",
    compte: "gestionnaire",
    url: "/planning/blocage/{ficheBlocage:Maintenance de la régie lumière}",
    montre: "Posé par",
    hauteur: 900,
  },

  // Campagnes
  // Paiement en ligne (PayFiP activé, mode simulateur, une tentative jouée)
  {
    nom: "usager-payer-en-ligne",
    compte: "particulier",
    url: "/portail/mes-reservations/{dossier:Repas de quartier des Pierrelais}",
    montre: "Payer en ligne",
    selecteur: "#factures",
  },
  { nom: "paiements-en-ligne", compte: "gestionnaire", url: "/paiements/en-ligne", hauteur: 900 },
  // L'alerte et le verrou : sur deux paiements de mise en scène (scripts/scene-payfip.ts).
  {
    nom: "paiements-en-ligne-alerte",
    compte: "gestionnaire",
    url: "/paiements/en-ligne?statut=surveiller",
    montre: "Aucune réponse de PayFiP",
    hauteur: 900,
    scene: "payfip",
  },
  {
    nom: "paiements-alerte",
    compte: "gestionnaire",
    url: "/paiements",
    montre: "sans réponse",
    selecteur: ".page-header",
    marge: 24,
    scene: "payfip",
  },
  {
    nom: "usager-paiement-en-cours",
    compte: "particulier",
    url: "/portail/mes-reservations/{dossier:Repas de quartier des Pierrelais}",
    montre: "en cours de validation",
    selecteur: "#factures",
    scene: "payfip",
  },
  { nom: "campagnes", compte: "gestionnaire", url: "/campagnes", hauteur: 1100 },
  { nom: "campagne", compte: "gestionnaire", url: "/campagnes/1", hauteur: 2600 },
  {
    nom: "campagne-voeu",
    compte: "gestionnaire",
    url: "/campagnes/1",
    clic: '[data-bs-target="#modal-voeu"]',
    selecteur: "#modal-voeu .modal-content",
  },

  // Sites, espaces, matériel
  { nom: "sites", compte: "gestionnaire", url: "/sites", hauteur: 1400 },
  { nom: "site", compte: "gestionnaire", url: "/sites/1", hauteur: 2200 },
  { nom: "espaces", compte: "gestionnaire", url: "/espaces", hauteur: 1500 },
  { nom: "espace", compte: "gestionnaire", url: "/espaces/5", hauteur: 3600 },
  { nom: "espace-modifier", compte: "gestionnaire", url: "/espaces/5/modifier", hauteur: 3600 },
  { nom: "espace-prestations", compte: "gestionnaire", url: "/espaces/5#options", hauteur: 760 },
  {
    nom: "prestations-tous-espaces",
    compte: "admin",
    url: "/espaces/prestations",
    hauteur: 700,
  },
  { nom: "materiel", compte: "gestionnaire", url: "/materiel", hauteur: 1100 },
  { nom: "materiel-fiche", compte: "gestionnaire", url: "/materiel/1", hauteur: 2000 },
  { nom: "materiel-planning", compte: "gestionnaire", url: "/materiel/planning", hauteur: 1100 },

  // Usagers, équipe, messages
  { nom: "usagers", compte: "gestionnaire", url: "/usagers", hauteur: 1500 },
  { nom: "usager-a-valider", compte: "agent", url: "/usagers/1", hauteur: 2600 },
  { nom: "usager-fiche", compte: "gestionnaire", url: "/usagers/11", hauteur: 2600 },
  { nom: "usager-nouveau", compte: "gestionnaire", url: "/usagers/nouveau", hauteur: 2400 },
  { nom: "messages", compte: "gestionnaire", url: "/messages", hauteur: 1200 },
  { nom: "equipe", compte: "gestionnaire", url: "/equipe", hauteur: 1400 },

  // Personnel de service
  { nom: "personnel-planning", compte: "gestionnaire", url: "/personnel", hauteur: 1500 },
  {
    nom: "personnel-jour",
    compte: "gestionnaire",
    url: "/personnel?vue=jour&date=2026-12-02",
    hauteur: 1300,
  },
  {
    nom: "personnel-agenda",
    compte: "gestionnaire",
    url: "/personnel?personne=5&date=2026-12-02",
    hauteur: 1500,
  },
  {
    nom: "personnel-a-couvrir",
    compte: "gestionnaire",
    url: "/personnel?onglet=a_couvrir",
    hauteur: 1100,
  },
  {
    nom: "personnel-personnes",
    compte: "gestionnaire",
    url: "/personnel/personnes",
    hauteur: 1100,
  },
  { nom: "personnel-fiche", compte: "gestionnaire", url: "/personnel/personnes/2", hauteur: 2600 },
  {
    nom: "personnel-horaires",
    compte: "gestionnaire",
    url: "/personnel/personnes/2/horaires",
    hauteur: 1300,
  },
  {
    nom: "personnel-plannings-types",
    compte: "gestionnaire",
    url: "/personnel/plannings-types",
    hauteur: 1100,
  },
  {
    nom: "personnel-propositions",
    compte: "gestionnaire",
    url: "/personnel?onglet=propositions",
    hauteur: 1400,
  },

  // Paiements
  { nom: "paiements", compte: "gestionnaire", url: "/paiements", hauteur: 1500 },
  {
    nom: "facture",
    compte: "gestionnaire",
    url: "/paiements/{facture:F260005}",
    montre: "F260005",
    hauteur: 1800,
  },
  {
    nom: "facture-annuler-avoir",
    compte: "gestionnaire",
    url: "/paiements/{facture:F260005}",
    montre: "F260005",
    hauteur: 900,
    // L'entrée du menu « … » ouvre la fenêtre du motif.
    script: `document.querySelector('[data-bs-target="#modal-annuler"]')?.click();`,
  },
  { nom: "facture-nouvelle", compte: "gestionnaire", url: "/paiements/nouvelle", hauteur: 1600 },

  // Subventions et valorisation
  { nom: "subventions", compte: "gestionnaire", url: "/subventions", hauteur: 1500 },
  {
    nom: "subventions-campagne",
    compte: "gestionnaire",
    url: "/subventions/campagnes",
    hauteur: 900,
  },
  {
    nom: "subvention-dossier-fiche",
    compte: "gestionnaire",
    url: "/subventions/5/dossier/budget",
    hauteur: 2400,
  },
  { nom: "subvention-instruction", compte: "gestionnaire", url: "/subventions/3", hauteur: 3200 },
  { nom: "subvention-deliberation", compte: "gestionnaire", url: "/subventions/2", hauteur: 3000 },
  { nom: "subvention-circuit", compte: "agent", url: "/subventions/4", hauteur: 2200 },
  { nom: "valorisation", compte: "gestionnaire", url: "/valorisation", hauteur: 1600 },

  // Statistiques et tableaux de bord
  { nom: "statistiques", compte: "gestionnaire", url: "/statistiques", hauteur: 3000 },
  { nom: "tableau-de-bord-elu", compte: "elu", url: "/", hauteur: 1800 },
  { nom: "tableau-de-bord-agent", compte: "agent", url: "/", hauteur: 1800 },

  // Administration
  { nom: "parametres", compte: "admin", url: "/parametres", hauteur: 2200 },
  {
    nom: "parametres-reservations",
    compte: "admin",
    url: "/parametres",
    clic: "#ong-reservations",
    hauteur: 3000,
  },
  {
    nom: "parametres-modules",
    compte: "admin",
    url: "/parametres",
    clic: "#ong-modules",
    hauteur: 1800,
  },
  {
    nom: "parametres-convention",
    compte: "admin",
    url: "/parametres",
    clic: "#ong-convention",
    hauteur: 1800,
  },
  { nom: "utilisateurs", compte: "admin", url: "/utilisateurs", hauteur: 1100 },
  {
    nom: "utilisateur",
    compte: "admin",
    // L'identifiant d'un compte change à chaque rechargement du jeu de démonstration :
    // la fiche s'ouvre en suivant le lien de la liste.
    url: "/utilisateurs",
    lien: "Karim Benali",
    hauteur: 2000,
  },
  { nom: "roles", compte: "admin", url: "/roles", hauteur: 2200 },
  { nom: "referentiels", compte: "admin", url: "/referentiels", hauteur: 2000 },
  { nom: "calendrier", compte: "admin", url: "/calendrier", hauteur: 2400 },
  { nom: "modeles-courriel", compte: "admin", url: "/modeles-courriel", hauteur: 1600 },
  {
    nom: "modele-courriel",
    compte: "admin",
    url: "/modeles-courriel/reservation_acceptee",
    hauteur: 1800,
  },
  { nom: "courriels", compte: "admin", url: "/courriels", hauteur: 1300 },
  { nom: "audit", compte: "admin", url: "/audit?categorie=reservations", hauteur: 1300 },
  { nom: "taches", compte: "admin", url: "/taches", hauteur: 1500 },
  {
    nom: "sauvegardes",
    compte: "admin",
    url: "/sauvegardes",
    hauteur: 1100,
    // Le dossier du poste de développement est remplacé par un chemin de serveur.
    script: `for (const c of document.querySelectorAll("code")) if (/^[A-Z]:[\\\\/]/.test(c.textContent)) c.textContent = "/srv/cityresa/backups";`,
  },
];

const FENETRE = [1440, 900];
const ECHELLE = 1.5;

/** Le rectangle d'un élément, élargi de `marge` pixels sans sortir de la fenêtre. */
async function cadre(page, selecteur, marge) {
  const el = await page.$(selecteur);
  const b = await el.boundingBox();
  const v = page.viewport();
  const x = Math.max(0, b.x - marge);
  const y = Math.max(0, b.y - marge);
  return {
    x,
    y,
    width: Math.min(v.width, b.x + b.width + marge) - x,
    height: Math.min(v.height, b.y + b.height + marge) - y,
  };
}

function cheminChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const windows = "C:/Program Files/Google/Chrome/Application/chrome.exe";
  return existsSync(windows) ? windows : undefined;
}

async function seConnecter(page, cle) {
  const [email, mdp] = COMPTES[cle];
  await page.goto(`${BASE}/deconnexion`, { waitUntil: "networkidle0" }).catch(() => {});
  const client = await page.createCDPSession();
  await client.send("Network.clearBrowserCookies");
  await page.goto(`${BASE}/connexion`, { waitUntil: "networkidle0" });
  await page.type('input[name="email"]', email);
  await page.type('input[name="password"]', mdp ?? MDP_DEMO);
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle0" }),
    page.click('form button[type="submit"]'),
  ]);
  if (page.url().includes("/connexion")) throw new Error(`Connexion refusée pour ${email}.`);
}

/** Pose (ou retire) les paiements en ligne de mise en scène, hors interface. */
function scenePayfip(arg) {
  execSync(`pnpm tsx scripts/scene-payfip.ts ${arg}`, { cwd: racine, stdio: "inherit" });
}

/** Crée (ou retire) le compte au mot de passe provisoire, hors interface. */
function compteProvisoire(arg) {
  execSync(`pnpm tsx scripts/compte-provisoire.ts ${COMPTES.provisoire[0]} ${arg}`, {
    cwd: racine,
    stdio: "inherit",
  });
}

/** La correspondance repère → identifiant, lue en base une fois (scripts/reperes-guide.ts). */
let reperes;
function lireReperes() {
  reperes ??= JSON.parse(
    execSync("pnpm -s tsx scripts/reperes-guide.ts", { cwd: racine, encoding: "utf8" }),
  );
  return reperes;
}

/** L'adresse d'une capture, ses repères remplacés ; null si l'un d'eux est introuvable. */
function adresse(url) {
  let manque = false;
  const resolue = url.replace(
    /\{(dossier|creneau|jour|facture|blocage|ficheBlocage):([^}]+)\}/g,
    (_, genre, cle) => {
      const id = lireReperes()[genre]?.[cle];
      if (id === undefined) manque = true;
      return String(id);
    },
  );
  return manque ? null : resolue;
}

const demandes = process.argv.slice(2);
const liste = (
  demandes.length ? CAPTURES.filter((c) => demandes.includes(c.nom)) : CAPTURES
).filter((c) => !(process.env.GUIDE_SANS_ADMIN && c.compte === "admin"));
mkdirSync(SORTIE, { recursive: true });
const avecProvisoire = liste.some((c) => c.provisoire);
if (avecProvisoire) compteProvisoire(COMPTES.provisoire[1]);

let scenePosee = false;
const browser = await puppeteer.launch({ executablePath: cheminChrome(), headless: true });
try {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await page.setViewport({ width: FENETRE[0], height: FENETRE[1], deviceScaleFactor: ECHELLE });
  // Regroupés par compte pour ne se connecter qu'une fois chacun.
  // … et les captures de mise en scène à la fin, toutes ensemble.
  const ordre = [...liste].sort(
    (a, b) =>
      Number(Boolean(a.scene)) - Number(Boolean(b.scene)) ||
      String(a.compte).localeCompare(String(b.compte)),
  );
  let courant;
  for (const c of ordre) {
    if (c.scene && !scenePosee) {
      scenePayfip("--poser");
      scenePosee = true;
      // Les compteurs du menu sont gardés trente secondes en mémoire par le serveur.
      await new Promise((r) => setTimeout(r, 32_000));
    }
    if (c.compte !== courant) {
      if (c.compte) await seConnecter(page, c.compte);
      else {
        const client = await page.createCDPSession();
        await client.send("Network.clearBrowserCookies");
      }
      courant = c.compte;
    }
    const url = adresse(c.url);
    if (!url) {
      console.warn(`! ${c.nom} : repère introuvable dans « ${c.url} », capture conservée`);
      continue;
    }
    let rep = await page.goto(`${BASE}${url}`, { waitUntil: "networkidle0", timeout: 120_000 });
    if ((c.lien || c.lienVers) && (rep?.status() ?? 0) < 400) {
      const href = await page.evaluate(
        (texte, vers) =>
          [...document.querySelectorAll("main a")]
            .find((a) =>
              vers ? (a.getAttribute("href") ?? "").includes(vers) : a.textContent.includes(texte),
            )
            ?.getAttribute("href"),
        c.lien ?? "",
        c.lienVers ?? "",
      );
      if (!href) {
        console.warn(
          `! ${c.nom} : lien « ${c.lien ?? c.lienVers} » introuvable, capture conservée`,
        );
        continue;
      }
      rep = await page.goto(`${BASE}${href}`, { waitUntil: "networkidle0", timeout: 120_000 });
    }
    // Une page en erreur (identifiant absent de la base…) ne remplace pas la capture existante.
    if ((rep?.status() ?? 0) >= 400) {
      console.warn(`! ${c.nom} : HTTP ${rep?.status()}, capture conservée`);
      continue;
    }
    await page.addStyleTag({
      content:
        "nextjs-portal{display:none!important} html{scroll-behavior:auto!important} *{transition:none!important;animation:none!important}",
    });
    if (c.script) await page.evaluate(c.script);
    if (c.clic) {
      await page.click(c.clic);
      await new Promise((r) => setTimeout(r, 400));
    }
    await new Promise((r) => setTimeout(r, 600));
    // L'écran doit montrer ce que sa légende annonce (un statut, un titre, un bouton).
    if (
      c.montre &&
      !(await page.evaluate(
        // biome-ignore lint/performance/useDomNodeTextContent: seul le texte AFFICHÉ compte
        (t) => document.body.innerText.includes(t),
        c.montre,
      ))
    ) {
      console.warn(`! ${c.nom} : « ${c.montre} » absent de ${page.url()}, capture conservée`);
      continue;
    }
    // GUIDE_SI_TEXTE : ne refaire que les écrans qui affichent ce texte (un nom de service
    // qui a changé, par exemple) ; les autres captures sont conservées telles quelles.
    if (
      process.env.GUIDE_SI_TEXTE &&
      !(await page.evaluate(
        // biome-ignore lint/performance/useDomNodeTextContent: seul le texte AFFICHÉ compte (pas celui des fenêtres et menus fermés)
        (t) => document.body.innerText.includes(t),
        process.env.GUIDE_SI_TEXTE,
      ))
    )
      continue;
    // GUIDE_SI_SELECTEUR : ne refaire que les écrans qui montrent un élément donné.
    if (
      process.env.GUIDE_SI_SELECTEUR &&
      !(await page.evaluate(
        (sel) => [...document.querySelectorAll(sel)].some((e) => e.getClientRects().length > 0),
        process.env.GUIDE_SI_SELECTEUR,
      ))
    )
      continue;
    const png = c.selecteur
      ? c.marge
        ? await page.screenshot({ clip: await cadre(page, c.selecteur, c.marge) })
        : await (await page.$(c.selecteur)).screenshot()
      : await (async () => {
          const totale = await page.evaluate(() => document.documentElement.scrollHeight);
          const h = Math.min(totale, c.hauteur ?? FENETRE[1]);
          // Fenêtre à la hauteur capturée : la barre latérale (100vh) suit.
          await page.setViewport({ width: FENETRE[0], height: h, deviceScaleFactor: ECHELLE });
          await new Promise((r) => setTimeout(r, 400));
          const img = await page.screenshot();
          await page.setViewport({
            width: FENETRE[0],
            height: FENETRE[1],
            deviceScaleFactor: ECHELLE,
          });
          return img;
        })();
    // Sous Windows, un fichier qu'un autre programme lit à cet instant (aperçu, antivirus) refuse
    // l'écriture : on réessaie quelques fois plutôt que d'abandonner toute la série.
    const webp = await sharp(png).webp({ quality: 82 }).toBuffer();
    for (let essai = 1; ; essai++) {
      try {
        await writeFile(path.join(SORTIE, `${c.nom}.webp`), webp);
        break;
      } catch (e) {
        if (essai === 5) throw e;
        await new Promise((r) => setTimeout(r, 800));
      }
    }
    console.log(
      `capturé : ${c.nom} (${c.compte ?? "visiteur"} ${url}) ${page.url() !== `${BASE}${url}` ? `→ ${page.url()}` : ""}`,
    );
  }
} finally {
  await browser.close();
  if (avecProvisoire) compteProvisoire("--supprimer");
  if (scenePosee) scenePayfip("--retirer");
}
