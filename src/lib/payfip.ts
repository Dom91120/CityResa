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

/** L'objet du paiement : 100 caractères au plus, lettres sans accent, chiffres et espaces. */
export function objetDe(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100)
    .trim();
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

/** L'`idOp` d'une réponse à `creerPaiementSecurise`. */
export function lireIdOp(xml: string): string | null {
  const v = baliseXml(xml, "idOp");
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

/** Une opération PayFiP s'ouvre dans le quart d'heure : en deçà, la même sert à nouveau. */
export const PAYFIP_REPRISE_MS = 10 * 60_000;
/** Sans résultat passé ce délai, la tentative est dite expirée… */
export const PAYFIP_EXPIRATION_MS = 24 * 3_600_000;
/** … mais elle reste relue pendant ce délai : seul PayFiP clôt une tentative pour de bon. */
export const PAYFIP_RELECTURE_MS = 7 * 24 * 3_600_000;

export function reprenable(createdAt: Date, now = new Date()): boolean {
  return now.getTime() - createdAt.getTime() < PAYFIP_REPRISE_MS;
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

/** La mention portée par le règlement (« autorisation 123456 »). */
export function referencePaiement(resultrans: string, numauto: string): string {
  const moyen = resultrans.toUpperCase() === "V" ? "Prélèvement" : "Carte";
  return numauto ? `${moyen} · autorisation ${numauto}` : moyen;
}
