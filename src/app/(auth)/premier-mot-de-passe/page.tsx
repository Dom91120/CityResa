import { redirect } from "next/navigation";
import { Blason } from "@/components/blason";
import { Icone } from "@/components/icones";
import { ScriptsPage } from "@/components/scripts";
import { getCurrentUser } from "@/server/guards";
import { urlLogo } from "@/server/logo";
import { contexteAnonyme } from "@/server/page";

export const metadata = { title: "Choisir votre mot de passe - CityRésa" };

/**
 * Première connexion d'un compte créé par la collectivité : la personne remplace le mot de
 * passe provisoire qu'on lui a remis. Toutes les autres pages y ramènent tant que ce n'est pas fait.
 */
export default async function PremierMotDePassePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  if (!user.motDePasseProvisoire) redirect(user.isAgent ? "/" : "/portail/mes-reservations");
  const { nonce, csrf, flashes } = await contexteAnonyme();
  const cfg = user.settings;
  return (
    <>
      <a href="#main-content" className="skip-link">
        Aller au contenu
      </a>
      <main id="main-content" className="login-page">
        <div className="login-panel">
          <div className="login-brand">
            {urlLogo(cfg) ? (
              <Blason logo={urlLogo(cfg)} taille={48} nom={cfg.COLLECTIVITE_NOM} />
            ) : (
              <Icone nom="calendar-check" taille={40} />
            )}
            <span>
              CityRésa
              <small>{cfg.COLLECTIVITE_NOM}</small>
            </span>
          </div>
          <div className="login-form">
            <h1>Choisir votre mot de passe</h1>
            <p className="text-secondary">
              Bienvenue {user.firstName}. Le mot de passe qui vous a été remis est provisoire :
              choisissez le vôtre pour continuer.
            </p>
            {flashes.map(([category, message], i) => (
              <div key={i} className={`alert alert-${category} py-2 small mb-3`}>
                {message}
              </div>
            ))}
            {flashes.length ? <script src="/js/flash-clear.js" nonce={nonce} /> : null}
            <form method="POST" action="/premier-mot-de-passe" data-double-envoi>
              <input type="hidden" name="csrf_token" value={csrf} />
              <div className="mb-3">
                <label className="form-label" htmlFor="password">
                  Nouveau mot de passe
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className="form-control form-control-lg"
                  required
                  autoFocus
                  autoComplete="new-password"
                  minLength={cfg.PASSWORD_MIN_LENGTH}
                />
                <div className="form-text">
                  {cfg.PASSWORD_MIN_LENGTH} caractères minimum, lettres et chiffres.
                </div>
              </div>
              <div className="mb-4">
                <label className="form-label" htmlFor="password2">
                  Confirmer
                </label>
                <input
                  type="password"
                  id="password2"
                  name="password2"
                  className="form-control form-control-lg"
                  required
                  autoComplete="new-password"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-100">
                Enregistrer et continuer
              </button>
            </form>
            <p className="small mt-3 mb-0">
              <a href="/deconnexion">Se déconnecter</a>
            </p>
          </div>
        </div>
        <div className="login-visuel" />
      </main>
      <ScriptsPage nonce={nonce} />
    </>
  );
}
