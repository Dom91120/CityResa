/**
 * L'adresse du site (APP_BASE_URL) : celle que portent les liens des courriels, des invitations
 * et des abonnements d'agenda. Elle se définit à l'installation (APP_URL du fichier .env), pas
 * dans Paramètres : l'authentification lit la sienne au même endroit, et les deux doivent rester
 * d'accord. Ce module dit seulement si elle désigne encore le poste local.
 */

/** L'adresse désigne-t-elle le poste lui-même (ou n'est-elle pas une adresse web) ? */
export function estAdresseLocale(url: string): boolean {
  let hote: string;
  try {
    const u = new URL(url.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") return true;
    hote = u.hostname.toLowerCase();
  } catch {
    return true;
  }
  return (
    hote === "localhost" ||
    hote.endsWith(".localhost") ||
    hote.endsWith(".test") ||
    hote === "[::1]" ||
    hote === "::1" ||
    hote === "0.0.0.0" ||
    /^127\.\d+\.\d+\.\d+$/.test(hote)
  );
}

/**
 * Faut-il alerter ? Une adresse locale est normale en développement ; sur une installation en
 * service, les liens envoyés aux usagers ne mèneraient nulle part.
 */
export function adresseSiteAVerifier(url: string, enService: boolean): boolean {
  return enService && estAdresseLocale(url);
}
