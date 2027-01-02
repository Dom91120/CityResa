/**
 * Le logigramme d'un circuit : ce que dessine sa fiche. Une colonne lue de haut en bas, du
 * « Début » à la « Fin » : un rectangle par action (avec celui qui la fait et les statuts du
 * dossier), un losange par question, dont on sort par « oui » ou par « non ». Ce qui ne vaut que
 * dans un cas (un acompte à régler, un contrôle avant une facture) se dessine à droite du
 * losange et rejoint la colonne plus bas. Le dessin suit le circuit : son parcours (naissance,
 * complément, convention à signer, passage en commission) et ses contrôles, à leur place.
 *
 * Règle pure : elle rend des cases et des flèches déjà placées, que l'écran n'a plus qu'à tracer.
 */
import {
  type Definition,
  type Emplacement,
  type Etape,
  emplacementDe,
  type Moment,
  momentsDe,
  type Objet,
  type PastilleCase,
  passeEnCommission,
} from "@/lib/circuits";
import { RESERVATION_STATUS, type ReservationStatus, SUBVENTION_STATUS } from "@/lib/constantes";
import { faitSigner, parcoursEffectif } from "@/lib/parcours-circuit";

export const LARGEUR = 710;
/** L'axe de la colonne, et celui de ce qui se dessine à sa droite. */
const AXE = 200;
const COTE = 550;
/** Où descend le trait d'une demande confirmée d'office : à gauche de la colonne. */
const BORD = 20;
const ECART = 30;

export type Genre =
  | "debut"
  | "fin"
  | "action"
  | "controle"
  | "decision"
  | "jonction"
  | "note"
  | "ajout";

/** Un réglage du parcours qu'une forme traduit, et s'il est en place ou retiré. */
export type CleReglage = "naissance" | "signature" | "commission";
export type ReglageNoeud = { cle: CleReglage; actif: boolean };

/** Ce que disent les boutons qui retirent ou remettent un réglage, là où il se lit. */
export const BASCULES: Record<
  Exclude<CleReglage, "naissance">,
  { retirer: string; remettre: string }
> = {
  signature: {
    retirer:
      "Ne plus faire signer de convention : l'accord confirme le dossier, ou le place en « Paiement attendu » si un acompte est dû",
    remettre: "Faire signer une convention",
  },
  commission: {
    retirer: "Retirer le passage en commission : l'instruction mène directement au vote",
    remettre: "Passer par la commission",
  },
};

/** Largeur et hauteur de chaque forme. */
const TAILLES: Record<Genre, [number, number]> = {
  debut: [120, 34],
  fin: [120, 34],
  action: [280, 78],
  controle: [280, 130],
  decision: [260, 96],
  jonction: [0, 0],
  note: [330, 28],
  ajout: [24, 24],
};

export type Noeud = {
  id: string;
  genre: Genre;
  x: number;
  y: number;
  l: number;
  h: number;
  /** Le nom d'une action ou d'un contrôle, la question d'un losange, le mot d'une borne. */
  titre?: string;
  /** Qui fait l'action : le demandeur, ou le service du circuit. */
  acteur?: "demandeur" | "service";
  /** Les statuts d'un dossier pendant cette action. */
  statuts?: PastilleCase[];
  texte?: string;
  /** Cette forme traduit un réglage du parcours : la fiche y pose de quoi le changer. */
  reglage?: ReglageNoeud;
  /** Le moment du contrôle qu'un point d'ajout propose. */
  moment?: Moment;
  /** Le contrôle que cette case dessine. */
  etape?: Etape;
};

/** « oui » ou « non », écrit au départ d'une flèche qui sort d'un losange. */
export type Garde = { texte: string; x: number; y: number; ancre: "debut" | "milieu" };
export type Fleche = { points: [number, number][]; garde?: Garde; sansPointe?: boolean };

export type Diagramme = {
  largeur: number;
  hauteur: number;
  noeuds: Noeud[];
  fleches: Fleche[];
  /** Ce que le dessin ne montre pas, dit en une phrase sous lui. */
  note: string;
};

/** Le nom du demandeur d'un type de dossier. */
export const DEMANDEURS: Record<Objet, string> = {
  reservation: "Usager",
  subvention: "Association",
  campagne: "Demandeurs",
};

/** La question qui précède un contrôle demandé dans un seul cas. */
const QUESTIONS: Partial<Record<Moment, string>> = {
  avant_annulation: "Annulation par la Ville ?",
  avant_requisition: "Réquisition ?",
  avant_retenue: "Retenue sur caution ?",
  avant_facture: "Facture à émettre ?",
};

/**
 * La question posée avant un contrôle : ce qui le déclenche, ou « Condition remplie ? » quand
 * seule sa condition le réserve à certains dossiers (sa case la dit en entier). Rien s'il vaut
 * pour tous : il est alors dans la colonne.
 */
export function questionDe(e: Etape): string | null {
  return (
    QUESTIONS[e.moment] ?? ((e.condition?.tests.length ?? 0) > 0 ? "Condition remplie ?" : null)
  );
}

type Port = { x: number; y: number };

/** Un traceur : il pose les formes de haut en bas et relie chacune à la précédente. */
function traceur(avecAjouts: boolean) {
  const noeuds: Noeud[] = [];
  const fleches: Fleche[] = [];
  let y = 18;
  let port: Port | null = null;
  /** « oui » ou « non », à écrire sur la prochaine flèche de la colonne. */
  let sortie: string | null = null;

  const boite = (genre: Genre, axe: number, haut: number, plus: Partial<Noeud> = {}): Noeud => {
    const [l, h] = TAILLES[genre];
    const n: Noeud = { id: `n${noeuds.length}`, genre, x: axe - l / 2, y: haut, l, h, ...plus };
    noeuds.push(n);
    return n;
  };
  const haut = (n: Noeud): Port => ({ x: n.x + n.l / 2, y: n.y });
  const bas = (n: Noeud): Port => ({ x: n.x + n.l / 2, y: n.y + n.h });
  const milieu = (n: Noeud) => n.y + n.h / 2;

  /** Un trait vertical de la colonne, avec la sortie de losange en attente s'il y en a une. */
  const descendre = (de: Port, vers: Port, sansPointe = false) => {
    fleches.push({
      points: [
        [de.x, de.y],
        [vers.x, vers.y],
      ],
      sansPointe: sansPointe || undefined,
      garde: sortie ? { texte: sortie, x: de.x + 8, y: de.y + 12, ancre: "debut" } : undefined,
    });
    sortie = null;
  };
  /** La sortie d'un losange vers la droite. */
  const versLeCote = (d: Noeud, cible: Noeud, mot: string) => {
    const de = d.x + d.l;
    fleches.push({
      points: [
        [de, milieu(d)],
        [cible.x, milieu(d)],
      ],
      garde: { texte: mot, x: (de + cible.x) / 2, y: milieu(d) - 8, ancre: "milieu" },
    });
  };

  /** Pose une forme dans la colonne, reliée à la précédente. */
  const poser = (genre: Genre, plus: Partial<Noeud> = {}): Noeud => {
    const n = boite(genre, AXE, y, plus);
    if (port) descendre(port, haut(n));
    port = bas(n);
    y = n.y + n.h + ECART;
    return n;
  };

  /**
   * Une question dont le « oui » mène à une case posée à droite, qui rejoint ensuite la colonne ;
   * le « non » descend tout droit. Rend le point où les deux se rejoignent.
   */
  const detour = (question: string, genre: "action" | "controle", plus: Partial<Noeud>): Noeud => {
    const d = poser("decision", { titre: question });
    const cote = boite(genre, COTE, d.y, plus);
    versLeCote(d, cote, "oui");
    const jy = Math.max(d.y + d.h, cote.y + cote.h) + 22;
    const j = boite("jonction", AXE, jy);
    fleches.push({
      points: [
        [COTE, cote.y + cote.h],
        [COTE, jy],
        [AXE, jy],
      ],
    });
    sortie = "non";
    descendre(bas(d), haut(j), true);
    port = haut(j);
    y = jy + ECART - 6;
    return j;
  };

  /** Un contrôle : dans la colonne s'il vaut pour tous les dossiers, après une question sinon. */
  const controle = (e: Etape) => {
    const question = questionDe(e);
    if (question) detour(question, "controle", { etape: e, titre: e.libelle });
    else poser("controle", { etape: e, titre: e.libelle });
  };

  /**
   * Une question dont le « non » termine le dossier : à droite, les contrôles qui précèdent
   * cette issue s'il y en a, le point où en ajouter un (`ajoutAvant`), puis une borne de fin.
   * La colonne continue par le « oui ».
   */
  const issue = (question: string, titre: string, avant: Etape[], ajoutAvant?: Moment) => {
    const d = poser("decision", { titre: question });
    const bord = COTE - TAILLES.controle[0] / 2;
    const suivre = (de: Noeud, vers: Noeud) =>
      fleches.push({
        points: [
          [COTE, de.y + de.h],
          [COTE, vers.y],
        ],
      });
    let dernier: Noeud | null = null;
    for (const e of avant) {
      const c = boite("controle", COTE, dernier ? dernier.y + dernier.h + ECART : d.y, {
        etape: e,
        titre: e.libelle,
      });
      if (dernier) suivre(dernier, c);
      else versLeCote(d, c, "non");
      dernier = c;
    }
    if (dernier) {
      // Sous les contrôles : le point d'ajout, puis la fin, l'un sous l'autre.
      if (ajoutAvant && avecAjouts) {
        const a = boite("ajout", COTE, dernier.y + dernier.h + ECART, { moment: ajoutAvant });
        suivre(dernier, a);
        dernier = a;
      }
      const fin = boite("fin", COTE, dernier.y + dernier.h + ECART, { titre });
      suivre(dernier, fin);
      y = Math.max(y, fin.y + fin.h + ECART);
    } else {
      // Sans contrôle : tout tient sur la ligne du losange.
      let depart = d;
      let gauche = bord;
      if (ajoutAvant && avecAjouts) {
        const [l, h] = TAILLES.ajout;
        const a = boite("ajout", bord + l / 2, milieu(d) - h / 2, { moment: ajoutAvant });
        versLeCote(d, a, "non");
        depart = a;
        gauche = a.x + a.l + ECART;
      }
      const [l, h] = TAILLES.fin;
      const fin = boite("fin", gauche + l / 2, milieu(d) - h / 2, { titre });
      if (depart === d) versLeCote(d, fin, "non");
      else
        fleches.push({
          points: [
            [depart.x + depart.l, milieu(d)],
            [fin.x, milieu(d)],
          ],
        });
    }
    sortie = "oui";
    return d;
  };

  /** Le point où ajouter un contrôle, dans la colonne ; rien si le dessin ne se règle pas. */
  const ajout = (moment: Moment | undefined) => {
    if (avecAjouts && moment) poser("ajout", { moment });
  };

  /**
   * Une question dont le « non » renvoie en arrière : à droite, ce qu'il reste à faire, puis
   * un trait qui remonte vers la case à reprendre. La colonne continue par le « oui ».
   */
  const boucle = (question: string, reprise: Noeud, plus: Partial<Noeud>) => {
    const d = poser("decision", { titre: question });
    const cote = boite("action", COTE, d.y, plus);
    versLeCote(d, cote, "non");
    fleches.push({
      points: [
        [COTE, cote.y],
        [COTE, milieu(reprise)],
        [reprise.x + reprise.l, milieu(reprise)],
      ],
    });
    sortie = "oui";
  };

  /** Un réglage du parcours, écrit à droite de la forme qu'il touche. */
  const annoter = (n: Noeud, texte: string, cle: CleReglage) => {
    const [, h] = TAILLES.note;
    const gauche = n.x + n.l + 12;
    boite("note", gauche + TAILLES.note[0] / 2, milieu(n) - h / 2, {
      texte,
      reglage: { cle, actif: false },
    });
  };

  return {
    noeuds,
    fleches,
    boucle,
    annoter,
    ajout,
    poser,
    detour,
    controle,
    issue,
    milieu,
    /** Écrit « oui » ou « non » sur la prochaine flèche de la colonne. */
    sortir: (mot: string) => {
      sortie = mot;
    },
    rendre: (note: string): Diagramme => ({
      largeur: LARGEUR,
      hauteur: y - ECART + 18,
      noeuds,
      fleches,
      note,
    }),
  };
}

const parEmplacement = (etapes: readonly Etape[], ou: Emplacement, sauf: Moment[] = []) =>
  etapes.filter((e) => emplacementDe(e.moment) === ou && !sauf.includes(e.moment));

/** Le logigramme d'un circuit, cases et flèches placées. */
export function diagrammeDe(
  objet: Objet,
  definition: Definition,
  /** `ajouts` : dessiner les points où insérer un contrôle (la fiche qui se règle). */
  options: { ajouts?: boolean } = {},
): Diagramme {
  const t = traceur(options.ajouts === true);
  const [ajoutAvant] = momentsDe(objet, "avant");
  const [ajoutApres] = momentsDe(objet, "apres");
  const etapes = definition.etapes;
  const avant = parEmplacement(etapes, "avant", ["avant_refus"]);
  const apres = parEmplacement(etapes, "apres");
  const demandeur = { acteur: "demandeur" } as const;
  const service = { acteur: "service" } as const;

  t.poser("debut", { titre: "Début" });

  if (objet === "campagne") {
    t.poser("action", {
      ...demandeur,
      titre: "Déposer les vœux",
      texte: "Jusqu'à la clôture du dépôt",
    });
    t.poser("action", {
      ...service,
      titre: "Arbitrer les vœux",
      texte: "Attribution des créneaux",
    });
    for (const e of [...avant, ...apres]) t.controle(e);
    t.ajout(ajoutAvant ?? ajoutApres);
    t.poser("action", {
      ...service,
      titre: "Prévenir les demandeurs",
      texte: "Un courriel par organisation",
    });
    t.poser("action", { ...service, titre: "Clôturer la campagne" });
    t.poser("fin", { titre: "Fin" });
    return t.rendre(
      "Le cycle d'une campagne est fixe : seul ce qui précède l'envoi des décisions se règle.",
    );
  }

  if (objet === "subvention") {
    const p = (cle: string): PastilleCase => SUBVENTION_STATUS[cle];
    t.poser("action", { ...demandeur, titre: "Déposer le dossier", statuts: [p("deposee")] });
    const instruction = t.poser("action", {
      ...service,
      titre: "Instruire le dossier",
      statuts: [p("instruction")],
    });
    if (passeEnCommission(definition))
      t.poser("action", {
        ...service,
        titre: "Reporter l'avis de la commission",
        statuts: [p("avis")],
        reglage: { cle: "commission", actif: true },
      });
    else t.annoter(instruction, "Sans passage en commission", "commission");
    for (const e of avant) t.controle(e);
    t.ajout(ajoutAvant);
    t.poser("action", {
      ...service,
      titre: "Enregistrer le vote du conseil",
      texte: "Délibération, association prévenue",
    });
    t.issue("Subvention votée ?", "Refusée", []);
    for (const e of apres) t.controle(e);
    t.ajout(ajoutApres);
    t.poser("action", { ...service, titre: "Verser la subvention", statuts: [p("versee")] });
    t.poser("fin", { titre: "Fin" });
    return t.rendre("Un dossier incomplet est renvoyé à l'association, qui le dépose à nouveau.");
  }

  const parcours = parcoursEffectif(definition.parcours);
  const signe = faitSigner(parcours);
  const s = (cle: ReservationStatus): PastilleCase => RESERVATION_STATUS[cle];
  const confirmer = { ...service, titre: "Confirmer la réservation", statuts: [s("confirmee")] };
  const depot = t.poser("action", { ...demandeur, titre: "Déposer la demande" });
  if (parcours.depart === "confirmee") {
    t.annoter(depot, "Toute demande est confirmée d'office, sans instruction", "naissance");
    t.poser("action", confirmer);
    for (const e of apres) t.controle(e);
    t.ajout(ajoutApres);
  } else {
    // Sans naissance imposée, c'est l'espace réservé qui dit si la demande est instruite.
    const naissance = parcours.depart
      ? null
      : t.poser("decision", {
          titre: "L'espace demande une validation ?",
          reglage: { cle: "naissance", actif: true },
        });
    if (naissance) t.sortir("oui");
    else t.annoter(depot, "Toute demande est instruite, quel que soit l'espace", "naissance");
    const instruction = t.poser("action", {
      ...service,
      titre: "Instruire la demande",
      statuts: [s("a_traiter")],
    });
    // Un complément peut toujours être demandé à l'usager : la boucle ne se règle pas.
    t.boucle("Demande complète ?", instruction, {
      ...demandeur,
      titre: "Compléter la demande",
      statuts: [s("en_traitement")],
    });
    for (const e of avant) t.controle(e);
    t.ajout(ajoutAvant);
    t.issue(
      "Demande acceptée ?",
      "Refusée",
      etapes.filter((e) => e.moment === "avant_refus"),
      "avant_refus",
    );
    t.poser("action", {
      ...service,
      titre: "Accepter la demande",
      statuts: signe ? [s("acceptee")] : [],
      texte: signe ? undefined : "Convention éditée sans signature",
      reglage: signe ? undefined : { cle: "signature", actif: false },
    });
    for (const e of apres) t.controle(e);
    t.ajout(ajoutApres);
    if (signe)
      t.poser("action", {
        ...demandeur,
        titre: "Signer la convention",
        statuts: [s("a_regler")],
        reglage: { cle: "signature", actif: true },
      });
    const jonction = t.detour("Acompte dû ?", "action", {
      ...demandeur,
      titre: "Régler l'acompte",
      statuts: [{ ...s("a_regler"), label: "Paiement attendu" }],
    });
    if (naissance) {
      const cy = t.milieu(naissance);
      t.fleches.push({
        points: [
          [naissance.x, cy],
          [BORD, cy],
          [BORD, jonction.y],
          [jonction.x, jonction.y],
        ],
        garde: { texte: "non", x: (naissance.x + BORD) / 2, y: cy - 8, ancre: "milieu" },
      });
    }
    t.poser("action", confirmer);
  }
  t.poser("action", {
    ...service,
    titre: "Clôturer après l'événement",
    statuts: [s("terminee"), s("archivee")],
  });
  t.poser("fin", { titre: "Fin" });
  return t.rendre(
    parcours.depart === "confirmee"
      ? "Les demandes de ce circuit naissent confirmées, sans instruction. Un dossier peut être annulé tant qu'il n'est pas terminé."
      : "Un dossier peut aussi être annulé, par l'usager ou la collectivité, tant qu'il n'est pas terminé.",
  );
}
