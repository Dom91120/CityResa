/**
 * Le parcours d'un circuit : les statuts qu'un dossier de réservation traverse et les passages
 * permis de l'un à l'autre (cahier des charges § 9, « Cible de la revue »). Règles pures.
 *
 * Les statuts viennent de la liste commune de l'application (`ReservationStatus`) et un passage
 * ne se choisit que parmi ceux qu'elle sait exécuter (`TRANSITIONS`) : un parcours restreint le
 * cycle d'origine, il ne l'étend pas. Chaque statut garde son sens (occupe le créneau, ferme,
 * clos, ce qu'il déclenche), que le parcours ne change pas.
 */
import { RESERVATION_STATUS, type ReservationStatus, TRANSITIONS } from "@/lib/constantes";

export type Parcours = {
  /**
   * Le statut où le circuit fait naître le dossier, quand il l'impose. Absent : la règle
   * habituelle (`statutDepart` : l'espace demande-t-il une validation ?).
   */
  depart?: ReservationStatus;
  /** Depuis chaque statut traversé, ceux que l'on peut atteindre. */
  passages: Partial<Record<ReservationStatus, ReservationStatus[]>>;
};

/** L'ordre d'affichage des statuts : celui de la liste commune. */
export const STATUTS_COMMUNS = Object.keys(RESERVATION_STATUS) as ReservationStatus[];

/**
 * Le seul statut qu'un parcours peut omettre ; les autres figurent dans tout parcours. Jusqu'en
 * janvier 2027, « Complément demandé » pouvait l'être aussi : un agent peut désormais toujours
 * demander un complément (`avecComplement` le rend aux parcours enregistrés sans lui).
 */
export const STATUTS_FACULTATIFS: readonly ReservationStatus[] = ["a_regler"];

/** Les statuts où un dossier peut naître. */
export const DEPARTS: readonly ReservationStatus[] = ["a_traiter", "confirmee"];

/** Le cycle d'origine : tous les statuts, tous les passages que l'application sait exécuter. */
export const PARCOURS_ORIGINE: Parcours = {
  passages: Object.fromEntries(
    STATUTS_COMMUNS.map((s) => [s, [...TRANSITIONS[s]]]),
  ) as Parcours["passages"],
};

function estStatut(v: unknown): v is ReservationStatus {
  return typeof v === "string" && v in RESERVATION_STATUS;
}

/** Les statuts que le parcours traverse, dans l'ordre de la liste commune. */
export function statutsDe(p: Parcours): ReservationStatus[] {
  const vus = new Set<ReservationStatus>(p.depart ? [p.depart] : []);
  for (const [de, vers] of Object.entries(p.passages) as [
    ReservationStatus,
    ReservationStatus[],
  ][]) {
    vus.add(de);
    for (const v of vers) vus.add(v);
  }
  return STATUTS_COMMUNS.filter((s) => vus.has(s));
}

/**
 * Le même parcours, « Complément demandé » compris : ses passages d'origine vers les statuts que
 * le parcours garde. Sans effet sur un parcours qui l'a déjà.
 */
export function avecComplement(p: Parcours): Parcours {
  const gardes = new Set<ReservationStatus>([...statutsDe(p), "en_traitement"]);
  const passages: Parcours["passages"] = {};
  for (const de of STATUTS_COMMUNS) {
    if (!gardes.has(de)) continue;
    const voulus = new Set<ReservationStatus>(p.passages[de] ?? []);
    passages[de] = TRANSITIONS[de].filter(
      (v) => voulus.has(v) || (gardes.has(v) && (v === "en_traitement" || de === "en_traitement")),
    );
  }
  return p.depart ? { depart: p.depart, passages } : { passages };
}

/** Les statuts atteignables depuis `statut` dans ce parcours. */
export function passagesDe(p: Parcours, statut: string): ReservationStatus[] {
  return estStatut(statut) ? (p.passages[statut] ?? []) : [];
}

export function passagePermis(p: Parcours, de: string, vers: string): boolean {
  return passagesDe(p, de).includes(vers as ReservationStatus);
}

/**
 * Les passages ouverts à un dossier : ceux de son parcours depuis son statut. « Signée » demande
 * en plus que la signature des conventions soit suivie (module actif) : sans elle, ce statut
 * n'existe pour aucun circuit.
 */
export function passagesOuverts(
  p: Parcours,
  statut: string,
  signatureSuivie: boolean,
): ReservationStatus[] {
  // L'attente d'un paiement (statut « Signée ») se quitte toujours : par le règlement, qui
  // confirme, ou par une annulation, même sur un parcours sans signature (`statutEffectif`).
  const de =
    statut === "a_regler" && !passagesDe(p, "a_regler").length
      ? TRANSITIONS.a_regler
      : passagesDe(p, statut);
  return de.filter((s) => s !== "a_regler" || signatureSuivie);
}

/**
 * Le parcours permet-il de demander un complément à l'usager (statut « Complément demandé ») ?
 * Toujours, pour un parcours lu par `lireParcours` ou `parcoursEffectif`.
 */
export function permetComplement(p: Parcours): boolean {
  return statutsDe(p).includes("en_traitement");
}

/**
 * L'intitulé de la convention dans les pièces du dossier : « à signer » seulement quand le
 * parcours du dossier fait signer.
 */
export function intituleConvention(signee: boolean, parcoursSigne: boolean): string {
  return signee ? "Convention signée" : parcoursSigne ? "Convention à signer" : "Convention";
}

/** Le parcours fait-il signer une convention (un dossier accepté peut-il y devenir « Signée ») ? */
export function faitSigner(p: Parcours): boolean {
  return passagePermis(p, "acceptee", "a_regler");
}

/**
 * Le statut que prend réellement le dossier quand on lui demande `voulu`. Là où la signature
 * n'est pas suivie (module éteint, ou parcours sans « Signée »), une acceptation confirme
 * d'emblée, et une signature reçue malgré tout sur un parcours qui n'en prévoit pas aussi.
 *
 * Exception, sur un parcours sans signature : un dossier dont l'acompte est attendu
 * (`attendAcompte`) ne se confirme qu'à son règlement. Il prend le statut « Signée », qui est en
 * base l'attente du paiement (affiché « Paiement attendu ») : aucune convention n'y est signée.
 */
export function statutEffectif(
  p: Parcours,
  voulu: ReservationStatus,
  signatureSuivie: boolean,
  attendAcompte = false,
): ReservationStatus {
  if (!faitSigner(p) && (voulu === "acceptee" || voulu === "a_regler"))
    return attendAcompte ? "a_regler" : "confirmee";
  if (voulu === "acceptee" && !signatureSuivie) return "confirmee";
  return voulu;
}

/**
 * Pourquoi un passage est refusé, en clair. Un statut que le parcours du circuit ne traverse pas
 * se dit comme tel : l'agent sait que ce n'est pas une erreur de sa part.
 */
export function refusDePassage(
  p: Parcours,
  de: ReservationStatus,
  vers: ReservationStatus,
): string {
  if (!statutsDe(p).includes(vers)) {
    if (vers === "en_traitement")
      return "Le circuit de ce dossier ne prévoit pas de demande de complément : approuvez ou déclinez la demande, ou écrivez à l'usager par la messagerie.";
    return `Le circuit de ce dossier ne prévoit pas le statut « ${RESERVATION_STATUS[vers].label} ».`;
  }
  return `Passage de « ${RESERVATION_STATUS[de].label} » à « ${RESERVATION_STATUS[vers].label} » impossible.`;
}

/**
 * Ce qui empêche de faire passer un dossier sur ce parcours (autre version, autre circuit), ou
 * `null`. Un dossier n'y entre pas à un statut que le parcours ne traverse pas : il y resterait
 * sans issue. L'attente d'un paiement (« Signée ») se quitte sur tout parcours.
 */
export function refusDeBascule(cible: Parcours, statut: string): string | null {
  if (!estStatut(statut) || statut === "a_regler" || statutsDe(cible).includes(statut)) return null;
  const suite =
    statut === "en_traitement"
      ? " Attendez la réponse de l'usager, ou remettez le dossier « À traiter »."
      : "";
  return `Ce dossier est au statut « ${RESERVATION_STATUS[statut].label} », que ce circuit ne prévoit pas.${suite}`;
}

/** Le parcours est-il le cycle d'origine (mêmes statuts, mêmes passages, aucun départ imposé) ? */
export function estParcoursOrigine(p: Parcours): boolean {
  if (p.depart) return false;
  return STATUTS_COMMUNS.every((s) => {
    const a = passagesDe(p, s);
    const b = TRANSITIONS[s];
    return a.length === b.length && b.every((v) => a.includes(v));
  });
}

/** Deux parcours décrivent-ils le même cycle (même départ, mêmes passages) ? */
export function memeParcours(a: Parcours, b: Parcours): boolean {
  if ((a.depart ?? null) !== (b.depart ?? null)) return false;
  return STATUTS_COMMUNS.every((s) => {
    const x = passagesDe(a, s);
    const y = passagesDe(b, s);
    return x.length === y.length && y.every((v) => x.includes(v));
  });
}

/**
 * Les réglages d'un parcours tels qu'un administrateur les choisit (§ 9, lot 4) : trois
 * questions, qui couvrent tous les parcours utiles sans permettre d'en bâtir un incohérent.
 */
export type ReglagesParcours = {
  /** Le circuit fait-il signer une convention (statut « Signée ») ? */
  signature: boolean;
  /** Où naît une demande : selon la règle de l'espace, ou à un statut imposé. */
  depart: "espace" | "a_traiter" | "confirmee";
};

/** Les réglages du cycle d'origine. */
export const REGLAGES_ORIGINE: ReglagesParcours = {
  signature: true,
  depart: "espace",
};

/** Le parcours que décrivent des réglages : le cycle d'origine, moins ce qu'ils retirent. */
export function parcoursDeReglages(r: ReglagesParcours): Parcours {
  const retires = new Set<ReservationStatus>();
  if (!r.signature) retires.add("a_regler");
  const passages: Parcours["passages"] = {};
  for (const s of STATUTS_COMMUNS)
    if (!retires.has(s)) passages[s] = TRANSITIONS[s].filter((v) => !retires.has(v));
  return r.depart === "espace" ? { passages } : { depart: r.depart, passages };
}

/**
 * Les réglages auxquels un parcours correspond, ou `null` s'il ne correspond à aucune
 * combinaison (parcours « personnalisé », venu d'un import) : l'écran le montre alors tel quel.
 */
export function reglagesDeParcours(p: Parcours): ReglagesParcours | null {
  const statuts = statutsDe(p);
  const r: ReglagesParcours = {
    signature: statuts.includes("a_regler"),
    depart: p.depart === "a_traiter" || p.depart === "confirmee" ? p.depart : "espace",
  };
  return memeParcours(p, parcoursDeReglages(r)) ? r : null;
}

/** Ce que chaque réglage veut dire, en clair, pour la fiche d'un circuit. */
export function decrireReglages(r: ReglagesParcours): { label: string; valeur: string }[] {
  return [
    {
      label: "Convention",
      valeur: r.signature
        ? "À signer : le dossier accepté est signé avant d'être confirmé."
        : "Aucune à signer : l'accord confirme le dossier, ou lui fait attendre son acompte.",
    },
    {
      label: "Naissance",
      valeur:
        r.depart === "a_traiter"
          ? "Toujours « À traiter » : chaque demande est instruite."
          : r.depart === "confirmee"
            ? "Toujours « Confirmée » : les demandes ne sont pas instruites."
            : "Selon l'espace : « À traiter » s'il demande une validation, « Confirmée » sinon.",
    },
  ];
}

/** Les réglages, l'interrupteur inversé : ce que fait un bouton du logigramme. */
export function basculerReglage(r: ReglagesParcours, cle: "signature"): ReglagesParcours {
  return { ...r, [cle]: !r[cle] };
}

/** Les réglages après le formulaire de naissance : la signature en place, la naissance choisie. */
export function reglagesDuFormulaire(v: {
  signature: boolean;
  depart: string | null | undefined;
}): ReglagesParcours {
  return {
    signature: v.signature,
    depart: v.depart === "a_traiter" || v.depart === "confirmee" ? v.depart : "espace",
  };
}

/** Un parcours en une ligne : « Cycle complet », ou ce qu'il retire et impose. */
export function resumeParcours(p: Parcours): string {
  if (estParcoursOrigine(p)) return "Cycle complet";
  const r = reglagesDeParcours(p);
  if (!r) return "Parcours personnalisé";
  const traits: string[] = [];
  if (!r.signature) traits.push("sans convention à signer");
  if (r.depart !== "espace") traits.push(`naissance ${nom(r.depart)}`);
  return `Parcours réduit : ${traits.join(", ")}`.replace(
    /^Parcours réduit : (naissance [^,]+)$/,
    "Cycle complet, $1",
  );
}

/** Le résumé d'un parcours à glisser dans une phrase : « sans convention à signer », « cycle complet ». */
export function traitsParcours(p: Parcours): string {
  return resumeParcours(p)
    .replace(/^Parcours réduit : /, "")
    .replace(/^./, (c) => c.toLowerCase());
}

/**
 * Lit un parcours enregistré. Ne garde que les statuts connus et les passages que l'application
 * sait exécuter, dans leur ordre d'origine ; rend `null` quand rien n'est décrit ou que le
 * résultat est le cycle d'origine (un circuit sans parcours propre suit ce cycle).
 */
const ANCIEN_A_REGLER = "signee";

export function lireParcours(brut: unknown): Parcours | null {
  if (!brut || typeof brut !== "object") return null;
  const b = brut as { depart?: unknown; passages?: unknown };
  if (!b.passages || typeof b.passages !== "object") return null;
  const brutes = b.passages as Record<string, unknown>;
  // Un fichier exporté avant janvier 2027 nomme « signee » le statut « a_regler ».
  const actuel = (s: unknown) => (s === ANCIEN_A_REGLER ? "a_regler" : s);
  const source: Record<string, unknown> = {};
  for (const [de, vers] of Object.entries(brutes)) source[String(actuel(de))] = vers;
  const passages: Parcours["passages"] = {};
  for (const de of STATUTS_COMMUNS) {
    if (!Array.isArray(source[de])) continue;
    const voulus = new Set((source[de] as unknown[]).map(actuel).filter(estStatut));
    passages[de] = TRANSITIONS[de].filter((v) => voulus.has(v));
  }
  const p: Parcours =
    estStatut(b.depart) && DEPARTS.includes(b.depart)
      ? { depart: b.depart, passages }
      : { passages };
  // Un parcours enregistré avant janvier 2027 pouvait omettre « Complément demandé ».
  const complet = avecComplement(p);
  return estParcoursOrigine(complet) ? null : complet;
}

/**
 * Le statut où naît un dossier. Ce que la personne qui saisit a choisi l'emporte (un agent au
 * back-office, une attribution de campagne) ; sinon le départ que le parcours impose ; sinon la
 * règle de l'espace : « À traiter » s'il demande une validation, « Confirmée » autrement. Un
 * contrôle préalable du circuit peut encore retenir le dossier « À traiter » (création).
 */
export function statutDepart(
  p: Parcours,
  choisi: ReservationStatus | undefined,
  espaceAvecValidation: boolean,
): ReservationStatus {
  return choisi ?? p.depart ?? (espaceAvecValidation ? "a_traiter" : "confirmee");
}

/** Le parcours que suit un circuit : le sien, ou le cycle d'origine. */
export function parcoursEffectif(p: Parcours | null | undefined): Parcours {
  return p ? avecComplement(p) : PARCOURS_ORIGINE;
}

const nom = (s: ReservationStatus) => `« ${RESERVATION_STATUS[s].label} »`;

/** Les statuts que l'on peut atteindre depuis `depuis`, lui compris. */
function atteignables(p: Parcours, depuis: ReservationStatus): Set<ReservationStatus> {
  const vus = new Set<ReservationStatus>([depuis]);
  const file = [depuis];
  while (file.length) {
    for (const v of passagesDe(p, file.pop() as ReservationStatus)) {
      if (!vus.has(v)) {
        vus.add(v);
        file.push(v);
      }
    }
  }
  return vus;
}

/**
 * Ce qui empêche de mettre un parcours en service (liste vide : il est cohérent). Un dossier
 * doit pouvoir naître, atteindre chaque statut du parcours, et toujours finir archivé.
 */
export function controlerParcours(p: Parcours): string[] {
  const erreurs: string[] = [];
  if (p.depart && !DEPARTS.includes(p.depart))
    erreurs.push(`Un dossier ne peut pas naître au statut ${nom(p.depart)}.`);
  for (const [de, vers] of Object.entries(p.passages) as [
    ReservationStatus,
    ReservationStatus[],
  ][]) {
    for (const v of vers)
      if (!TRANSITIONS[de]?.includes(v))
        erreurs.push(`Le passage de ${nom(de)} à ${nom(v)} n'existe pas dans l'application.`);
  }
  const presents = new Set(statutsDe(p));
  for (const s of STATUTS_COMMUNS)
    if (!presents.has(s) && !STATUTS_FACULTATIFS.includes(s))
      erreurs.push(`Le statut ${nom(s)} doit figurer dans tout parcours.`);
  // Sans départ imposé, un dossier peut naître « À traiter », d'où tout se rejoint. Né
  // « Confirmée » d'office, il ne traverse pas l'instruction : ces statuts restent au parcours
  // (un contrôle préalable y renvoie le dossier) sans qu'un passage ait à y mener.
  const origine: ReservationStatus = p.depart === "confirmee" ? "confirmee" : "a_traiter";
  const depuisDepart = atteignables(p, origine);
  for (const s of presents) {
    if (!depuisDepart.has(s)) {
      if (origine === "a_traiter")
        erreurs.push(`Aucun passage ne mène au statut ${nom(s)} depuis ${nom(origine)}.`);
    } else if (s !== "archivee" && !atteignables(p, s).has("archivee"))
      erreurs.push(`Un dossier au statut ${nom(s)} ne pourrait jamais être archivé.`);
  }
  return erreurs;
}
