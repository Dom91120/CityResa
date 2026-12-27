/**
 * Ce que l'adresse technique `/api/auth/*` (Better Auth) accepte de l'extérieur. L'application
 * n'y passe jamais : connexion, déconnexion, double authentification et mot de passe oublié se
 * font par ses propres formulaires, qui appliquent leurs contrôles (blocage après échecs,
 * portail fermé, compte inactif) avant d'appeler Better Auth côté serveur. Seul le lien de
 * réinitialisation reçu par courriel y arrive, en GET ; tout le reste est refusé, sans quoi
 * une requête directe ouvrirait une session, ou créerait un compte, hors de ces contrôles.
 */
export function routeAuthExposee(methode: string, pathname: string): boolean {
  if (methode.toUpperCase() !== "GET") return false;
  const chemin = pathname.replace(/\/+$/, "");
  return /^\/api\/auth\/reset-password\/[^/]+$/.test(chemin) || chemin === "/api/auth/error";
}
