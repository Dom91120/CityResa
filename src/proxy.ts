import { type NextRequest, NextResponse } from "next/server";
import {
  afficheUneCarte,
  buildCsp,
  encadrableParLApplication,
  generateNonce,
  ORIGINE_CARTE,
} from "@/lib/csp";
import { avancer, avecOnglet, ecrireParcours, lireParcours, suitLeParcours } from "@/lib/parcours";
import { originePayfip } from "@/lib/payfip";

/** La page de paiement PayFiP, seule destination extérieure d'un formulaire (voir lib/csp.ts). */
const ORIGINE_PAYFIP = originePayfip(process.env.PAYFIP_URL);

const COOKIE_PARCOURS = "cityresa_parcours";
/** L'onglet ouvert sur la fiche affichée, noté par `public/js/onglets.js`. */
const COOKIE_ONGLET = "cityresa_onglet";

/** L'adresse (chemin et requête) de la page d'où l'on vient : l'en-tête Referer, s'il est du site. */
function adresseReferent(request: NextRequest): string | null {
  const brut = request.headers.get("referer");
  if (!brut) return null;
  try {
    const url = new URL(brut);
    return url.host === request.nextUrl.host ? `${url.pathname}${url.search}` : null;
  } catch {
    return null;
  }
}

/** L'onglet que la dernière fiche affichée a noté dans son cookie (« /espaces/7#tarifs »). */
function ongletNote(request: NextRequest): string | null {
  const brut = request.cookies.get(COOKIE_ONGLET)?.value;
  if (!brut) return null;
  try {
    return decodeURIComponent(brut);
  } catch {
    return null;
  }
}

/** Une page demandée par le navigateur (ni image, ni cadre, ni préchargement). */
function estNavigation(request: NextRequest): boolean {
  if (request.method !== "GET") return false;
  const dest = request.headers.get("sec-fetch-dest");
  if (dest) return dest === "document";
  return (request.headers.get("accept") ?? "").includes("text/html");
}

/**
 * Middleware — trois responsabilités réunies ici parce que Next.js n'admet qu'un seul
 * middleware par application.
 *
 * 1. CSP par nonce : le nonce est transmis sur la requête (`x-nonce`, lu par le layout
 *    pour les scripts qu'il pose) et posé sur la réponse.
 *
 * 2. Formulaires POST multi-pages : un formulaire envoie son POST à l'adresse de la page
 *    (« /reservations/12/accepter »), que Next.js ne peut pas servir à la fois en page et
 *    en route. La requête est RÉÉCRITE vers `/envoi<chemin>`, où vivent les gestionnaires
 *    (route.ts), sans que l'adresse change pour le navigateur.
 *
 * 3. Jeton CSRF : un cookie `cityresa_csrf` est posé à la première visite ; les
 *    formulaires le recopient dans un champ caché, que `server/http.ts` compare.
 *
 * 4. Écran précédent : la suite des écrans parcourus est tenue dans un cookie de session, et
 *    l'écran précédent (avec ses filtres) est transmis à la page (`x-retour`), pour que tout lien
 *    de retour y ramène, même après une action. La règle vit dans `lib/parcours.ts` (`avancer`).
 *
 * Le chemin courant est aussi transmis (`x-pathname`, `x-search`) pour le menu, et un
 * identifiant de requête (`x-request-id`) relie journaux et écran.
 */
export default function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/auth")) {
    const fwd = request.headers.get("x-forwarded-for");
    const trusted = fwd?.split(",").at(-1)?.trim();
    if (trusted && trusted !== fwd) headers.set("x-forwarded-for", trusted);
  }

  const requestId = generateNonce()
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 12);
  headers.set("x-request-id", requestId);
  headers.set("x-pathname", pathname);
  headers.set("x-search", request.nextUrl.search);

  // L'écran précédent de la page affichée ; un `x-retour` venu du client n'est jamais repris.
  headers.delete("x-retour");
  const ancien = request.cookies.get(COOKIE_PARCOURS)?.value ?? "";
  let parcours: string | null = null;
  if (estNavigation(request)) {
    if (suitLeParcours(pathname)) {
      const etape = avancer(
        lireParcours(ancien),
        `${pathname}${request.nextUrl.search}`,
        avecOnglet(
          request.nextUrl.searchParams.get("retour") ?? adresseReferent(request),
          ongletNote(request),
        ),
      );
      if (etape.retour) headers.set("x-retour", encodeURIComponent(etape.retour));
      parcours = ecrireParcours(etape.parcours);
    } else if (/^\/(connexion|deconnexion)(\/|$)/.test(pathname)) {
      // Un autre compte ne reprend pas le parcours du précédent.
      parcours = "";
    }
  }

  const nonce = generateNonce();
  const csp = buildCsp(
    nonce,
    process.env.NODE_ENV !== "production",
    encadrableParLApplication(pathname),
    ORIGINE_PAYFIP ? [ORIGINE_PAYFIP] : [],
    afficheUneCarte(pathname) ? [ORIGINE_CARTE] : [],
  );
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);

  let csrf = request.cookies.get("cityresa_csrf")?.value;
  let csrfNeuf = false;
  if (!csrf || csrf.length < 32) {
    csrf =
      generateNonce().replace(/[^A-Za-z0-9]/g, "") + generateNonce().replace(/[^A-Za-z0-9]/g, "");
    csrfNeuf = true;
    headers.set("x-csrf-token", csrf);
  }

  const estFormulaire =
    request.method === "POST" &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/envoi/") &&
    !request.headers.has("next-action");

  let response: NextResponse;
  if (estFormulaire) {
    const url = request.nextUrl.clone();
    url.pathname = `/envoi${pathname === "/" ? "" : pathname}`;
    response = NextResponse.rewrite(url, { request: { headers } });
  } else {
    response = NextResponse.next({ request: { headers } });
  }
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("x-request-id", requestId);
  const cookie = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production" && process.env.ALLOW_INSECURE_COOKIES !== "true",
  };
  if (csrfNeuf) response.cookies.set("cityresa_csrf", csrf, cookie);
  if (parcours !== null && parcours !== ancien) {
    if (parcours) response.cookies.set(COOKIE_PARCOURS, parcours, cookie);
    else response.cookies.delete(COOKIE_PARCOURS);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|.*\\.[^/]+$).*)", "/api/auth/:path*"],
};
