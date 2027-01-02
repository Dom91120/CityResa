/**
 * Le workflow d'un circuit de réservation : ses STATUTS, ses PASSAGES et la NAISSANCE de ses
 * dossiers, décrits par le circuit lui-même (cahier des charges § 9, « Workflow libre », lot 1).
 * Règles pures.
 *
 * Un statut est libre (clé, nom, couleur, aide) mais appartient à une FAMILLE, parmi celles que
 * l'application sait traiter : c'est la famille qui dit si le créneau est occupé, si l'on peut
 * facturer, si le dossier est clos. Un statut d'ATTENTE se rattache à un statut principal : le
 * dossier n'a pas avancé, il attend quelqu'un (« Complément demandé » attend l'usager).
 *
 * Lot 1 : le modèle, la conversion des parcours existants et leur enregistrement. Le moteur
 * exécute encore le `Parcours` (`parcoursDeWorkflow`) : un workflow qui emploie d'autres statuts
 * que ceux du socle se lit et se contrôle, mais ne s'exécute pas encore (lots 2 et 3).
 */
import { RESERVATION_STATUS, type ReservationStatus, TRANSITIONS } from "@/lib/constantes";
import { DEPARTS, type Parcours, STATUTS_COMMUNS, statutsDe } from "@/lib/parcours-circuit";

/**
 * Les familles de statuts : une par statut principal du socle. « Complément demandé » n'en est
 * pas une : c'est une attente de la famille « À traiter ».
 */
export type Famille = Exclude<ReservationStatus, "en_traitement">;

export const FAMILLES: Record<Famille, { label: string; aide: string }> = {
  a_traiter: {
    label: "En instruction",
    aide: "La demande attend une décision : le créneau est retenu, rien n'est dû.",
  },
  acceptee: {
    label: "Acceptée",
    aide: "La demande est approuvée : le créneau est acquis, la convention reste à signer.",
  },
  a_regler: {
    label: "Paiement attendu",
    aide: "L'accord est acquis : le dossier attend un règlement pour être confirmé.",
  },
  confirmee: { label: "Confirmée", aide: "Tout est en ordre : l'espace est réservé." },
  terminee: { label: "Terminée", aide: "L'événement a eu lieu : le créneau n'occupe plus rien." },
  refusee: { label: "Refusée", aide: "La demande est déclinée : ses créneaux sont libérés." },
  annulee: { label: "Annulée", aide: "La réservation est annulée : ses créneaux sont libérés." },
  archivee: { label: "Archivée", aide: "Le dossier est clos : plus rien ne s'y passe." },
};

export function estFamille(v: unknown): v is Famille {
  return typeof v === "string" && v in FAMILLES;
}

/** Qui un statut d'attente fait attendre. */
export const ATTENDUS = {
  usager: "l'usager",
  service: "un service de la collectivité",
  tiers: "un tiers",
} as const;
export type Attendu = keyof typeof ATTENDUS;

/** Les couleurs qu'un statut peut prendre : celles des pastilles de l'application. */
export const TEINTES_STATUT = [
  "amber",
  "sky",
  "azur",
  "rose",
  "violet",
  "emerald",
  "slate",
  "red",
] as const;

export type StatutWorkflow = {
  /** L'identifiant du statut, tel qu'il s'enregistre sur le dossier. */
  cle: string;
  label: string;
  /** Le mot court des pastilles étroites. */
  court?: string;
  teinte: string;
  aide: string;
  famille: Famille;
  /** Statut d'attente : derrière quel statut principal il se lit, et qui est attendu. */
  attente?: { de: string; qui: Attendu };
};

export type PassageWorkflow = { de: string; vers: string };

export type Workflow = {
  /**
   * Où naît une demande : sur un espace qui demande une validation, et sur les autres. Les deux
   * sont égaux quand le circuit impose la naissance.
   */
  naissance: { validation: string; sinon: string };
  statuts: StatutWorkflow[];
  passages: PassageWorkflow[];
};

// Seize caractères au plus : la largeur de la colonne `status` d'une réservation.
const CLE = /^[a-z][a-z0-9_]{1,15}$/;

/** Les neuf statuts du socle, tels qu'un circuit les décrit. */
export const STATUTS_SOCLE: readonly StatutWorkflow[] = STATUTS_COMMUNS.map((cle) => {
  const s = RESERVATION_STATUS[cle];
  return {
    cle,
    label: s.label,
    ...(s.court ? { court: s.court } : {}),
    teinte: s.teinte,
    aide: s.aide,
    famille: cle === "en_traitement" ? "a_traiter" : cle,
    ...(cle === "en_traitement" ? { attente: { de: "a_traiter", qui: "usager" as const } } : {}),
  };
});

function estSocle(cle: string): cle is ReservationStatus {
  return cle in RESERVATION_STATUS;
}

/** Le workflow que décrit un parcours : ses statuts du socle, ses passages, sa naissance. */
export function workflowDeParcours(p: Parcours): Workflow {
  const gardes = new Set<string>(statutsDe(p));
  const passages: PassageWorkflow[] = [];
  for (const de of STATUTS_COMMUNS)
    for (const vers of p.passages[de] ?? []) passages.push({ de, vers });
  return {
    naissance: p.depart
      ? { validation: p.depart, sinon: p.depart }
      : { validation: "a_traiter", sinon: "confirmee" },
    statuts: STATUTS_SOCLE.filter((s) => gardes.has(s.cle)).map((s) => ({ ...s })),
    passages,
  };
}

/**
 * Le parcours qu'exécute le moteur pour ce workflow, ou `null` s'il ne sait pas encore
 * l'exécuter : un statut hors du socle, ou rangé dans une autre famille que la sienne, un
 * passage que l'application ne connaît pas, une naissance qu'un parcours ne sait pas dire.
 */
export function parcoursDeWorkflow(w: Workflow): Parcours | null {
  for (const s of w.statuts) {
    const socle = STATUTS_SOCLE.find((x) => x.cle === s.cle);
    if (!socle || socle.famille !== s.famille) return null;
    if ((socle.attente?.de ?? null) !== (s.attente?.de ?? null)) return null;
  }
  const passages: Parcours["passages"] = {};
  for (const s of w.statuts) if (estSocle(s.cle)) passages[s.cle] = [];
  for (const { de, vers } of w.passages) {
    if (!estSocle(de) || !estSocle(vers) || !TRANSITIONS[de].includes(vers)) return null;
    if (!passages[de] || !passages[vers]) return null;
    passages[de]?.push(vers);
  }
  // Dans l'ordre d'origine : celui des boutons et des listes.
  for (const de of Object.keys(passages) as ReservationStatus[])
    passages[de] = TRANSITIONS[de].filter((v) => passages[de]?.includes(v));
  const { validation, sinon } = w.naissance;
  if (validation === "a_traiter" && sinon === "confirmee") return { passages };
  if (validation === sinon && estSocle(validation) && DEPARTS.includes(validation))
    return { depart: validation, passages };
  return null;
}

/**
 * Lit un workflow enregistré ou importé. Écarte ce qui est illisible (statut sans clé valide,
 * famille inconnue, passage vers un statut absent) ; rend `null` si rien d'utilisable n'est
 * décrit. La cohérence de l'ensemble se vérifie à part (`controlerWorkflow`).
 */
export function lireWorkflow(brut: unknown): Workflow | null {
  if (!brut || typeof brut !== "object") return null;
  const b = brut as { naissance?: unknown; statuts?: unknown; passages?: unknown };
  if (!Array.isArray(b.statuts)) return null;
  const statuts: StatutWorkflow[] = [];
  for (const x of b.statuts as Record<string, unknown>[]) {
    const cle = String(x?.cle ?? "");
    const label = String(x?.label ?? "")
      .trim()
      .slice(0, 40);
    if (!CLE.test(cle) || !label || !estFamille(x.famille)) continue;
    if (statuts.some((s) => s.cle === cle)) continue;
    const court = String(x.court ?? "")
      .trim()
      .slice(0, 20);
    const teinte = String(x.teinte ?? "");
    const a = x.attente as { de?: unknown; qui?: unknown } | null | undefined;
    statuts.push({
      cle,
      label,
      ...(court ? { court } : {}),
      teinte: (TEINTES_STATUT as readonly string[]).includes(teinte) ? teinte : "slate",
      aide: String(x.aide ?? "")
        .trim()
        .slice(0, 200),
      famille: x.famille,
      ...(a && typeof a.de === "string" && typeof a.qui === "string" && a.qui in ATTENDUS
        ? { attente: { de: a.de, qui: a.qui as Attendu } }
        : {}),
    });
  }
  if (!statuts.length) return null;
  const connus = new Set(statuts.map((s) => s.cle));
  const passages: PassageWorkflow[] = [];
  for (const x of Array.isArray(b.passages) ? (b.passages as Record<string, unknown>[]) : []) {
    const de = String(x?.de ?? "");
    const vers = String(x?.vers ?? "");
    if (!connus.has(de) || !connus.has(vers) || de === vers) continue;
    if (passages.some((p) => p.de === de && p.vers === vers)) continue;
    passages.push({ de, vers });
  }
  const n = (b.naissance ?? {}) as { validation?: unknown; sinon?: unknown };
  const validation = String(n.validation ?? "");
  const sinon = String(n.sinon ?? "");
  if (!connus.has(validation) || !connus.has(sinon)) return null;
  return { naissance: { validation, sinon }, statuts, passages };
}

/** Les statuts que l'on peut atteindre depuis `depuis`, eux compris. */
function atteignables(w: Workflow, depuis: readonly string[]): Set<string> {
  const vus = new Set<string>(depuis);
  const file = [...depuis];
  while (file.length) {
    const de = file.pop();
    for (const p of w.passages)
      if (p.de === de && !vus.has(p.vers)) {
        vus.add(p.vers);
        file.push(p.vers);
      }
  }
  return vus;
}

/**
 * Ce qui empêche de mettre un workflow en service (liste vide : il est cohérent). Un dossier
 * doit pouvoir naître, atteindre chaque statut, et toujours finir dans un statut archivé ; une
 * attente se rattache à un statut principal de sa famille, d'où l'on y va et où l'on revient.
 */
export function controlerWorkflow(w: Workflow): string[] {
  const erreurs: string[] = [];
  const par = new Map(w.statuts.map((s) => [s.cle, s]));
  const nom = (cle: string) => `« ${par.get(cle)?.label ?? cle} »`;
  if (!w.statuts.some((s) => s.famille === "archivee"))
    erreurs.push("Aucun statut ne clôt le dossier : il en faut un de la famille « Archivée ».");
  for (const cle of new Set([w.naissance.validation, w.naissance.sinon])) {
    const s = par.get(cle);
    if (!s) erreurs.push(`Le statut de naissance « ${cle} » n'existe pas dans ce circuit.`);
    else if (s.attente || (s.famille !== "a_traiter" && s.famille !== "confirmee"))
      erreurs.push(
        `Un dossier ne peut pas naître au statut ${nom(cle)} : il naît en instruction ou confirmé.`,
      );
  }
  for (const s of w.statuts) {
    if (!s.attente) continue;
    const parent = par.get(s.attente.de);
    if (!parent || parent.attente)
      erreurs.push(`L'attente ${nom(s.cle)} ne se rattache à aucun statut principal.`);
    else if (parent.famille !== s.famille)
      erreurs.push(`L'attente ${nom(s.cle)} n'est pas de la famille de ${nom(parent.cle)}.`);
    else if (
      !w.passages.some((p) => p.de === parent.cle && p.vers === s.cle) ||
      !w.passages.some((p) => p.de === s.cle && p.vers === parent.cle)
    )
      erreurs.push(
        `L'attente ${nom(s.cle)} doit se prendre depuis ${nom(parent.cle)} et y ramener.`,
      );
  }
  for (const s of w.statuts)
    if (s.famille === "archivee" && w.passages.some((p) => p.de === s.cle))
      erreurs.push(`Le statut ${nom(s.cle)} clôt le dossier : aucun passage ne peut en partir.`);
  if (erreurs.length) return erreurs;
  // Né confirmé d'office, un dossier ne traverse pas l'instruction : ces statuts restent au
  // circuit (un contrôle préalable y renvoie le dossier) sans qu'un passage ait à y mener.
  const instruit = par.get(w.naissance.validation)?.famille === "a_traiter";
  const depuisNaissance = atteignables(w, [w.naissance.validation, w.naissance.sinon]);
  for (const s of w.statuts) {
    if (!depuisNaissance.has(s.cle)) {
      if (instruit) erreurs.push(`Aucun passage ne mène au statut ${nom(s.cle)}.`);
    } else if (
      s.famille !== "archivee" &&
      ![...atteignables(w, [s.cle])].some((c) => par.get(c)?.famille === "archivee")
    )
      erreurs.push(`Un dossier au statut ${nom(s.cle)} ne pourrait jamais être archivé.`);
  }
  return erreurs;
}

/** Deux workflows décrivent-ils la même chose (ordre des statuts et des passages indifférent) ? */
export function memeWorkflow(a: Workflow, b: Workflow): boolean {
  const trie = (w: Workflow) =>
    JSON.stringify({
      n: [w.naissance.validation, w.naissance.sinon],
      s: [...w.statuts]
        .map((s) => [s.cle, s.label, s.court ?? "", s.teinte, s.aide, s.famille, s.attente ?? null])
        .sort((x, y) => String(x[0]).localeCompare(String(y[0]))),
      p: w.passages.map((p) => `${p.de}>${p.vers}`).sort(),
    });
  return trie(a) === trie(b);
}

// ── Le workflow d'un dossier : ce que le moteur y lit (lot 2) ──

/** Le workflow du cycle d'origine : celui d'un dossier sans circuit. */
export const WORKFLOW_ORIGINE: Workflow = workflowDeParcours({
  passages: Object.fromEntries(STATUTS_COMMUNS.map((s) => [s, [...TRANSITIONS[s]]])),
});

/**
 * Un statut tel que le workflow le décrit. Un dossier peut porter un statut du socle que son
 * circuit ne décrit pas (l'attente d'un paiement sur un circuit sans signature, un dossier
 * arrivé d'une autre version) : il se lit alors dans le socle.
 */
export function statutDe(w: Workflow, cle: string): StatutWorkflow | null {
  return w.statuts.find((s) => s.cle === cle) ?? STATUTS_SOCLE.find((s) => s.cle === cle) ?? null;
}

/** La famille d'un statut : ce que l'application sait en faire. */
export function familleDe(w: Workflow, cle: string): Famille | null {
  return statutDe(w, cle)?.famille ?? null;
}

/** Le statut derrière lequel se lit une attente, ou le statut lui-même. */
export function principalDe(w: Workflow, cle: string): string {
  return statutDe(w, cle)?.attente?.de ?? cle;
}

/** Les statuts que le workflow permet d'atteindre depuis `cle`, dans l'ordre du circuit. */
export function passagesDe(w: Workflow, cle: string): string[] {
  return w.passages.filter((p) => p.de === cle).map((p) => p.vers);
}

export function passagePermis(w: Workflow, de: string, vers: string): boolean {
  return w.passages.some((p) => p.de === de && p.vers === vers);
}

/**
 * Le workflow fait-il signer une convention : un dossier accepté peut-il y attendre son
 * paiement (famille « Paiement attendu », atteinte par la signature) ?
 */
export function faitSigner(w: Workflow): boolean {
  return w.passages.some(
    (p) => familleDe(w, p.de) === "acceptee" && familleDe(w, p.vers) === "a_regler",
  );
}

/**
 * Les passages ouverts à un dossier : ceux de son workflow depuis son statut. Un statut de la
 * famille « Paiement attendu » demande en plus que la signature des conventions soit suivie.
 * L'attente d'un paiement se quitte toujours, même quand le circuit ne la décrit pas : par le
 * règlement, qui confirme, ou par une annulation.
 */
export function passagesOuverts(w: Workflow, statut: string, signatureSuivie: boolean): string[] {
  const decrits = passagesDe(w, statut);
  const de =
    !decrits.length && familleDe(w, statut) === "a_regler"
      ? (["confirmee", "annulee"] as const).map((f) => statutDeFamille(w, f))
      : decrits;
  return de.filter((s) => familleDe(w, s) !== "a_regler" || signatureSuivie);
}

/**
 * Le statut principal d'une famille dans ce workflow : de préférence celui où mène un passage
 * depuis `depuis`, sinon le premier décrit, sinon celui du socle.
 */
export function statutDeFamille(w: Workflow, famille: Famille, depuis?: string): string {
  const candidats = w.statuts.filter((s) => s.famille === famille && !s.attente);
  const voisin = depuis ? candidats.find((s) => passagePermis(w, depuis, s.cle)) : undefined;
  return (voisin ?? candidats[0])?.cle ?? famille;
}

/**
 * Le statut que prend réellement le dossier quand on lui demande `voulu`. Là où la signature
 * n'est pas suivie (module éteint, ou workflow qui ne fait pas signer), une acceptation confirme
 * d'emblée. Exception, sur un workflow sans signature : un dossier dont l'acompte est attendu
 * ne se confirme qu'à son règlement, et prend le statut de la famille « Paiement attendu ».
 */
export function statutEffectif(
  w: Workflow,
  voulu: string,
  signatureSuivie: boolean,
  attendAcompte = false,
): string {
  const famille = familleDe(w, voulu);
  if (!faitSigner(w) && (famille === "acceptee" || famille === "a_regler"))
    return statutDeFamille(w, attendAcompte ? "a_regler" : "confirmee", voulu);
  if (famille === "acceptee" && !signatureSuivie) return statutDeFamille(w, "confirmee", voulu);
  return voulu;
}

/** Pourquoi un passage est refusé, en clair. */
export function refusDePassage(w: Workflow, de: string, vers: string): string {
  const nom = (cle: string) => `« ${statutDe(w, cle)?.label ?? cle} »`;
  if (!w.statuts.some((s) => s.cle === vers))
    return `Le circuit de ce dossier ne prévoit pas le statut ${nom(vers)}.`;
  return `Passage de ${nom(de)} à ${nom(vers)} impossible.`;
}

// ── La frise d'un dossier, construite à partir de son circuit ──

/** Un jalon de la frise : son nom, et les statuts pendant lesquels le dossier s'y trouve. */
export type Jalon = { cle: string; label: string; statuts: string[] };

/** L'ordre des familles le long d'un dossier qui aboutit ; un refus ou une annulation en sort. */
const RANG: Record<Famille, number> = {
  a_traiter: 0,
  acceptee: 1,
  a_regler: 2,
  confirmee: 3,
  terminee: 4,
  archivee: 5,
  refusee: 9,
  annulee: 9,
};

/**
 * Le chemin principal d'un workflow : de la naissance d'une demande instruite à la clôture, de
 * statut principal en statut principal, sans revenir en arrière ni passer par un refus ou une
 * annulation. Là où plusieurs passages s'offrent, le plus proche dans l'ordre des familles.
 */
export function cheminPrincipal(w: Workflow): string[] {
  const rangDe = (cle: string): number => RANG[familleDe(w, cle) ?? "annulee"];
  /** Les statuts principaux où l'on peut aller depuis `cle` sans refus ni annulation. */
  const suites = (cle: string): string[] =>
    passagesDe(w, cle).filter((v) => !statutDe(w, v)?.attente && rangDe(v) < 9);
  /** Le dossier peut-il encore finir archivé en partant de `cle` ? */
  const aboutit = (cle: string, vus: string[]): boolean =>
    familleDe(w, cle) === "archivee" ||
    suites(cle).some((v) => !vus.includes(v) && aboutit(v, [...vus, v]));
  const chemin: string[] = [];
  let courant: string | undefined = w.naissance.validation;
  while (courant && !chemin.includes(courant)) {
    chemin.push(courant);
    const ici: string = courant;
    courant = suites(ici)
      .filter((v) => !chemin.includes(v) && rangDe(v) >= rangDe(ici) && aboutit(v, [...chemin, v]))
      .sort((x, y) => rangDe(x) - rangDe(y))[0];
  }
  return chemin;
}

/**
 * Les jalons de la frise d'un dossier. `socle` donne ceux des statuts du socle (« Demande »,
 * « Signature », « Acompte »…, selon les modules et le dossier) ; chaque statut principal que
 * le circuit a créé sur son chemin principal y ajoute le sien, à sa place. Une attente se lit
 * au jalon de son statut principal. Un statut créé hors du chemin principal (une branche) n'a
 * de jalon que pour le dossier qui s'y trouve (`courant`).
 */
export function jalonsDe(w: Workflow, socle: readonly Jalon[], courant?: string): Jalon[] {
  const jalons = socle.map((j) => ({ ...j, statuts: [...j.statuts] }));
  const place = (cle: string) => jalons.findIndex((j) => j.statuts.includes(cle));
  const duSocle = (cle: string) => STATUTS_SOCLE.some((s) => s.cle === cle);
  const inserer = (s: StatutWorkflow, avant: number) =>
    jalons.splice(avant < 0 ? jalons.length : avant, 0, {
      cle: s.cle,
      label: s.court ?? s.label,
      statuts: [s.cle],
    });
  const chemin = cheminPrincipal(w);
  chemin.forEach((cle, i) => {
    // Un statut du socle n'a que le jalon que le socle lui donne (« Acceptée » n'en a pas sur
    // un circuit sans signature).
    if (place(cle) >= 0 || duSocle(cle)) return;
    const s = statutDe(w, cle);
    if (!s) return;
    // Devant le jalon du prochain statut du chemin qui en a déjà un.
    const suivant = chemin.slice(i + 1).find((c) => place(c) >= 0);
    inserer(s, suivant ? place(suivant) : -1);
  });
  // Le dossier sur une branche : son statut prend place avant le premier jalon d'une famille
  // plus avancée.
  const ici = courant ? statutDe(w, principalDe(w, courant)) : null;
  if (ici && place(ici.cle) < 0 && !duSocle(ici.cle) && RANG[ici.famille] < 9)
    inserer(
      ici,
      jalons.findIndex((j) =>
        j.statuts.some((c) => RANG[familleDe(w, c) ?? "annulee"] > RANG[ici.famille]),
      ),
    );
  for (const s of w.statuts) {
    if (!s.attente || place(s.cle) >= 0 || duSocle(s.cle)) continue;
    const j = jalons[place(s.attente.de)];
    if (j) j.statuts.push(s.cle);
  }
  return jalons;
}

/** Le statut est-il l'un de ceux du socle, que toute l'application connaît par son nom ? */
export function estDuSocle(cle: string): boolean {
  return STATUTS_SOCLE.some((s) => s.cle === cle);
}

/**
 * Parmi les passages ouverts à un dossier, ceux qui mènent à un statut que le circuit a créé :
 * la fiche leur donne un bouton à leur nom, à côté des gestes du socle.
 */
export function passagesCrees(
  w: Workflow,
  statut: string,
  signatureSuivie: boolean,
): StatutWorkflow[] {
  return passagesOuverts(w, statut, signatureSuivie)
    .filter((c) => !estDuSocle(c))
    .flatMap((c) => statutDe(w, c) ?? []);
}
