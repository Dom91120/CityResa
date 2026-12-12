/**
 * Adresses : un en-tête `Location` ne transporte que de l'ASCII. Un chemin qui contient un
 * accent (valeur de formulaire renvoyée dans la requête, paramètre `next` décodé) doit être
 * percent-encodé en UTF-8, sans toucher aux séquences déjà encodées. Logique PURE : url.test.ts.
 */

/** « /reserver?title=Entraînement d'été » → « /reserver?title=Entra%C3%AEnement%20d'%C3%A9t%C3%A9 ». */
export function emplacementAscii(location: string): string {
  return location.replace(/[^\x21-\x7e]/g, (c) => encodeURIComponent(c));
}

/**
 * Une adresse de retour reçue en paramètre (`?retour=`) si c'est un chemin de l'application, sinon
 * null : un chemin absolu, sans domaine (« //site »), sans barre inversée ni caractère de contrôle,
 * pour qu'un lien fabriqué ne puisse pas renvoyer hors du site.
 */
export function cheminInterne(v: string | null | undefined): string | null {
  if (!v?.startsWith("/") || v.startsWith("//") || v.includes("\\")) return null;
  for (let i = 0; i < v.length; i++) {
    const c = v.charCodeAt(i);
    if (c < 0x20 || c === 0x7f) return null;
  }
  return v;
}

/** Ajoute `retour=…` à une adresse interne, avant son ancre : « /espaces/3?retour=%2Fplanning#onglet ». */
export function avecRetour(href: string, retour: string | null | undefined): string {
  if (!retour) return href;
  const i = href.indexOf("#");
  const base = i < 0 ? href : href.slice(0, i);
  const ancre = i < 0 ? "" : href.slice(i);
  return `${base}${base.includes("?") ? "&" : "?"}retour=${encodeURIComponent(retour)}${ancre}`;
}

/** L'infobulle de la flèche de retour d'une fiche selon l'endroit où elle ramène. */
export function libelleRetour(retour: string): string {
  if (/^\/planning\/semaine-type([/?#]|$)/.test(retour)) return "Retour à la semaine type";
  if (/^\/personnel\/personnes\/\d+([/?#]|$)/.test(retour))
    return "Retour à la fiche de la personne";
  if (/^\/personnel\/personnes([/?#]|$)/.test(retour)) return "Retour";
  if (/^\/planning([/?#]|$)/.test(retour)) return "Retour au planning";
  if (/^\/personnel([/?#]|$)/.test(retour)) return "Retour au planning de service";
  return "Retour";
}
