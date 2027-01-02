/**
 * Constantes métier de CityRésa. Logique PURE : aucune I/O, partagée par le serveur,
 * les composants et les tests. Vocabulaire unique : un mot, une couleur, partout.
 */

/** Couleur de statut (vocabulaire Bootstrap) : danger / warning / info / success. */
export type Statut = "danger" | "warning" | "info" | "success";

// ── Droits ──
/** Catégories soumises aux permissions par rôle (Paramètres et comptes restent réservés aux administrateurs). */
export const PERMISSION_CATEGORIES = [
  "reservations",
  "planning",
  "espaces",
  "materiel",
  "usagers",
  "messages",
  "paiements",
  "subventions",
  "equipe",
  "personnel",
  "processus",
] as const;
export type PermissionCategory = (typeof PERMISSION_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<PermissionCategory, string> = {
  reservations: "Réservations",
  planning: "Planning",
  espaces: "Sites et espaces",
  materiel: "Matériel",
  usagers: "Usagers",
  messages: "Messages",
  paiements: "Paiements",
  subventions: "Subventions",
  equipe: "Mon équipe",
  personnel: "Personnel de service",
  processus: "Circuits et services",
};
/** Niveaux : 0 aucun, 1 lecture, 2 écriture, 3 suppression (cumulatifs). */
export const PERMISSION_LEVELS: Record<number, string> = {
  0: "Aucun",
  1: "Lecture",
  2: "Écriture",
  3: "Suppression",
};

/** Rôles de départ (table role). */
export const ROLE_SEEDS: {
  name: string;
  label: string;
  description: string;
  isAdmin: boolean;
  isUsager: boolean;
  level: ((c: PermissionCategory) => number) | null;
}[] = [
  {
    name: "admin",
    label: "Administrateur",
    description: "Accès total : paramètres, utilisateurs, toutes les données.",
    isAdmin: true,
    isUsager: false,
    level: null,
  },
  {
    name: "gestionnaire",
    label: "Gestionnaire",
    description:
      "Traite les demandes, gère les espaces, le matériel, les usagers et les paiements.",
    isAdmin: false,
    isUsager: false,
    level: (c) => (c === "processus" ? 1 : 3),
  },
  {
    name: "agent",
    label: "Agent",
    description: "Traite les demandes des espaces dont il a la charge ; pas de suppression.",
    isAdmin: false,
    isUsager: false,
    level: (c) => (c === "equipe" || c === "processus" ? 0 : c === "subventions" ? 1 : 2),
  },
  {
    name: "financier",
    label: "Financier",
    description: "Suit les factures et les paiements, consulte le reste.",
    isAdmin: false,
    isUsager: false,
    level: (c) => (c === "equipe" || c === "processus" ? 0 : c === "paiements" ? 3 : 1),
  },
  {
    name: "elu",
    label: "Élu",
    description: "Consulte l'activité et répond aux visas que les circuits lui demandent.",
    isAdmin: false,
    isUsager: false,
    level: (c) => (c === "equipe" || c === "processus" ? 0 : 1),
  },
  {
    name: "lecteur",
    label: "Lecteur",
    description: "Lecture seule.",
    isAdmin: false,
    isUsager: false,
    level: (c) => (c === "equipe" || c === "processus" ? 0 : 1),
  },
  {
    name: "usager",
    label: "Usager",
    description: "Compte du portail : dépose et suit ses demandes.",
    isAdmin: false,
    isUsager: true,
    level: () => 0,
  },
];

export const ROLE_LABELS: Record<string, string> = Object.fromEntries(
  ROLE_SEEDS.map((r) => [r.name, r.label]),
);

// ── Réservations ──
export type ReservationStatus =
  | "a_traiter"
  | "en_traitement"
  | "acceptee"
  | "a_regler"
  | "confirmee"
  | "terminee"
  | "refusee"
  | "annulee"
  | "archivee";

/**
 * Libellé, teinte de la pastille et description de chaque statut d'une demande. `court` : le
 * libellé abrégé que porte la pastille (le libellé entier reste celui des filtres, de l'historique
 * et des courriels).
 */
export const RESERVATION_STATUS: Record<
  ReservationStatus,
  { label: string; court?: string; teinte: string; aide: string; actif: boolean }
> = {
  a_traiter: {
    label: "À traiter",
    teinte: "amber",
    aide: "Demande reçue, en attente d'une décision.",
    actif: true,
  },
  en_traitement: {
    label: "Complément demandé",
    court: "Compl. demandé",
    teinte: "sky",
    aide: "Des informations ont été demandées à l'usager.",
    actif: true,
  },
  acceptee: {
    label: "Acceptée",
    teinte: "rose",
    aide: "Demande approuvée : convention à signer.",
    actif: true,
  },
  // Accord acquis, règlement attendu : après la signature de la convention, ou dès l'accord
  // quand le parcours du dossier n'en fait pas signer. S'appelait « signee » jusqu'en janvier 2027.
  a_regler: {
    label: "Signée",
    teinte: "violet",
    aide: "Convention signée : paiement ou confirmation en attente.",
    actif: true,
  },
  confirmee: {
    label: "Confirmée",
    teinte: "emerald",
    aide: "Tout est en ordre : l'espace est réservé.",
    actif: true,
  },
  terminee: { label: "Terminée", teinte: "slate", aide: "L'événement a eu lieu.", actif: false },
  refusee: { label: "Refusée", teinte: "red", aide: "Demande déclinée.", actif: false },
  annulee: {
    label: "Annulée",
    teinte: "red",
    aide: "Annulée par l'usager ou la collectivité.",
    actif: false,
  },
  archivee: { label: "Archivée", teinte: "slate", aide: "Dossier clos et archivé.", actif: false },
};

/** Les modules qui changent le mot d'un statut : signature des conventions, paiements. */
export type Suivi = { signature: boolean; paiements: boolean };
/** Aucun module suivi : chaque statut garde son mot. */
export const SANS_SUIVI: Suivi = { signature: false, paiements: false };
/** Ce qu'il faut d'un dossier pour savoir si un règlement y est attendu. */
export type DossierPaye = {
  montantTtc: number;
  acompte: number;
  /** `null` : le dossier attend son paiement sans qu'une convention ait été signée. */
  signedAt?: Date | null;
};

/** Le dossier attend-il son paiement sans convention signée (parcours sans signature) ? */
function sansConvention(dossier?: DossierPaye): boolean {
  return dossier?.signedAt === null;
}

/**
 * Un dossier signé attend-il un règlement (acompte, ou totalité pour qui paie d'avance) ? Sans
 * dossier sous la main (filtre, légende, regroupement), le module Paiements répond : un dossier
 * ne reste « signé » que dans ce cas, sauf exception (statut forcé, dossier devenu gratuit).
 */
export function paiementAttendu(suivi: Suivi, dossier?: DossierPaye): boolean {
  return dossier ? acompteAttendu(dossier, suivi.paiements) : suivi.paiements;
}

/**
 * L'étape de la frise où se trouve un statut : « Demande », « Signature », « Acompte »… Rien
 * pour un dossier refusé ou annulé, sorti du parcours, ni pour un dossier archivé, dont l'issue
 * ne se lit pas dans le statut.
 */
export function etapeDe(status: ReservationStatus, acompte: boolean): string | null {
  if (status === "archivee") return null;
  return etapesFrise(acompte).find((e) => e.statuts.includes(status))?.label ?? null;
}

/**
 * Le mot et l'aide d'un statut pour l'USAGER (portail). Trois statuts y changent de nom, pour
 * dire ce qui se passe de son point de vue : « À traiter » est le mot de l'agent (pour l'usager,
 * sa demande est « À l'étude ») ; là où l'agent a demandé un complément, l'usager en a un « à
 * fournir » ; un dossier accepté attend sa signature (« À signer »), si la signature de la
 * convention est suivie ; un dossier signé qui attend un règlement est « À régler ». La couleur
 * reste celle du statut.
 */
export function statutUsager(
  status: ReservationStatus,
  suivi: Suivi,
  dossier?: DossierPaye,
): { label: string; court?: string; aide: string } {
  if (status === "a_traiter")
    return { label: "À l'étude", aide: "Demande reçue : la collectivité l'étudie." };
  if (status === "en_traitement")
    return {
      label: "Complément à fournir",
      court: "Compl. à fournir",
      aide: "La collectivité vous a demandé des précisions : répondez dans le fil de discussion.",
    };
  if (status === "acceptee" && suivi.signature)
    return { label: "À signer", aide: "Demande acceptée : il vous reste à signer la convention." };
  if (status === "a_regler" && paiementAttendu(suivi, dossier))
    return {
      label: "À régler",
      aide: sansConvention(dossier)
        ? "Demande acceptée : votre réservation sera confirmée à réception de votre règlement."
        : "Convention signée : votre réservation sera confirmée à réception de votre règlement.",
    };
  return RESERVATION_STATUS[status];
}

/** Un contrôle de circuit (relecture, avis, visa) ouvert sur un dossier, qui attend sa réponse. */
export type ControleAttendu = {
  libelle: string;
  nature: string;
  /** À qui la réponse est demandée, tel que le circuit le nomme (« Élu · Sports »). */
  intervenant?: string;
  /** Le jour de la demande, déjà mis en forme (« 30/12/2026 »). */
  le?: string;
};

/**
 * Un dossier « Complément demandé » reste à traiter : l'agent le lit en DEUX pastilles, « À
 * traiter » puis « Complément » (l'icône dit « demandé »), comme un dossier qui attend un visa. La première garde
 * le statut de fond, la seconde dit ce qui est attendu, ici de l'usager. Le statut, lui, ne
 * change pas (passages, portail, historique). Rend le statut affiché et, s'il y a lieu, l'attente.
 */
export function statutEtAttente(
  status: ReservationStatus,
  /** Le jour où le complément a été demandé, déjà mis en forme (« 28/12/2026 »). */
  le?: string,
): {
  affiche: ReservationStatus;
  attente: { label: string; aide: string; teinte: string } | null;
} {
  if (status !== "en_traitement") return { affiche: status, attente: null };
  const s = RESERVATION_STATUS.en_traitement;
  return {
    affiche: "a_traiter",
    attente: {
      label: "Complément",
      aide: `${s.label} à l'usager${le ? ` le ${le}` : ""}.`,
      teinte: "azur",
    },
  };
}

const NATURE_DEMANDEE: Record<string, string> = {
  visa: "Visa",
  avis: "Avis",
  relecture: "Relecture",
};
/** L'icône de chaque nature de contrôle : celle de sa pastille dans un circuit (`NATURES`). */
const ICONE_NATURE: Record<string, string> = {
  visa: "stamp",
  avis: "message-circle",
  relecture: "eye",
};

/**
 * La seconde pastille d'un dossier qu'un contrôle retient, posée à côté de celle du statut, qui
 * ne change pas : réduite à l'icône de la nature du contrôle (le tampon d'un visa). Son infobulle
 * nomme chaque contrôle attendu (« Visa refus »). Avec plusieurs contrôles, elle dit la nature
 * du premier ouvert et compte les autres (« +1 »). Rien sans contrôle en attente.
 */
export function pastilleControle(
  controles: ControleAttendu[],
): { label: string; icone: string; aide: string } | null {
  const [premier, ...autres] = controles;
  if (!premier) return null;
  return {
    icone: ICONE_NATURE[premier.nature] ?? "message-circle-question",
    label:
      (NATURE_DEMANDEE[premier.nature] ?? "Contrôle") +
      (autres.length ? ` (+${autres.length})` : ""),
    // Au survol, ce que l'icône résume : quoi, quand, à qui. Une phrase par contrôle.
    aide: controles
      .map(
        (x) =>
          `${x.libelle} ${x.nature === "relecture" ? "demandée" : "demandé"}` +
          `${x.le ? ` le ${x.le}` : ""}${x.intervenant ? ` à : ${x.intervenant}` : ""}.`,
      )
      .join(" "),
  };
}

/**
 * Le statut tel que l'AGENT le lit (back-office). « Acceptée » dit la décision prise ; quand la
 * signature de la convention est suivie (`signature`), la pastille dit plutôt ce que le dossier
 * attend, du même mot que sur le portail : « À signer » (la collectivité s'est engagée en
 * acceptant, seule la signature de l'usager manque). La décision, elle, garde son mot (boutons, statut initial,
 * historique, courriels). Sans module de signature, rien ne change. De même, un dossier signé
 * qui attend son acompte (ou la totalité) se lit « Paiement attendu » : « Signée » reste le mot
 * du dossier signé dont rien n'est attendu.
 */
export function statutAgent(
  status: ReservationStatus,
  suivi: Suivi,
  dossier?: DossierPaye,
): { label: string; court?: string; teinte: string; aide: string; actif: boolean } {
  if (status === "acceptee" && suivi.signature)
    return {
      ...RESERVATION_STATUS.acceptee,
      label: "À signer",
      aide: "Demande acceptée : la signature de la convention est attendue.",
    };
  if (status === "a_regler" && paiementAttendu(suivi, dossier))
    return {
      ...RESERVATION_STATUS.a_regler,
      label: "Paiement attendu",
      aide: `${sansConvention(dossier) ? "Demande acceptée" : "Convention signée"} : le règlement de l'acompte (ou de la totalité) confirmera le dossier.`,
    };
  return RESERVATION_STATUS[status];
}

/**
 * L'issue d'un dossier : son statut, ou pour un dossier archivé ce qu'il était avant de l'être
 * quand il a été annulé ou refusé. Un dossier archivé après son événement reste « archivée ».
 */
export function issueDossier(r: {
  status: string;
  cancelledAt?: Date | null;
  refusalReason?: string | null;
}): ReservationStatus {
  if (r.status !== "archivee") return r.status as ReservationStatus;
  if (r.cancelledAt) return "annulee";
  if (r.refusalReason) return "refusee";
  return "archivee";
}

/** Statuts qui occupent l'espace (bloquent le créneau pour les autres). */
export const STATUTS_OCCUPANTS: ReservationStatus[] = [
  "a_traiter",
  "en_traitement",
  "acceptee",
  "a_regler",
  "confirmee",
];
/**
 * Statuts dont les créneaux se voient au planning : ceux qui occupent l'espace, et « terminée »
 * pour qu'une semaine passée montre ce qui a eu lieu (la tâche « terminer » clôt d'elle-même un
 * dossier confirmé une fois son dernier créneau passé). Un dossier terminé n'occupe plus rien.
 */
export const STATUTS_PLANNING: ReservationStatus[] = [...STATUTS_OCCUPANTS, "terminee"];
/**
 * Les mêmes ensembles en FAMILLES de statuts : ce que lisent les requêtes (colonne `famille`
 * du dossier). Un circuit peut créer ses propres statuts ; chacun se range dans la famille d'un
 * statut principal, et « Complément demandé » dans celle d'« À traiter ».
 */
export const FAMILLES_OCCUPANTES: ReservationStatus[] = STATUTS_OCCUPANTS.filter(
  (s) => s !== "en_traitement",
);
export const FAMILLES_PLANNING: ReservationStatus[] = [...FAMILLES_OCCUPANTES, "terminee"];
/**
 * Le statut du socle sous lequel le reste de l'application lit un dossier : son statut s'il est
 * du socle, sinon sa famille (un statut créé par un circuit se lit comme ceux de sa famille).
 */
export function statutSocle(r: { status: string; famille?: string | null }): string {
  return r.status in RESERVATION_STATUS || !r.famille ? r.status : r.famille;
}
/**
 * Le statut sous lequel un dossier se lit au planning, ou null s'il n'y figure pas. Un dossier
 * archivé y reste « terminée » : ses créneaux encore prévus ont eu lieu (un dossier refusé ou
 * annulé voit les siens annulés avant d'être archivé), et une semaine ancienne ne se vide pas.
 */
export function statutPlanning(status: string): ReservationStatus | null {
  if (status === "archivee") return "terminee";
  return STATUTS_PLANNING.includes(status as ReservationStatus)
    ? (status as ReservationStatus)
    : null;
}
/** Statuts fermement acquis (l'usager peut compter dessus). */
export const STATUTS_FERMES: ReservationStatus[] = ["acceptee", "a_regler", "confirmee"];

/** Transitions admises depuis chaque statut (le reste est refusé par le serveur). */
export const TRANSITIONS: Record<ReservationStatus, ReservationStatus[]> = {
  a_traiter: ["en_traitement", "acceptee", "confirmee", "refusee", "annulee"],
  en_traitement: ["a_traiter", "acceptee", "confirmee", "refusee", "annulee"],
  acceptee: ["a_regler", "confirmee", "annulee", "en_traitement"],
  a_regler: ["confirmee", "annulee"],
  confirmee: ["terminee", "annulee"],
  terminee: ["archivee"],
  refusee: ["archivee", "a_traiter"],
  annulee: ["archivee"],
  archivee: [],
};

/** Les étapes du suivi (frise d'avancement) : la position d'un statut sur la frise. */
export const ETAPES: { cle: string; label: string; statuts: ReservationStatus[] }[] = [
  { cle: "demande", label: "Demande", statuts: ["a_traiter", "en_traitement"] },
  { cle: "signature", label: "Signature", statuts: ["acceptee"] },
  { cle: "confirmation", label: "Confirmée", statuts: ["a_regler", "confirmee"] },
  { cle: "terminee", label: "Terminée", statuts: ["terminee", "archivee"] },
];

/**
 * Les étapes de la frise d'un dossier. Quand un acompte est attendu, une étape « Acompte »
 * s'intercale entre la signature et la confirmation : un dossier signé y attend son règlement.
 * Sur un parcours qui ne fait pas signer (`sansSignature`), l'étape « Signature » disparaît.
 */
export function etapesFrise(acompte: boolean, sansSignature = false): typeof ETAPES {
  const base = sansSignature ? ETAPES.filter((e) => e.cle !== "signature") : ETAPES;
  if (!acompte) return base;
  return base.flatMap((e) =>
    e.cle === "confirmation"
      ? [
          { cle: "acompte", label: "Acompte", statuts: ["a_regler"] as ReservationStatus[] },
          { ...e, statuts: ["confirmee"] as ReservationStatus[] },
        ]
      : [e],
  );
}

/** Un acompte est-il attendu sur ce dossier ? (module Paiements actif, dossier payant) */
export function acompteAttendu(
  r: { montantTtc: number; acompte: number },
  paiements: boolean,
): boolean {
  return paiements && r.montantTtc > 0 && r.acompte > 0;
}

export const RESERVATION_SOURCES: Record<string, string> = {
  portail: "Portail",
  backoffice: "Back-office",
};

// ── Usagers ──
export const ORGANISATION_TYPES: Record<string, string> = {
  association: "Association",
  entreprise: "Entreprise",
  particulier: "Particulier",
  service_interne: "Service de la collectivité",
  collectivite: "Autre collectivité",
  autre: "Autre",
};
export const ORGANISATION_TYPE_TEINTES: Record<string, string> = {
  association: "emerald",
  entreprise: "sky",
  particulier: "amber",
  service_interne: "violet",
  collectivite: "rose",
  autre: "slate",
};

// ── Tarifs, options, matériel ──
export const TARIF_UNITES: Record<string, string> = {
  heure: "Par heure",
  demi_journee: "Demi-journée",
  journee: "Journée",
  soiree: "Soirée",
  weekend: "Week-end",
  forfait: "Forfait",
};
export const OPTION_UNITES: Record<string, string> = {
  forfait: "Forfait",
  heure: "Par heure",
  unite: "Par unité",
};
/**
 * L'unité à la suite d'un prix, en forme courte : « 35 € · /heure », « 40 € · /unité /jour ».
 * Un forfait ne se divise pas : « 80 € · Forfait ».
 */
const UNITES_SUITE: Record<string, string> = {
  forfait: " · Forfait",
  heure: " · /heure",
  unite: " · /unité",
  jour: " · /unité /jour",
};
export function suiteUnite(unite: string): string {
  return UNITES_SUITE[unite] ?? ` · ${unite}`;
}

export const MATERIEL_UNITES: Record<string, string> = {
  gratuit: "Gratuit",
  forfait: "Forfait",
  unite: "Par unité",
  jour: "Par unité et par jour",
};

// ── Facturation ──
export const FACTURE_TYPES: Record<string, string> = {
  acompte: "Acompte",
  solde: "Solde",
  caution: "Caution",
  totale: "Totalité",
  complement: "Complément",
  avoir: "Avoir",
  frais: "Frais d'annulation",
};
export const FACTURE_STATUS: Record<string, { label: string; teinte: string }> = {
  a_payer: { label: "À payer", teinte: "amber" },
  payee: { label: "Payée", teinte: "emerald" },
  annulee: { label: "Annulée", teinte: "slate" },
  // Un avoir : la collectivité doit la somme à l'usager.
  a_rembourser: { label: "À rembourser", teinte: "violet" },
  remboursee: { label: "Remboursée", teinte: "sky" },
  // Une caution après retenue : rendue en partie, ou gardée en totalité.
  restit_part: { label: "Restituée en partie", teinte: "sky" },
  retenue: { label: "Retenue", teinte: "red" },
  // Un avoir qui annule une facture restée impayée : rien à rembourser.
  imputee: { label: "Sans remboursement", teinte: "slate" },
};
export const PAIEMENT_MODES: Record<string, string> = {
  regie: "Régie (sur place)",
  virement: "Virement",
  cheque: "Chèque",
  cb: "Carte bancaire",
  mandat: "Mandat administratif",
  gratuit: "Gratuité",
  // Écrit par le module PayFiP seulement : un agent ne le saisit pas.
  payfip: "En ligne (PayFiP)",
};
/** Les modes qu'un agent choisit en enregistrant un règlement. */
export const PAIEMENT_MODES_SAISIE: [string, string][] = Object.entries(PAIEMENT_MODES).filter(
  ([m]) => m !== "payfip",
);

// ── Subventions ──
export const SUBVENTION_TYPES: Record<string, string> = {
  fonctionnement: "Fonctionnement",
  projet: "Projet",
  exceptionnelle: "Exceptionnelle",
  investissement: "Investissement",
};
export const SUBVENTION_NATURES: Record<string, string> = {
  premiere: "Première demande",
  renouvellement: "Renouvellement",
};
export const CAMPAGNE_SUBVENTION_STATUS: Record<string, { label: string; teinte: string }> = {
  brouillon: { label: "En préparation", teinte: "slate" },
  ouverte: { label: "Dépôt ouvert", teinte: "emerald" },
  cloturee: { label: "Clôturée", teinte: "amber" },
};
export const SUBVENTION_STATUS: Record<string, { label: string; teinte: string }> = {
  brouillon: { label: "Brouillon", teinte: "slate" },
  deposee: { label: "Déposée", teinte: "amber" },
  instruction: { label: "En instruction", teinte: "sky" },
  avis: { label: "Avis de la commission", teinte: "violet" },
  votee: { label: "Votée", teinte: "emerald" },
  refusee: { label: "Refusée", teinte: "red" },
  versee: { label: "Versée", teinte: "emerald" },
};
export const AVIS_LABELS: Record<string, { label: string; teinte: string }> = {
  favorable: { label: "Favorable", teinte: "emerald" },
  reserve: { label: "Avec réserve", teinte: "amber" },
  defavorable: { label: "Défavorable", teinte: "red" },
};

// ── Pièces jointes ──
/** Les pièces comptables éditées par l'application : ni l'usager ni un agent ne les retire à la légère. */
export const DOCUMENTS_COMPTABLES = ["facture", "caution"];
/** Les documents officiels d'un dossier, édités par l'application. */
export const DOCUMENTS_OFFICIELS = ["convention", "avenant", ...DOCUMENTS_COMPTABLES];
export const DOCUMENT_KINDS: Record<string, string> = {
  photo: "Photo",
  reglement: "Règlement",
  plan: "Plan",
  piece: "Pièce justificative",
  convention: "Convention",
  avenant: "Avenant",
  facture: "Facture",
  caution: "Caution",
  etat_des_lieux: "État des lieux",
  attestation: "Attestation de valorisation",
  statuts: "Statuts",
  assurance: "Attestation d'assurance",
  dossier: "Dossier de demande de subvention",
  deliberation: "Délibération du conseil municipal",
  pv_ag: "Procès-verbal d'assemblée générale",
  comptes: "Comptes approuvés du dernier exercice",
  budget_previsionnel: "Budget prévisionnel",
  projet_action: "Projet financier d'une action",
  rib: "Relevé d'identité bancaire",
  cer: "Contrat d'engagement républicain signé",
  pouvoir: "Pouvoir ou mandat du signataire",
  rapport_cac: "Rapport du commissaire aux comptes",
  compte_rendu: "Compte rendu financier des actions subventionnées",
  composition_ca: "Composition du conseil d'administration",
  autre: "Autre",
};
/** Parent → (colonne de rattachement, catégorie de droits). */
export const DOCUMENT_PARENTS: Record<string, [string, PermissionCategory]> = {
  site: ["siteId", "espaces"],
  espace: ["espaceId", "espaces"],
  materiel: ["materielId", "materiel"],
  organisation: ["organisationId", "usagers"],
  reservation: ["reservationId", "reservations"],
  subvention: ["subventionId", "subventions"],
  etat_des_lieux: ["etatDesLieuxId", "reservations"],
};

// ── Espaces ──
export const ESPACE_STATUS: Record<string, { label: string; teinte: string }> = {
  actif: { label: "Actif", teinte: "emerald" },
  inactif: { label: "Inactif", teinte: "slate" },
  maintenance: { label: "En travaux", teinte: "amber" },
};
/**
 * Les secteurs : chaque espace en porte un, un agent en porte un ou aucun (transversal).
 * Règles dans src/lib/secteurs.ts.
 */
export const SECTEURS: Record<string, { label: string; teinte: string }> = {
  salle: { label: "Salles", teinte: "violet" },
  sport: { label: "Sports", teinte: "sky" },
};
/** Le secteur d'un espace (même liste). */
export const ESPACE_SECTEURS = SECTEURS;
export const JOURS_ISO: { iso: number; court: string; long: string }[] = [
  { iso: 1, court: "Lun.", long: "Lundi" },
  { iso: 2, court: "Mar.", long: "Mardi" },
  { iso: 3, court: "Mer.", long: "Mercredi" },
  { iso: 4, court: "Jeu.", long: "Jeudi" },
  { iso: 5, court: "Ven.", long: "Vendredi" },
  { iso: 6, court: "Sam.", long: "Samedi" },
  { iso: 7, court: "Dim.", long: "Dimanche" },
];
export const COULEURS_ESPACE = [
  "#e8336d",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#84cc16",
];

// ── Référentiels ──
export const REFERENTIAL_KINDS: Record<string, string> = {
  espace_nature: "Natures d'espace",
  evenement_nature: "Natures d'événement",
  equipement: "Équipements d'un espace",
  profil: "Profils tarifaires",
  materiel_categorie: "Catégories de matériel",
  doc_categorie: "Catégories de pièces",
  contrat_type: "Types de contrat du personnel",
  absence_motif: "Motifs d'absence du personnel",
  subvention_secteur: "Secteurs des demandes de subvention",
};
export const REFERENTIAL_SEEDS: Record<string, { label: string; code?: string; icon?: string }[]> =
  {
    espace_nature: [
      { label: "Salle de réunion", icon: "users" },
      { label: "Salle polyvalente", icon: "door-open" },
      { label: "Salle des fêtes", icon: "party-popper" },
      { label: "Auditorium", icon: "theater" },
      { label: "Gymnase", icon: "dumbbell" },
      { label: "Stade / terrain", icon: "flag" },
      { label: "Piscine", icon: "waves" },
      { label: "Dojo", icon: "dumbbell" },
      { label: "Salle de danse", icon: "music" },
      { label: "Atelier", icon: "wrench" },
      { label: "Bureau", icon: "building-2" },
      { label: "Espace extérieur", icon: "trees" },
      { label: "Chapiteau / barnum", icon: "store" },
    ],
    evenement_nature: [
      { label: "Réunion" },
      { label: "Assemblée générale" },
      { label: "Formation" },
      { label: "Activité sportive" },
      { label: "Activité culturelle" },
      { label: "Spectacle" },
      { label: "Fête familiale" },
      { label: "Séminaire" },
      { label: "Conférence" },
      { label: "Exposition" },
      { label: "Vide-grenier / brocante" },
      { label: "Autre" },
    ],
    equipement: [
      { label: "Wi-Fi", icon: "wifi" },
      { label: "Vidéoprojecteur", icon: "projector" },
      { label: "Écran", icon: "tv" },
      { label: "Sonorisation", icon: "speaker" },
      { label: "Micro", icon: "mic" },
      { label: "Cuisine", icon: "utensils" },
      { label: "Réfrigérateur", icon: "snowflake" },
      { label: "Tables", icon: "table" },
      { label: "Chaises", icon: "armchair" },
      { label: "Scène", icon: "theater" },
      { label: "Vestiaires", icon: "door-open" },
      { label: "Douches", icon: "waves" },
      { label: "Parking", icon: "car" },
      { label: "Accès PMR", icon: "accessibility" },
      { label: "Climatisation", icon: "snowflake" },
      { label: "Chauffage", icon: "flame" },
      { label: "Tableau blanc", icon: "clipboard" },
      { label: "Piano", icon: "music" },
    ],
    profil: [
      { label: "Particulier de la commune", code: "particulier_commune" },
      { label: "Particulier extérieur", code: "particulier_exterieur" },
      { label: "Association de la commune", code: "association_commune" },
      { label: "Association extérieure", code: "association_exterieure" },
      { label: "Entreprise", code: "entreprise" },
      { label: "Service de la collectivité", code: "service_interne" },
      { label: "Autre collectivité", code: "collectivite" },
    ],
    materiel_categorie: [
      { label: "Mobilier", icon: "armchair" },
      { label: "Vaisselle", icon: "utensils" },
      { label: "Électronique", icon: "plug-zap" },
      { label: "Véhicule", icon: "car" },
      { label: "Signalétique", icon: "flag" },
      { label: "Autre", icon: "package" },
    ],
    doc_categorie: [
      { label: "Attestation d'assurance" },
      { label: "Statuts" },
      { label: "Pièce d'identité" },
      { label: "Justificatif de domicile" },
      { label: "Convention" },
      { label: "Facture" },
      { label: "Règlement intérieur" },
      { label: "Plan" },
      { label: "Programme de l'événement" },
      { label: "Autre" },
    ],
    contrat_type: [
      { label: "Fonctionnaire titulaire", code: "titulaire" },
      { label: "Fonctionnaire stagiaire", code: "stagiaire" },
      { label: "Contractuel CDD", code: "cdd" },
      { label: "Contractuel CDI", code: "cdi" },
      { label: "Vacataire", code: "vacataire" },
      { label: "Apprenti", code: "apprenti" },
      { label: "Mis à disposition", code: "mad" },
    ],
    absence_motif: [
      { label: "Congés annuels", code: "conges", icon: "sun" },
      { label: "RTT", code: "rtt", icon: "calendar-minus" },
      { label: "Maladie", code: "maladie", icon: "thermometer" },
      { label: "Formation", code: "formation", icon: "graduation-cap" },
      { label: "Récupération", code: "recuperation", icon: "clock" },
      { label: "Autre", code: "autre" },
    ],
    subvention_secteur: [
      { label: "Sport", code: "sport", icon: "dumbbell" },
      { label: "Culture", code: "culture", icon: "music" },
      { label: "Solidarité", code: "solidarite", icon: "handshake" },
      { label: "Jeunesse et éducation", code: "jeunesse", icon: "graduation-cap" },
      { label: "Cadre de vie", code: "cadre_de_vie", icon: "trees" },
      { label: "Autre", code: "autre" },
    ],
  };

/** Ordre d'affichage des listes : le plus critique en premier, le sain en dernier. */
export const STATUS_RANK: Record<string, number> = { danger: 0, warning: 1, info: 2, success: 3 };
export function statusRank(status: string | null | undefined): number {
  return status != null && status in STATUS_RANK ? STATUS_RANK[status] : 4;
}
