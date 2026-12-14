/**
 * PayFiP (DGFiP), mode « Régie web service » : règles pures. Le paiement se fait en deux appels
 * SOAP au service `PaiementSecuriseService` :
 *  - `creerPaiementSecurise` (numéro client, exercice, référence, objet, montant en centimes,
 *    courriel, adresses de notification et de retour, mode de saisie) rend un `idOp` ;
 *    l'usager est envoyé sur la page de paiement de PayFiP avec cet identifiant ;
 *  - `recupererDetailPaiementSecurise(idOp)` rend le résultat (`resultrans`), relu à chaque
 *    retour ou notification : rien de ce que le navigateur rapporte n'est cru sur parole.
 * Les enveloppes sont écrites et lues ici, sans dépendance ; l'accès réseau et la base vivent
 * dans `src/server/payfip.ts`.
 */
import { parisDateTimeToInstant } from "@/lib/paris-time";

/** Adresse du service en production (surchargée par la variable d'environnement PAYFIP_URL). */
export const PAYFIP_URL_DEFAUT = "https://www.payfip.gouv.fr/tpa/services/securite";

const NS_SERVICE =
  "http://securite.service.tpa.cp.finances.gouv.fr/services/mas_securite/contrat_paiement_securise/PaiementSecuriseService";

// ── Modes ──

export type ModePayfip = "simulateur" | "test" | "activation" | "production";

/** mode → (libellé, aide) */
export const MODES_PAYFIP: Record<ModePayfip, [string, string]> = {
  simulateur: [
    "Simulateur intégré (aucun appel à PayFiP)",
    "Un écran de CityRésa tient lieu de page de paiement : rien n'est encaissé.",
  ],
  test: [
    "Test PayFiP (saisie T)",
    "Paiements fictifs sur la plateforme PayFiP, avec les cartes de test de la DGFiP.",
  ],
  activation: [
    "Activation PayFiP (saisie X)",
    "Le paiement de validation demandé par la DGFiP avant l'ouverture du service.",
  ],
  production: ["Production (saisie W)", "Paiements réels, encaissés par la régie."],
};

export function lireModePayfip(v: unknown): ModePayfip {
  return typeof v === "string" && v in MODES_PAYFIP ? (v as ModePayfip) : "simulateur";
}

/** Le champ `saisie` de PayFiP ; le simulateur se présente comme un test. */
export function saisieDe(mode: ModePayfip): "T" | "X" | "W" {
  return mode === "production" ? "W" : mode === "activation" ? "X" : "T";
}

/** Un numéro client PayFiP : six chiffres. */
/**
 * La régie d'un service est-elle raccordée à PayFiP ? Il lui faut son numéro client, attribué à
 * la signature de sa convention ; le simulateur s'en passe. Une facture dont le dossier n'a pas
 * de service, ou dont le service n'a pas de régie, ne se règle pas en ligne.
 */
export function regieRaccordee(
  mode: ModePayfip,
  numcliService: string | null | undefined,
): boolean {
  return mode === "simulateur" || numcliValide(numcliService ?? "");
}

export function numcliValide(v: string): boolean {
  return /^\d{6}$/.test(v);
}

// ── Ce qui se paie en ligne ──

/** Bornes d'un paiement par carte sur PayFiP (euros). */
export const PAYFIP_MONTANT_MIN = 1;
export const PAYFIP_MONTANT_MAX = 100_000;

/**
 * La pièce se règle-t-elle en ligne ? Une facture encore due, pour ce qu'il en reste. Une caution
 * est un dépôt de garantie, pas une recette : elle ne passe pas par PayFiP ; un avoir se rembourse.
 */
export function payableEnLigne(f: { type: string; status: string }, reste: number): boolean {
  if (f.type === "caution" || f.type === "avoir" || f.status !== "a_payer") return false;
  return reste >= PAYFIP_MONTANT_MIN && reste <= PAYFIP_MONTANT_MAX;
}

/** Un montant en euros → centimes (l'unité de PayFiP). */
export function enCentimes(montant: number): number {
  return Math.round(montant * 100);
}

/**
 * La référence de la dette (`refdet`) : le numéro de la facture, en lettres et chiffres (6 à 30).
 * Un règlement partiel déjà reçu ajoute un rang (« F260012R1 »), pour que PayFiP ne prenne pas le
 * paiement du reste pour un doublon.
 */
export function refdetDe(numero: string, rang = 0): string {
  const base = numero
    .normalize("NFD")
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase();
  const suffixe = rang > 0 ? `R${rang}` : "";
  return (base.slice(0, 30 - suffixe.length) + suffixe).padStart(6, "0");
}

/** L'objet du paiement : moins de 100 caractères, lettres sans accent, chiffres et espaces. */
export function objetDe(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 99)
    .trim();
}

/**
 * L'exercice transmis (`exer`) : l'année de la facture, que PayFiP n'accepte que si elle est
 * l'année en cours ou la précédente. Une facture plus ancienne part sur l'exercice précédent :
 * la régie la retrouve par sa référence.
 */
export function exerDe(anneeFacture: number, anneeCourante: number): number {
  return Math.min(anneeCourante, Math.max(anneeFacture, anneeCourante - 1));
}

/**
 * PayFiP accepte-t-il cette adresse de notification ou de retour ? En http(s), sans indication
 * de port, de moins de 250 caractères (contrôles de l'annexe 8 du guide). Qu'elle soit joignable
 * depuis Internet ne se vérifie pas ici.
 */
export function adressePayfipValide(url: string): boolean {
  if (url.length >= 250) return false;
  try {
    const u = new URL(url);
    return (u.protocol === "https:" || u.protocol === "http:") && u.port === "";
  } catch {
    return false;
  }
}

/** En test et en activation, PayFiP n'accepte qu'un montant sans centimes. */
export function montantDEssaiAccepte(centimes: number): boolean {
  return centimes % 100 === 0;
}

/** La page de paiement de PayFiP pour une opération, d'après l'adresse du service. */
export function urlPagePaiement(urlService: string, idOp: string): string {
  const u = new URL("../paiementws.web", urlService);
  u.searchParams.set("idop", idOp);
  return u.toString();
}

/** L'origine de la page de paiement (pour la directive CSP `form-action`) ; null si illisible. */
export function originePayfip(urlService: string | undefined): string | null {
  try {
    return new URL(urlService || PAYFIP_URL_DEFAUT).origin;
  } catch {
    return null;
  }
}

// ── Enveloppes SOAP ──

function x(v: string | number): string {
  return String(v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function enveloppe(operation: string, corps: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:pai="${NS_SERVICE}"><soapenv:Header/><soapenv:Body><pai:${operation}><arg0>${corps}</arg0></pai:${operation}></soapenv:Body></soapenv:Envelope>`;
}

export type DemandePaiement = {
  numcli: string;
  exer: number;
  refdet: string;
  objet: string;
  /** En centimes. */
  montant: number;
  mel: string;
  urlnotif: string;
  urlredirect: string;
  saisie: "T" | "X" | "W";
};

export function enveloppeCreerPaiement(d: DemandePaiement): string {
  return enveloppe(
    "creerPaiementSecurise",
    `<exer>${x(d.exer)}</exer><mel>${x(d.mel)}</mel><montant>${x(d.montant)}</montant><numcli>${x(d.numcli)}</numcli><objet>${x(d.objet)}</objet><refdet>${x(d.refdet)}</refdet><saisie>${x(d.saisie)}</saisie><urlnotif>${x(d.urlnotif)}</urlnotif><urlredirect>${x(d.urlredirect)}</urlredirect>`,
  );
}

export function enveloppeDetailPaiement(idOp: string): string {
  return enveloppe("recupererDetailPaiementSecurise", `<idOp>${x(idOp)}</idOp>`);
}

/** `recupererDetailClient` : le paramétrage d'un numéro client, tel que PayFiP le connaît. */
export function enveloppeDetailClient(numcli: string): string {
  return enveloppe("recupererDetailClient", `<numcli>${x(numcli)}</numcli>`);
}

export type DetailClient = {
  numcli: string;
  /** Pour une régie : son libellé, celui du client, celui du budget. */
  libelles: string[];
};

/** Le détail d'une réponse à `recupererDetailClient` ; null si aucun libellé n'y figure. */
export function lireDetailClient(xml: string): DetailClient | null {
  const libelles = ["libelleN1", "libelleN2", "libelleN3"]
    .map((n) => baliseXml(xml, n) ?? "")
    .filter(Boolean);
  if (!libelles.length) return null;
  return { numcli: baliseXml(xml, "numcli") ?? "", libelles };
}

/** Le texte du premier élément de ce nom, quel que soit son préfixe ; null s'il est absent. */
export function baliseXml(xml: string, nom: string): string | null {
  const m = new RegExp(
    `<(?:[\\w.-]+:)?${nom}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w.-]+:)?${nom}>`,
  ).exec(xml);
  if (!m) return null;
  return m[1]
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

export type ErreurPayfip = { code: string; libelle: string; descriptif: string };

/** L'erreur portée par une réponse (faute SOAP fonctionnelle ou technique) ; null sinon. */
export function lireErreurPayfip(xml: string): ErreurPayfip | null {
  if (!/<(?:[\w.-]+:)?Fault[\s>]/.test(xml)) return null;
  return {
    code: baliseXml(xml, "code") ?? "",
    libelle: baliseXml(xml, "libelle") ?? baliseXml(xml, "faultstring") ?? "Erreur PayFiP",
    descriptif: baliseXml(xml, "descriptif") ?? "",
  };
}

/** P5 : PayFiP ne connaît pas encore le résultat (l'usager n'a pas fini, ou n'est jamais venu). */
export const PAYFIP_RESULTAT_INCONNU = "P5";
/** P1 : PayFiP ne connaît pas (ou plus) l'opération. */
export const PAYFIP_OPERATION_INCONNUE = "P1";

/** PayFiP tient pour abandonnée une opération restée deux heures sans résultat. */
export const PAYFIP_ABANDON_MS = 2 * 3_600_000;

/**
 * L'opération a-t-elle été purgée par PayFiP ? Un abandon avant la page de carte est effacé la
 * nuit suivante : l'opération répond alors P1, pour de bon. Sur une opération de moins de deux
 * heures, P1 serait une anomalie : on attend.
 */
export function operationPurgee(code: string, createdAt: Date, now = new Date()): boolean {
  return (
    code === PAYFIP_OPERATION_INCONNUE && now.getTime() - createdAt.getTime() >= PAYFIP_ABANDON_MS
  );
}

/**
 * L'`idOp` d'une réponse à `creerPaiementSecurise`. Le WSDL l'écrit `idOp`, les exemples du
 * guide `idop` : les deux se lisent.
 */
export function lireIdOp(xml: string): string | null {
  const v = baliseXml(xml, "idOp") ?? baliseXml(xml, "idop");
  return v && /^[A-Za-z0-9-]{8,64}$/.test(v) ? v : null;
}

export type DetailPaiement = {
  resultrans: string;
  /** En centimes. */
  montant: number | null;
  refdet: string;
  numcli: string;
  numauto: string;
  dattrans: string;
  heurtrans: string;
  /** T, X ou W tel que PayFiP le rend ; vide s'il ne le rend pas. */
  saisie: string;
  exer: string;
};

/** Le détail d'une réponse à `recupererDetailPaiementSecurise` ; null sans `resultrans`. */
export function lireDetailPaiement(xml: string): DetailPaiement | null {
  const resultrans = baliseXml(xml, "resultrans");
  if (!resultrans) return null;
  const m = Number.parseInt(baliseXml(xml, "montant") ?? "", 10);
  return {
    resultrans: resultrans.toUpperCase(),
    montant: Number.isFinite(m) ? m : null,
    refdet: baliseXml(xml, "refdet") ?? "",
    numcli: baliseXml(xml, "numcli") ?? "",
    numauto: baliseXml(xml, "numauto") ?? "",
    dattrans: baliseXml(xml, "dattrans") ?? "",
    heurtrans: baliseXml(xml, "heurtrans") ?? "",
    saisie: (baliseXml(xml, "saisie") ?? "").toUpperCase(),
    exer: baliseXml(xml, "exer") ?? "",
  };
}

/** `dattrans` (JJMMAAAA) et `heurtrans` (HHMM), heure de Paris → instant ; null si illisibles. */
export function instantTransaction(dattrans: string, heurtrans: string): Date | null {
  const d = /^(\d{2})(\d{2})(\d{4})$/.exec(dattrans);
  if (!d) return null;
  const h = /^(\d{2})(\d{2})$/.exec(heurtrans);
  return parisDateTimeToInstant(`${d[3]}-${d[2]}-${d[1]}`, h ? `${h[1]}:${h[2]}` : "12:00");
}

// ── Issue d'une tentative ──

export type IssuePayfip = "paye" | "abandonne" | "refuse" | "inconnu";

/** P : payé par carte ; V : payé par prélèvement ; A : abandon ; R, Z : refus. */
export function issueDe(resultrans: string): IssuePayfip {
  switch (resultrans.toUpperCase()) {
    case "P":
    case "V":
      return "paye";
    case "A":
      return "abandonne";
    case "R":
    case "Z":
      return "refuse";
    default:
      return "inconnu";
  }
}

/**
 * Le détail rendu par PayFiP est-il bien celui de la tentative ? Même référence, même montant,
 * même client, même exercice et même mode de saisie (un paiement de test ne solde pas une facture
 * ouverte en production) : sinon le paiement n'est pas imputé d'office, un agent le rapproche.
 */
export function ecartDetail(
  t: { refdet: string; montant: number; saisie: string; exer: number },
  d: DetailPaiement,
  numcli: string,
): string | null {
  if (d.refdet && d.refdet !== t.refdet) return `référence ${d.refdet} au lieu de ${t.refdet}`;
  if (d.montant !== null && d.montant !== enCentimes(t.montant))
    return `montant de ${(d.montant / 100).toFixed(2)} € au lieu de ${t.montant.toFixed(2)} €`;
  if (d.numcli && numcli && d.numcli !== numcli) return `numéro client ${d.numcli} inattendu`;
  if (d.saisie && d.saisie !== t.saisie)
    return `mode de saisie ${d.saisie} au lieu de ${t.saisie}${d.saisie === "W" ? "" : " (paiement de test ou d'activation)"}`;
  if (d.exer && d.exer !== String(t.exer)) return `exercice ${d.exer} au lieu de ${t.exer}`;
  return null;
}

export const PAIEMENT_EN_LIGNE_STATUS: Record<string, { label: string; teinte: string }> = {
  cree: { label: "En cours", teinte: "amber" },
  paye: { label: "Payé", teinte: "emerald" },
  a_rapprocher: { label: "À rapprocher", teinte: "red" },
  rapproche: { label: "Rapproché", teinte: "sky" },
  abandonne: { label: "Abandonné", teinte: "slate" },
  refuse: { label: "Refusé", teinte: "rose" },
  expire: { label: "Expiré", teinte: "slate" },
};

/** La page de paiement d'une opération s'ouvre dans le quart d'heure, et une seule fois. */
export const PAYFIP_VALIDITE_IDOP_MS = 15 * 60_000;
/** Première relecture d'office d'une tentative dont l'usager n'est pas revenu. */
export const PAYFIP_PREMIERE_RELECTURE_MS = 3 * 60_000;
/** Les relectures suivantes sont espacées d'au moins trente minutes (guide § 3.5.2.6)… */
export const PAYFIP_RELANCE_MS = 30 * 60_000;
/** … et d'une heure une fois la tentative expirée. */
export const PAYFIP_RELANCE_EXPIREE_MS = 3_600_000;
/** Sans résultat passé ce délai, la tentative est dite expirée… */
export const PAYFIP_EXPIRATION_MS = 24 * 3_600_000;
/** … mais elle reste relue pendant ce délai : seul PayFiP clôt une tentative pour de bon. */
export const PAYFIP_RELECTURE_MS = 7 * 24 * 3_600_000;

/**
 * Un paiement est-il peut-être en cours sur PayFiP ? Une tentative sans résultat, tant que sa
 * page de paiement peut encore être ouverte. Pendant ce quart d'heure la facture est verrouillée :
 * aucun autre paiement en ligne ne s'ouvre, pour ne pas la faire payer deux fois.
 */
export function paiementEnCours(t: { status: string; createdAt: Date }, now = new Date()): boolean {
  return t.status === "cree" && now.getTime() - t.createdAt.getTime() < PAYFIP_VALIDITE_IDOP_MS;
}

/** L'instant où le verrou d'une tentative sans résultat se lève. */
export function finDuVerrou(createdAt: Date): Date {
  return new Date(createdAt.getTime() + PAYFIP_VALIDITE_IDOP_MS);
}

export function expiree(createdAt: Date, now = new Date()): boolean {
  return now.getTime() - createdAt.getTime() > PAYFIP_EXPIRATION_MS;
}

/**
 * Une tentative se relit-elle encore auprès de PayFiP ? Tant qu'elle est en cours, puis sept jours
 * une fois expirée : un paiement dont le résultat arrive tard n'est pas perdu.
 */
export function relisible(status: string, createdAt: Date, now = new Date()): boolean {
  if (status === "cree") return true;
  return status === "expire" && now.getTime() - createdAt.getTime() < PAYFIP_RELECTURE_MS;
}

/**
 * Une tentative réclame-t-elle l'attention d'un agent ? Une somme reçue qui n'a pas pu être
 * imputée, ou une tentative restée un jour entier sans réponse de PayFiP (ni résultat, ni purge),
 * tant qu'elle se relit encore : la régie a peut-être encaissé ce que l'application ignore.
 */
export function aSurveiller(t: { status: string; createdAt: Date }, now = new Date()): boolean {
  if (t.status === "a_rapprocher") return true;
  return t.status === "expire" && relisible(t.status, t.createdAt, now);
}

/**
 * La tâche planifiée doit-elle relire cette tentative ? Pas dans les trois premières minutes
 * (l'usager est en train de payer), puis au plus toutes les trente minutes, toutes les heures
 * une fois expirée : PayFiP demande des relances espacées et pas de lecture par lot.
 */
export function relectureDue(
  t: { status: string; createdAt: Date; verifiedAt: Date | null },
  now = new Date(),
): boolean {
  if (!relisible(t.status, t.createdAt, now)) return false;
  const enCours = t.status === "cree";
  if (enCours && now.getTime() - t.createdAt.getTime() < PAYFIP_PREMIERE_RELECTURE_MS) return false;
  if (!t.verifiedAt) return true;
  return (
    now.getTime() - t.verifiedAt.getTime() >=
    (enCours ? PAYFIP_RELANCE_MS : PAYFIP_RELANCE_EXPIREE_MS)
  );
}

/** La mention portée par le règlement (« autorisation 123456 »). */
export function referencePaiement(resultrans: string, numauto: string): string {
  const moyen = resultrans.toUpperCase() === "V" ? "Prélèvement" : "Carte";
  return numauto ? `${moyen} · autorisation ${numauto}` : moyen;
}
