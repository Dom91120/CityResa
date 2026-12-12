/**
 * Le parcours de l'utilisateur : la suite des écrans qui l'ont mené à la page affichée, pour que
 * le lien de retour ramène à l'écran précédent tel qu'il l'a laissé (filtres, tri, page, semaine
 * du planning). Logique PURE (parcours.test.ts) ; le middleware la tient dans un cookie de session
 * et transmet l'écran précédent à la page (`x-retour`, lu par `retourFiche`).
 *
 * Le parcours est une pile d'adresses (chemin et requête), de la plus ancienne à la page courante :
 *  - revenir sur un écran déjà dans la pile la raccourcit jusqu'à lui (retour après une action,
 *    bouton Annuler, lien de retour) et y range sa nouvelle adresse (un filtre a changé) ;
 *  - ouvrir un nouvel écran l'empile sur celui d'où l'on vient (l'en-tête Referer, ou `?retour=`) ;
 *  - l'onglet ouvert sur l'écran quitté fait partie de son adresse (`#onglet`) : le navigateur ne
 *    l'envoie jamais, la page le dépose donc dans un cookie (`avecOnglet`) ;
 *  - un formulaire n'est jamais un « écran précédent » : le quitter l'enlève de la pile, pour que
 *    la fiche créée ou modifiée ramène à la liste et non au formulaire.
 */
import { cheminInterne } from "@/lib/url";

/** Au-delà, les écrans les plus anciens sont oubliés (le cookie reste petit). */
const PROFONDEUR = 10;
const LONGUEUR_ADRESSE = 600;
const LONGUEUR_COOKIE = 3000;

const HORS_PARCOURS =
  /^\/(api|envoi|documents|_next|connexion|deconnexion|inscription|mot-de-passe-oublie|premier-mot-de-passe)(\/|$)/;

/** Les écrans de saisie : dernier segment de leur chemin. */
const SAISIES = new Set([
  "nouveau",
  "nouvelle",
  "modifier",
  "absence",
  "horaires",
  "aiguillage",
  "etape",
  "requisition",
  "fermeture",
]);

function chemin(adresse: string): string {
  return (adresse.split(/[?#]/)[0] ?? "").replace(/\/+$/, "") || "/";
}

/** Une page qui compte dans le parcours (ni fichier, ni envoi de formulaire, ni écran d'accès). */
export function suitLeParcours(pathname: string): boolean {
  return !HORS_PARCOURS.test(pathname);
}

/**
 * Ce qui fait qu'une adresse est « le même écran » qu'une autre : son chemin, sans la requête
 * (les filtres d'une liste) ; les fiches d'un dossier de subvention (budget, pièces, attestation)
 * sont les volets d'un seul écran.
 */
export function cleParcours(adresse: string): string {
  return chemin(adresse).replace(/\/dossier\/[^/]+$/, "/dossier");
}

/** Un écran de saisie (création, modification) : on n'y « revient » pas. */
export function estSaisie(adresse: string): boolean {
  return SAISIES.has(chemin(adresse).split("/").pop() ?? "");
}

/**
 * L'adresse d'origine complétée de l'onglet qui y était ouvert. `onglet` : ce que la fiche a
 * noté en dernier (« /espaces/7#indisponibilites »), retenu seulement s'il parle bien de cet écran.
 */
export function avecOnglet(
  origine: string | null | undefined,
  onglet: string | null | undefined,
): string | null {
  if (!origine) return null;
  if (!onglet || origine.includes("#")) return origine;
  const i = onglet.indexOf("#");
  if (i <= 0) return origine;
  const ancre = onglet.slice(i + 1);
  if (!/^[\w-]{1,60}$/.test(ancre) || chemin(onglet) !== chemin(origine)) return origine;
  return `${origine}#${ancre}`;
}

function adresseGardee(adresse: string): string | null {
  const sure = cheminInterne(adresse);
  if (!sure) return null;
  return sure.length > LONGUEUR_ADRESSE ? chemin(sure) : sure;
}

/**
 * Le parcours après l'arrivée sur `page`, venue de `origine` (Referer ou `?retour=`, s'il est
 * connu), et l'écran précédent où ramène le lien de retour (null : la destination par défaut).
 */
export function avancer(
  parcours: string[],
  page: string,
  origine: string | null | undefined,
): { parcours: string[]; retour: string | null } {
  const ici = adresseGardee(page);
  if (!ici) return { parcours, retour: null };
  const cle = cleParcours(ici);
  let pile: string[];
  const deja = parcours.findIndex((a) => cleParcours(a) === cle);
  if (deja >= 0) {
    pile = [...parcours.slice(0, deja), ici];
  } else {
    const dOu = origine ? adresseGardee(origine) : null;
    if (dOu && cleParcours(dOu) !== cle) {
      const rang = parcours.findIndex((a) => cleParcours(a) === cleParcours(dOu));
      // L'origine remplace l'adresse retenue pour cet écran : c'est son dernier état connu.
      pile = rang >= 0 ? [...parcours.slice(0, rang), dOu] : [dOu];
    } else {
      pile = [];
    }
    const dessus = pile.at(-1);
    if (dessus && estSaisie(dessus)) pile.pop();
    pile.push(ici);
  }
  pile = pile.slice(-PROFONDEUR);
  return { parcours: pile, retour: pile.at(-2) ?? null };
}

/** Le parcours lu dans le cookie : seules les adresses internes sont reprises. */
export function lireParcours(cookie: string | null | undefined): string[] {
  if (!cookie) return [];
  return cookie
    .split(" ")
    .map((a) => cheminInterne(a))
    .filter((a): a is string => !!a)
    .slice(-PROFONDEUR);
}

/** La valeur du cookie ; les écrans les plus anciens tombent si elle devient trop longue. */
export function ecrireParcours(parcours: string[]): string {
  const pile = parcours.filter((a) => !a.includes(" "));
  while (pile.length > 1 && encodeURIComponent(pile.join(" ")).length > LONGUEUR_COOKIE)
    pile.shift();
  return pile.join(" ");
}
