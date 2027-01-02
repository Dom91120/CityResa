import { notFound } from "next/navigation";
import { Blason } from "@/components/blason";
import { Icone } from "@/components/icones";
import { Avatar } from "@/components/macros";
import { ConfirmModal, ScriptDiffere, ScriptsPage } from "@/components/scripts";
import { FlashMessages } from "@/components/shell";
import { ETATS_ACCESSIBILITE } from "@/lib/accessibilite";
import { pagePortailOuverte } from "@/lib/portail";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { allFlagsIn } from "@/server/features";
import { getCurrentUser } from "@/server/guards";
import { urlLogo } from "@/server/logo";
import { navCounts } from "@/server/nav";
import { contexteAnonyme } from "@/server/page";
import { whereUsager } from "@/server/reservations";

/**
 * La coque publique du portail : en-tête (marque, collectivité, navigation), messages
 * flash, contenu, pied de page. Pas de Shell du back-office. Un visiteur anonyme voit
 * le catalogue ; un usager connecté voit en plus son espace ; un agent connecté a un
 * raccourci vers le back-office.
 */
export default async function PortailLayout({ children }: { children: React.ReactNode }) {
  const [cfg, user, ctx] = await Promise.all([getSettings(), getCurrentUser(), contexteAnonyme()]);
  // Portail coupé : tout est fermé, espace personnel compris ; seules les pages réglementaires
  // restent lisibles (src/lib/portail.ts).
  const ouvert = cfg.PORTAIL_ENABLED;
  if (!pagePortailOuverte(ctx.pathname, ouvert)) notFound();
  const accueil = ouvert ? "/portail" : user?.isAgent ? "/" : "/connexion";
  const features = allFlagsIn(cfg);
  const usager = user?.isUsager ? user : null;
  const [counts, org, aSigner]: [Record<string, number>, { type: string } | null, number] = usager
    ? await Promise.all([
        navCounts(usager),
        usager.organisationId
          ? prisma.organisation.findUnique({
              where: { id: usager.organisationId },
              select: { type: true },
            })
          : null,
        // Les conventions à signer ; aucune si la collectivité ne suit pas leur signature.
        features.signature
          ? prisma.reservation.count({
              where: { AND: [whereUsager(usager), { famille: "acceptee" }] },
            })
          : 0,
      ])
    : [{}, null, 0];
  const nonLus = counts.messages ?? 0;

  // `quoi` dit ce que compte la pastille (« à signer ») : elle prend alors le rose du statut
  // « Acceptée », une action étant attendue de l'usager, et n'affiche que le nombre (le mot est
  // dans l'infobulle). Sans lui, un simple nombre vert (messages non lus).
  type Lien = { href: string; label: string; icone: string; nb?: number; quoi?: string };
  // « Espaces » mène au catalogue : inutile sur le catalogue lui-même pour un visiteur, dont
  // c'est la seule entrée du menu. Un usager connecté le garde (repère parmi ses pages).
  const surCatalogue = ctx.pathname === "/portail";
  const liens: Lien[] =
    ouvert && (user || !surCatalogue)
      ? [{ href: "/portail", label: "Espaces", icone: "door-open" }]
      : [];
  if (usager) {
    liens.push({
      href: "/portail/mes-reservations",
      label: "Mes réservations",
      icone: "clipboard-list",
      nb: aSigner,
      quoi: "à signer",
    });
    if (features.campagnes && org)
      liens.push({ href: "/portail/mes-voeux", label: "Mes vœux", icone: "calendar-check" });
    liens.push({
      href: "/portail/mes-messages",
      label: "Mes messages",
      icone: "message-circle",
      nb: nonLus,
    });
    liens.push({
      href: "/portail/mon-organisation",
      label: "Mon organisation",
      icone: "building-2",
    });
    if (features.subventions && org?.type === "association")
      liens.push({
        href: "/portail/mes-subventions",
        label: "Mes subventions",
        icone: "hand-coins",
      });
    liens.push({ href: "/portail/mon-compte", label: "Mon compte", icone: "circle-user" });
  }
  const actif = (href: string) =>
    href === "/portail"
      ? ctx.pathname === "/portail" || ctx.pathname.startsWith("/portail/espaces")
      : ctx.pathname === href || ctx.pathname.startsWith(`${href}/`);

  // Sur grand écran, la barre ne garde que les rubriques de travail ; l'organisation, le compte
  // et la déconnexion se rangent dans le menu de la personne connectée, à droite.
  const DU_COMPTE = new Set(["/portail/mon-organisation", "/portail/mon-compte"]);
  const liensBarre = liens.filter((l) => !DU_COMPTE.has(l.href));
  const liensCompte = liens.filter((l) => DU_COMPTE.has(l.href));

  const lienNav = (l: Lien, classes = "") => (
    <a key={l.href} href={l.href} className={`${classes}${actif(l.href) ? " active" : ""}`}>
      <Icone nom={l.icone} taille={15} /> {l.label}
      {l.nb ? (
        <span
          className={`chip ${l.quoi ? "chip-rose" : "chip-primary"} ms-1`}
          title={l.quoi ? `${l.nb} ${l.quoi}` : undefined}
        >
          {l.nb}
          {/* Le mot n'est pas affiché (pastille trop longue) : infobulle et lecteurs d'écran. */}
          {l.quoi ? <span className="visually-hidden"> {l.quoi}</span> : null}
        </span>
      ) : null}
    </a>
  );

  return (
    <div className="portail">
      <a href="#main-content" className="skip-link">
        Aller au contenu
      </a>
      <header className="portail-header">
        <div className="inner">
          <a href={accueil} className="portail-brand">
            {urlLogo(cfg) ? (
              <Blason logo={urlLogo(cfg)} taille={32} nom={cfg.COLLECTIVITE_NOM} />
            ) : (
              <Icone nom="calendar-check" taille={26} />
            )}
            <span>
              CityRésa
              <small>{cfg.COLLECTIVITE_NOM}</small>
            </span>
          </a>
          <nav className="portail-nav d-none d-lg-flex" aria-label="Navigation principale">
            {liensBarre.map((l) => lienNav(l))}
            {user ? (
              <div className="dropdown portail-compte">
                <button
                  type="button"
                  className={`portail-compte-bouton${liensCompte.some((l) => actif(l.href)) ? " active" : ""}`}
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  aria-label={`Menu de ${user.name}`}
                >
                  <Avatar nom={user.name} taille="sm" />
                  <span className="nom">{user.firstName || user.name}</span>
                  <Icone nom="chevron-down" taille={14} />
                </button>
                <div className="dropdown-menu dropdown-menu-end">
                  <div className="dropdown-header">{user.name}</div>
                  {liensCompte.map((l) => lienNav(l, "dropdown-item"))}
                  {user.isAgent ? (
                    <a href="/" className="dropdown-item">
                      <Icone nom="layout-dashboard" taille={15} /> Back-office
                    </a>
                  ) : null}
                  <div className="dropdown-divider" />
                  <a href="/deconnexion" className="dropdown-item">
                    <Icone nom="log-out" taille={15} /> Déconnexion
                  </a>
                </div>
              </div>
            ) : (
              <>
                <a href="/connexion">
                  <Icone nom="log-in" taille={15} /> Se connecter
                </a>
                {cfg.INSCRIPTION_ENABLED && ouvert ? (
                  <a href="/inscription" className="btn btn-primary btn-sm ms-1 text-white">
                    Créer mon espace
                  </a>
                ) : null}
              </>
            )}
          </nav>
          <div className="dropdown ms-auto d-lg-none">
            <button
              type="button"
              className="btn btn-outline-secondary btn-icone"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              aria-label="Ouvrir le menu"
            >
              <Icone nom="menu" taille={18} />
              {nonLus || aSigner ? <span className="dot" /> : null}
            </button>
            <div className="dropdown-menu dropdown-menu-end">
              {liens.map((l) => lienNav(l, "dropdown-item"))}
              {liens.length ? <div className="dropdown-divider" /> : null}
              {user?.isAgent ? (
                <a href="/" className="dropdown-item">
                  <Icone nom="layout-dashboard" taille={14} /> Back-office
                </a>
              ) : null}
              {user ? (
                <a href="/deconnexion" className="dropdown-item">
                  <Icone nom="log-out" taille={14} /> Déconnexion
                </a>
              ) : (
                <>
                  <a href="/connexion" className="dropdown-item">
                    <Icone nom="log-in" taille={14} /> Se connecter
                  </a>
                  {cfg.INSCRIPTION_ENABLED && ouvert ? (
                    <a href="/inscription" className="dropdown-item">
                      <Icone nom="user-plus" taille={14} /> Créer mon espace
                    </a>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="portail-main" id="main-content">
        <FlashMessages flashes={ctx.flashes} nonce={ctx.nonce} />
        {children}
      </main>

      <footer className="portail-footer">
        <div>
          <strong>{cfg.COLLECTIVITE_NOM}</strong>
          {cfg.COLLECTIVITE_ADRESSE ? ` · ${cfg.COLLECTIVITE_ADRESSE}` : ""}
        </div>
        <div className="mt-1">
          {cfg.COLLECTIVITE_EMAIL ? (
            <a href={`mailto:${cfg.COLLECTIVITE_EMAIL}`}>{cfg.COLLECTIVITE_EMAIL}</a>
          ) : null}
          {cfg.COLLECTIVITE_EMAIL && cfg.COLLECTIVITE_TELEPHONE ? " · " : ""}
          {cfg.COLLECTIVITE_TELEPHONE ? <span>{cfg.COLLECTIVITE_TELEPHONE}</span> : null}
          {cfg.COLLECTIVITE_SITE_WEB ? (
            <>
              {" · "}
              <a href={cfg.COLLECTIVITE_SITE_WEB} target="_blank" rel="noopener">
                Site de la collectivité
              </a>
            </>
          ) : null}
        </div>
        <nav className="mt-2" aria-label="Pages réglementaires">
          <a href="/portail/accessibilite">
            Accessibilité :{" "}
            {(ETATS_ACCESSIBILITE[cfg.ACCESSIBILITE_ETAT] ?? "non évalué").toLowerCase()}
          </a>
          {" · "}
          <a href="/portail/mentions-legales">Mentions légales</a>
          {" · "}
          <a href="/portail/donnees-personnelles">Données personnelles</a>
          {usager && ouvert && cfg.PORTAIL_CONDITIONS.trim() ? (
            <>
              {" · "}
              <a href="/portail/conditions">Conditions d'utilisation</a>
            </>
          ) : null}
        </nav>
        <div className="mt-2 text-faint">Propulsé par CityRésa</div>
      </footer>

      <ConfirmModal csrf={ctx.csrf} nonce={ctx.nonce} />
      <ScriptsPage
        nonce={ctx.nonce}
        extra={<ScriptDiffere src="/js/portail.js" nonce={ctx.nonce} />}
      />
    </div>
  );
}
