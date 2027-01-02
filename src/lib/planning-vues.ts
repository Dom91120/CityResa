/**
 * Planning : couleur des créneaux (par espace, par statut ou par type d'usager), filtres des
 * créneaux (statut, type d'usager, recherche) et secteur des espaces, regroupement des espaces
 * par site ou par secteur, vues
 * enregistrées par agent (nom + filtres), dépôt d'un créneau glissé sur une autre case
 * (même espace, autre jour ou autre heure) et lignes de la vue liste.
 * Logique PURE : testée dans planning-vues.test.ts.
 */
import {
  ORGANISATION_TYPE_TEINTES,
  ORGANISATION_TYPES,
  RESERVATION_STATUS,
  type ReservationStatus,
  SANS_SUIVI,
  SECTEURS,
  STATUTS_PLANNING,
  type Suivi,
  statutAgent,
} from "@/lib/constantes";
import type { Intervalle } from "@/lib/creneaux";
import { dateCourte, heure, plageHoraire } from "@/lib/libelles";
import {
  addParisDays,
  hm,
  parisDateTimeToInstant,
  parisMidnight,
  parisParts,
  toParisWall,
} from "@/lib/paris-time";

// ── Couleur ──

/** Les modes de couleur d'un créneau ; le premier est celui d'un planning que l'on n'a pas réglé. */
export const COULEURS: Record<string, string> = {
  statut: "Par statut du dossier",
  espace: "Par espace",
  usager: "Par type d'usager",
};
export const COULEUR_PAR_DEFAUT = "statut";

export type Couleur = keyof typeof COULEURS;

export function lireCouleur(v: string | undefined): Couleur {
  return v && v in COULEURS ? (v as Couleur) : COULEUR_PAR_DEFAUT;
}

/** La couleur CSS du liseré d'un créneau selon le mode : couleur de l'espace, ou variable de teinte. */
export function couleurEvt(
  mode: Couleur,
  e: { status: string; typeUsager: string | null },
  espace: { color: string } | undefined,
): string | undefined {
  if (mode === "statut") {
    const s = RESERVATION_STATUS[e.status as ReservationStatus];
    return s ? `var(--${s.teinte}-text)` : undefined;
  }
  if (mode === "usager") {
    const teinte = ORGANISATION_TYPE_TEINTES[e.typeUsager ?? "particulier"] ?? "slate";
    return `var(--${teinte}-text)`;
  }
  return espace?.color;
}

/**
 * Le fond d'une vignette, assorti à son liseré : la teinte claire de la pastille du statut ou du
 * type d'usager, pour que la couleur se lise de loin. Rien en mode « par espace » : la couleur
 * d'un espace est libre et n'a pas de version claire, la vignette y garde son fond gris.
 */
export function fondEvt(liseré: string | undefined): string | undefined {
  const m = liseré ? /^var\(--([a-z]+)-text\)$/.exec(liseré) : null;
  return m ? `var(--${m[1]}-dim)` : undefined;
}

/** La légende du mode : libellé → couleur CSS. */
/**
 * La date avant laquelle les créneaux d'un dossier archivé ne se voient plus au planning :
 * `annees` années avant maintenant. Null quand le réglage vaut 0 : aucun dossier archivé.
 */
export function seuilArchives(annees: number, maintenant: Date): Date | null {
  if (!(annees > 0)) return null;
  const d = new Date(maintenant);
  d.setUTCFullYear(d.getUTCFullYear() - Math.floor(annees));
  return d;
}

/** Les statuts d'une demande dont la décision reste à prendre : liseré en pointillés au planning. */
export const STATUTS_ATTENTE: readonly string[] = ["a_traiter", "en_traitement"];

/**
 * Les teintes de la légende : libellé, couleur et, par statut, si la vignette est en pointillés
 * (demande dont la décision reste à prendre).
 */
export function legende(
  mode: Couleur,
  suivi: Suivi = SANS_SUIVI,
): [libelle: string, couleur: string, attente?: boolean][] {
  if (mode === "statut")
    return (
      Object.entries(RESERVATION_STATUS) as [
        ReservationStatus,
        { label: string; teinte: string; actif: boolean },
      ][]
    )
      .filter(([k]) => STATUTS_PLANNING.includes(k))
      .map(([k, v]) => [
        statutAgent(k, suivi).label,
        `var(--${v.teinte}-text)`,
        STATUTS_ATTENTE.includes(k),
      ]);
  if (mode === "usager")
    return Object.entries(ORGANISATION_TYPE_TEINTES).map(([k, t]) => [
      LIBELLES_TYPES[k] ?? k,
      `var(--${t}-text)`,
    ]);
  return [];
}

const LIBELLES_TYPES: Record<string, string> = {
  association: "Association",
  entreprise: "Entreprise",
  particulier: "Particulier",
  service_interne: "Service de la collectivité",
  collectivite: "Autre collectivité",
  autre: "Autre",
};

// ── Regroupement des espaces ──

export const GROUPES: Record<string, string> = {
  "": "Sans regroupement",
  site: "Par site",
  secteur: "Par secteur",
};

export type Groupe = "" | "site" | "secteur";

export function lireGroupe(v: string | undefined): Groupe {
  return v === "site" || v === "secteur" ? v : "";
}

export type GroupeEspaces<T> = { cle: string; titre: string; espaces: T[] };

/**
 * Les espaces répartis en groupes, l'ordre reçu étant conservé dans chaque groupe : par site
 * (dans l'ordre où les sites apparaissent) ou par secteur (salles, puis sports). Sans
 * regroupement, un seul groupe sans titre.
 */
export function grouperEspaces<
  T extends { siteId: number; secteur: string; site: { name: string } },
>(espaces: readonly T[], mode: Groupe): GroupeEspaces<T>[] {
  if (mode === "") return [{ cle: "", titre: "", espaces: [...espaces] }];
  const groupes = new Map<string, GroupeEspaces<T>>();
  for (const e of espaces) {
    const cle = mode === "site" ? String(e.siteId) : e.secteur;
    const titre = mode === "site" ? e.site.name : (SECTEURS[e.secteur]?.label ?? e.secteur);
    const g = groupes.get(cle) ?? { cle, titre, espaces: [] };
    g.espaces.push(e);
    groupes.set(cle, g);
  }
  const liste = [...groupes.values()];
  if (mode === "secteur") {
    const ordre = Object.keys(SECTEURS);
    const rang = (c: string) => (ordre.includes(c) ? ordre.indexOf(c) : ordre.length);
    liste.sort((a, b) => rang(a.cle) - rang(b.cle));
  }
  return liste;
}

// ── Filtres des créneaux ──

/**
 * Les filtres qui masquent des créneaux sans toucher à la grille : statut du dossier, type
 * d'usager, recherche sur l'usager, le titre ou le numéro. Aucun choix = tout est affiché ;
 * les blocages restent toujours visibles.
 */
export type FiltresEvts = {
  statuts: ReservationStatus[];
  types: string[];
  q: string;
  /** Services des dossiers (module Circuits et services) ; absent ou vide = tous. */
  services?: number[];
};

function valeurs(brut: string | string[] | undefined): string[] {
  const liste = Array.isArray(brut) ? brut : brut ? [brut] : [];
  return [...new Set(liste.map((v) => v.trim()).filter(Boolean))];
}

function premiere(brut: string | string[] | undefined): string {
  return ((Array.isArray(brut) ? brut[0] : brut) ?? "").trim();
}

/** Les filtres lus dans l'URL (?statut=…&type=…&q=…), valeurs inconnues écartées. */
export function lireFiltresEvts(params: {
  statut?: string | string[];
  type?: string | string[];
  q?: string | string[];
  service?: string | string[];
}): FiltresEvts {
  const services = valeurs(params.service)
    .filter((v) => /^[1-9]\d*$/.test(v))
    .map(Number);
  return {
    ...(services.length ? { services } : {}),
    statuts: STATUTS_PLANNING.filter((s) => valeurs(params.statut).includes(s)),
    types: valeurs(params.type).filter((t) => t in ORGANISATION_TYPES),
    q: premiere(params.q).slice(0, 80),
  };
}

/** Le secteur demandé (?secteur=sport) ; « » = tous. */
export function lireSecteur(brut: string | string[] | undefined): string {
  const s = premiere(brut);
  return s in SECTEURS ? s : "";
}

export function nbFiltresEvts(f: FiltresEvts): number {
  return (
    (f.statuts.length ? 1 : 0) +
    (f.types.length ? 1 : 0) +
    (f.q ? 1 : 0) +
    (f.services?.length ? 1 : 0)
  );
}

const sansAccent = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * Les créneaux retenus par les filtres. Un dossier sans organisation est celui d'un particulier ;
 * la recherche ignore la casse et les accents, tous ses mots doivent être trouvés.
 */
export function filtrerEvts<
  T extends {
    status: string;
    typeUsager: string | null;
    qui: string;
    titre: string;
    numero: string;
    serviceId?: number | null;
  },
>(evts: readonly T[], f: FiltresEvts): T[] {
  const mots = sansAccent(f.q).split(/\s+/).filter(Boolean);
  return evts.filter((e) => {
    if (f.statuts.length && !f.statuts.includes(e.status as ReservationStatus)) return false;
    if (f.types.length && !f.types.includes(e.typeUsager ?? "particulier")) return false;
    if (f.services?.length && !(e.serviceId && f.services.includes(e.serviceId))) return false;
    if (mots.length) {
      const texte = sansAccent(`${e.qui} ${e.titre} ${e.numero}`);
      if (!mots.every((m) => texte.includes(m))) return false;
    }
    return true;
  });
}

/** Les filtres en clair, pour l'écran et le sous-titre du PDF ; « » sans filtre. */
export function resumeFiltres(
  f: FiltresEvts,
  secteur = "",
  /** Les noms des services, pour dire le filtre en clair. */
  services: readonly [string, string][] = [],
  /** Signature et paiements suivis : le mot des statuts « Acceptée » et « Signée » en dépend. */
  suivi: Suivi = SANS_SUIVI,
): string {
  const parts: string[] = [];
  if (secteur && SECTEURS[secteur]) parts.push(`Secteur : ${SECTEURS[secteur].label}`);
  if (f.statuts.length)
    parts.push(`Statut : ${f.statuts.map((s) => statutAgent(s, suivi).label).join(", ")}`);
  if (f.types.length)
    parts.push(`Usagers : ${f.types.map((t) => ORGANISATION_TYPES[t] ?? t).join(", ")}`);
  if (f.services?.length) {
    const noms = new Map(services);
    parts.push(
      `Service : ${f.services.map((id) => noms.get(String(id)) ?? `n° ${id}`).join(", ")}`,
    );
  }
  if (f.q) parts.push(`Recherche : « ${f.q} »`);
  return parts.join(" · ");
}

// ── Vues enregistrées ──

export type VueEnregistree = { nom: string; qs: string };

export const MAX_VUES = 12;
const CLE_PREFS = "planning_vues";

/** Les vues de l'agent, lues dans ses préférences de listes (JSON). */
export function lireVuesEnregistrees(listPrefs: string | null): VueEnregistree[] {
  try {
    const prefs = listPrefs ? (JSON.parse(listPrefs) as Record<string, unknown>) : {};
    const brut = prefs[CLE_PREFS];
    const liste = typeof brut === "string" ? (JSON.parse(brut) as unknown) : brut;
    if (!Array.isArray(liste)) return [];
    return liste
      .filter(
        (v): v is VueEnregistree =>
          Boolean(v) && typeof v.nom === "string" && typeof v.qs === "string",
      )
      .map((v) => ({ nom: v.nom.slice(0, 60), qs: v.qs.slice(0, 1000) }));
  } catch {
    return [];
  }
}

/** Ajoute (ou remplace, à nom égal) une vue ; au plus MAX_VUES. */
export function ajouterVue(
  vues: readonly VueEnregistree[],
  nom: string,
  qs: string,
): VueEnregistree[] | string {
  const n = nom.trim().slice(0, 60);
  if (!n) return "Donnez un nom à la vue.";
  const sans = vues.filter((v) => v.nom.toLowerCase() !== n.toLowerCase());
  if (sans.length >= MAX_VUES)
    return `Au plus ${MAX_VUES} vues enregistrées : supprimez-en une d'abord.`;
  return [...sans, { nom: n, qs: qs.replace(/^\?/, "").slice(0, 1000) }].sort((a, b) =>
    a.nom.localeCompare(b.nom, "fr"),
  );
}

export function retirerVue(vues: readonly VueEnregistree[], nom: string): VueEnregistree[] {
  return vues.filter((v) => v.nom.toLowerCase() !== nom.trim().toLowerCase());
}

/** Les préférences de listes mises à jour avec ces vues (les autres clés sont gardées). */
export function ecrireVuesEnregistrees(
  listPrefs: string | null,
  vues: readonly VueEnregistree[],
): string {
  let prefs: Record<string, unknown> = {};
  try {
    prefs = listPrefs ? (JSON.parse(listPrefs) as Record<string, unknown>) : {};
  } catch {
    prefs = {};
  }
  if (vues.length) prefs[CLE_PREFS] = vues;
  else delete prefs[CLE_PREFS];
  return JSON.stringify(prefs);
}

/**
 * Les filtres de la vue courante à mémoriser : tout sauf les dates (`date`, et `au` d'une liste en
 * dates libres), pour que la vue reste « d'aujourd'hui ».
 */
export function qsVue(search: URLSearchParams): string {
  const p = new URLSearchParams();
  for (const [k, v] of search) if (k !== "date" && k !== "au" && v !== "") p.append(k, v);
  return p.toString();
}

// ── Glisser-déposer ──

export type Depot = { jour: string; espaceId: number; heure?: string | null };

/**
 * Le nouvel horaire d'un créneau déposé sur une case : même espace obligatoire ; sur une case
 * jour, les heures murales sont conservées ; sur une case heure (vue jour), le début prend
 * l'heure de la case et la durée est conservée. null = dépôt refusé ou sans effet.
 */
export function deplacementDepuisDepot(
  e: Intervalle & { espaceId: number },
  cible: Depot,
): { date: string; heure_debut: string; heure_fin: string } | null {
  if (cible.espaceId !== e.espaceId) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cible.jour)) return null;
  const debut = toParisWall(e.startAt);
  const dureeMin = Math.round((e.endAt.getTime() - e.startAt.getTime()) / 60_000);
  let debutMin = debut.min;
  if (cible.heure) {
    const m = /^(\d{2}):(\d{2})$/.exec(cible.heure);
    if (!m) return null;
    debutMin = Number(m[1]) * 60 + Number(m[2]);
  }
  const finMin = debutMin + dureeMin;
  const jourActuel = parisParts(e.startAt).dateKey;
  if (jourActuel === cible.jour && debutMin === debut.min) return null;
  return { date: cible.jour, heure_debut: hm(debutMin), heure_fin: hm(finMin % 1440) };
}

// ── Blocages longs ──

const JOUR_MS = 86_400_000;

/** Le premier et le dernier jour (heure de Paris) que touche un intervalle. */
export function joursTouches(i: Intervalle): { premier: string; dernier: string } {
  return {
    premier: parisParts(i.startAt).dateKey,
    // Une fin à minuit pile appartient à la veille.
    dernier: parisParts(new Date(Math.max(i.startAt.getTime(), i.endAt.getTime() - 1))).dateKey,
  };
}

/** L'élément prend le jour affiché en entier, de minuit à minuit (heure de Paris). */
export function couvreJour(i: Intervalle, jour: string): boolean {
  const debut = parisMidnight(jour);
  return i.startAt <= debut && i.endAt >= addParisDays(debut, 1);
}

/**
 * Les blocages à montrer un jour donné : quand un espace est bloqué ce jour-là en entier, ses
 * autres blocages du même jour ne s'affichent pas, ils n'apprendraient rien (c'est déjà bloqué).
 * Ceux qui prennent le jour entier restent tous, ainsi que ceux des autres espaces.
 */
export function blocagesAffiches<T extends Intervalle & { espaceId: number }>(
  blocages: T[],
  jour: string,
): T[] {
  const bloques = new Set(blocages.filter((b) => couvreJour(b, jour)).map((b) => b.espaceId));
  return blocages.filter((b) => couvreJour(b, jour) || !bloques.has(b.espaceId));
}

/** Ce qu'un élément occupe du jour affiché : son libellé, et de quel côté il déborde. */
export type PartDuJour = { libelle: string; avant: boolean; apres: boolean };

/**
 * La part d'un élément dans le jour affiché. Dans la journée : ses heures, ou « Toute la journée ».
 * Sur plusieurs jours, le libellé dit jusqu'où il va : « du 09/12/2026 au 08/01/2027 » s'il prend
 * le jour entier, sinon l'heure du jour et la date de l'autre bout. `avant` / `apres` : il a
 * commencé avant ce jour, il se poursuit après.
 */
export function partDuJour(i: Intervalle, jour: string): PartDuJour {
  const { premier, dernier } = joursTouches(i);
  const entier = couvreJour(i, jour);
  const avant = premier < jour;
  const apres = dernier > jour;
  if (!avant && !apres)
    return {
      libelle: entier ? "Toute la journée" : plageHoraire(i.startAt, i.endAt),
      avant,
      apres,
    };
  const du = dateCourte(parisMidnight(premier));
  const au = dateCourte(parisMidnight(dernier));
  const libelle = entier
    ? `du ${du} au ${au}`
    : avant
      ? `depuis le ${du} · jusqu'à ${heure(i.endAt)}`
      : `à partir de ${heure(i.startAt)} · jusqu'au ${au}`;
  return { libelle, avant, apres };
}

/**
 * Un blocage « long » (24 h ou plus : travaux, fermeture annuelle) se dessine en bande continue
 * d'un jour à l'autre, et non en une vignette répétée dans chaque case.
 */
export function blocageLong(b: Intervalle): boolean {
  return b.endAt.getTime() - b.startAt.getTime() >= JOUR_MS;
}

/**
 * Le couloir (rang vertical, 0 en haut) de chaque blocage long, pour que sa bande reste à la même
 * hauteur d'une case à l'autre : deux bandes qui touchent un même jour n'ont pas le même couloir.
 */
export function couloirsBlocages(
  blocages: readonly (Intervalle & { id: number })[],
): Map<number, number> {
  const couloirs = new Map<number, number>();
  const occupeJusquA: string[] = [];
  const tries = [...blocages].sort(
    (a, b) => a.startAt.getTime() - b.startAt.getTime() || a.id - b.id,
  );
  for (const b of tries) {
    const { premier, dernier } = joursTouches(b);
    let k = occupeJusquA.findIndex((fin) => fin < premier);
    if (k < 0) k = occupeJusquA.length;
    occupeJusquA[k] = dernier;
    couloirs.set(b.id, k);
  }
  return couloirs;
}

export type SaisieBlocage = {
  /** Premier et dernier jour, « YYYY-MM-DD » (heure de Paris) ; `au` vide : le même jour. */
  du: string;
  au: string;
  /** « HH:MM » ; ignorées quand le jour correspondant est pris en entier. */
  heureDebut: string;
  heureFin: string;
  /** Le premier jour est bloqué dès minuit. */
  premierJourEntier: boolean;
  /** Le dernier jour est bloqué jusqu'à minuit (il est inclus en entier). */
  dernierJourEntier: boolean;
};

/**
 * La période d'un blocage d'après sa saisie. Chaque extrémité se donne par une heure ou par
 * « journée entière » : le premier jour commence alors à minuit, le dernier s'achève à minuit.
 * Dans une même journée, sans case cochée, une fin avant le début désigne le lendemain (soirée).
 * null : date manquante ou mal formée, heure manquante, ou fin qui ne suit pas le début.
 */
export function periodeBlocage(saisie: SaisieBlocage): Intervalle | null {
  const forme = /^\d{4}-\d{2}-\d{2}$/;
  const du = saisie.du;
  const au = saisie.au || du;
  if (!forme.test(du) || !forme.test(au) || au < du) return null;
  const startAt = saisie.premierJourEntier
    ? parisMidnight(du)
    : parisDateTimeToInstant(du, saisie.heureDebut);
  let endAt = saisie.dernierJourEntier
    ? addParisDays(parisMidnight(au), 1)
    : parisDateTimeToInstant(au, saisie.heureFin);
  if (!startAt || !endAt || Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime()))
    return null;
  const heuresSeules = !saisie.premierJourEntier && !saisie.dernierJourEntier;
  if (heuresSeules && au === du && endAt <= startAt) endAt = addParisDays(endAt, 1);
  return endAt > startAt ? { startAt, endAt } : null;
}

/**
 * La saisie qui redonne un blocage posé (l'inverse de `periodeBlocage`), pour le modifier : une
 * extrémité à minuit se lit « jour entier » (le dernier jour est alors la veille de la fin), et
 * garde l'heure proposée par défaut au cas où l'on décoche la case.
 */
export function saisieDeBlocage(i: Intervalle): SaisieBlocage {
  const premierJourEntier = parisParts(i.startAt).min === 0;
  const dernierJourEntier = parisParts(i.endAt).min === 0;
  const hm = (d: Date) => {
    const m = parisParts(d).min;
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  };
  return {
    du: parisParts(i.startAt).dateKey,
    au: parisParts(dernierJourEntier ? new Date(i.endAt.getTime() - 1) : i.endAt).dateKey,
    heureDebut: premierJourEntier ? "08:00" : hm(i.startAt),
    heureFin: dernierJourEntier ? "22:00" : hm(i.endAt),
    premierJourEntier,
    dernierJourEntier,
  };
}

/** Une période de minuit à minuit (heure de Paris) : elle se lit en jours, sans heures. */
export function enJourneesEntieres(i: Intervalle): boolean {
  return i.endAt > i.startAt && parisParts(i.startAt).min === 0 && parisParts(i.endAt).min === 0;
}

export type SegmentBande = {
  /** Le blocage commence ce jour-là : bord gauche arrondi. */
  debut: boolean;
  /** Il s'achève ce jour-là : bord droit arrondi. */
  fin: boolean;
  /** La case porte le texte : premier jour du blocage, ou premier jour de la rangée affichée. */
  etiquette: boolean;
  /** Le nombre de cases de la rangée que la bande couvre à partir de celle-ci (largeur du texte). */
  jours: number;
};

/**
 * Le morceau de bande d'un blocage dans la case `jour` ; null s'il ne touche pas ce jour.
 * `rangee` : les jours affichés côte à côte (la semaine, ou une semaine de la vue Mois).
 */
export function segmentBande(
  b: Intervalle,
  jour: string,
  rangee: readonly string[],
): SegmentBande | null {
  const { premier, dernier } = joursTouches(b);
  if (jour < premier || jour > dernier) return null;
  return {
    debut: jour === premier,
    fin: jour === dernier,
    etiquette: jour === premier || jour === rangee[0],
    jours: Math.max(1, rangee.filter((j) => j >= jour && j <= dernier).length),
  };
}

// ── Vue liste ──

export type LigneListe = {
  cle: string;
  startAt: Date;
  endAt: Date;
  espaceId: number;
  genre: "reservation" | "blocage";
  titre: string;
  qui: string;
  status: string | null;
  /** Montant et acompte du dossier (0 pour un blocage) : le mot d'un dossier signé en dépend. */
  montantTtc: number;
  acompte: number;
  reservationId: number | null;
  numero: string | null;
  /** Type de l'organisation ; null pour un particulier sans organisation et pour un blocage. */
  typeUsager: string | null;
};

/** Créneaux et blocages fondus en une liste chronologique. */
export function lignesListe(
  creneaux: readonly {
    id: number;
    reservationId: number;
    numero: string;
    titre: string;
    status: string;
    montantTtc?: number;
    acompte?: number;
    qui: string;
    typeUsager?: string | null;
    espaceId: number;
    startAt: Date;
    endAt: Date;
  }[],
  blocages: readonly {
    id: number;
    espaceId: number;
    startAt: Date;
    endAt: Date;
    motif: string | null;
  }[],
): LigneListe[] {
  const l: LigneListe[] = [
    ...creneaux.map((c) => ({
      cle: `c${c.id}`,
      startAt: c.startAt,
      endAt: c.endAt,
      espaceId: c.espaceId,
      genre: "reservation" as const,
      titre: c.titre,
      qui: c.qui,
      status: c.status,
      montantTtc: c.montantTtc ?? 0,
      acompte: c.acompte ?? 0,
      reservationId: c.reservationId,
      numero: c.numero,
      typeUsager: c.typeUsager ?? null,
    })),
    ...blocages.map((b) => ({
      cle: `b${b.id}`,
      startAt: b.startAt,
      endAt: b.endAt,
      espaceId: b.espaceId,
      genre: "blocage" as const,
      titre: b.motif || "Indisponible",
      qui: "",
      status: null,
      montantTtc: 0,
      acompte: 0,
      reservationId: null,
      numero: null,
      typeUsager: null,
    })),
  ];
  return l.sort((a, b) => a.startAt.getTime() - b.startAt.getTime() || a.espaceId - b.espaceId);
}

// ── Export ──

export type LigneExport = {
  /** Le jour de début, à minuit UTC de sa date de Paris : une vraie date de tableur. */
  date: Date;
  debut: string;
  fin: string;
  /** Le jour de fin quand le créneau déborde sur un autre jour ; sinon null. */
  jusquau: Date | null;
  site: string;
  espace: string;
  objet: string;
  dossier: string;
  usager: string;
  typeUsager: string;
  statut: string;
};

const jourUtc = (d: Date) => {
  const w = toParisWall(d);
  return new Date(Date.UTC(w.y, w.mo - 1, w.da));
};

/** Les lignes du classeur : celles de la vue liste, en clair, une par créneau ou blocage. */
export function lignesExport(
  lignes: readonly LigneListe[],
  espaces: ReadonlyMap<number, { name: string; site: string }>,
  suivi: Suivi = SANS_SUIVI,
): LigneExport[] {
  return lignes.map((l) => {
    // Une fin à minuit pile appartient au jour qui s'achève, pas au suivant.
    const finJour = jourUtc(new Date(l.endAt.getTime() - 1));
    const date = jourUtc(l.startAt);
    const resa = l.genre === "reservation";
    return {
      date,
      // Blocage : un jour pris en entier (extrémité à minuit) n'a pas d'heure.
      debut: !resa && toParisWall(l.startAt).min === 0 ? "" : hm(toParisWall(l.startAt).min),
      fin: !resa && toParisWall(l.endAt).min === 0 ? "" : hm(toParisWall(l.endAt).min),
      jusquau: finJour.getTime() === date.getTime() ? null : finJour,
      site: espaces.get(l.espaceId)?.site ?? "",
      espace: espaces.get(l.espaceId)?.name ?? "",
      objet: l.titre,
      dossier: l.numero ?? "",
      usager: l.qui,
      typeUsager: resa ? (ORGANISATION_TYPES[l.typeUsager ?? "particulier"] ?? "") : "",
      statut: l.status
        ? l.status in RESERVATION_STATUS
          ? statutAgent(l.status as ReservationStatus, suivi, l).label
          : l.status
        : "Bloqué",
    };
  });
}

/**
 * Ce que la pastille du titre signale sur la période affichée : les jours fériés puis les vacances
 * scolaires qui tombent sur l'un de ses jours, chacun cité une fois. Vide : pas de pastille.
 */
export function mentionsPeriode(
  jours: readonly string[],
  feries: Readonly<Record<string, string | undefined>>,
  vacances: Readonly<Record<string, string | undefined>>,
): string[] {
  const de = (source: Readonly<Record<string, string | undefined>>) =>
    jours.map((j) => source[j]).filter((x): x is string => Boolean(x));
  return [...new Set([...de(feries), ...de(vacances)])];
}
