/**
 * La présentation des éditions (convention de mise à disposition, avenant, facture, attestation
 * de valorisation), reprise du dossier
 * de demande de subvention, lui-même calqué sur le formulaire de la Ville : Arial noir, en-tête
 * avec le cadre de références, cartouche gris, articles sous bandeau noir, tableaux encadrés,
 * données du dossier à l'encre bleue, numéro de page en pied.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { escapeHtml } from "@/server/email-templates";
import type { MargesPdf } from "@/server/pdf";

/** Les marges de la feuille : celles du dossier de subvention. */
export const MARGES_ACTE: MargesPdf = {
  top: "10.6mm",
  right: "12.4mm",
  bottom: "25mm",
  left: "12.4mm",
};

export const pa = (s: string | null | undefined) => escapeHtml(s ?? "");
/** Une donnée du dossier, à l'encre bleue pour la distinguer du texte de l'acte. */
export const va = (s: string | null | undefined) =>
  s?.trim() ? `<span class="v">${pa(s)}</span>` : "";

let logoVille: string | null | undefined;
/** Le logo de la Ville livré avec l'application, à défaut de logo dans Paramètres. */
function logoParDefaut(): string | null {
  if (logoVille === undefined) {
    try {
      const octets = readFileSync(
        join(process.cwd(), "public", "img", "subvention", "logo-ville.png"),
      );
      logoVille = `data:image/png;base64,${octets.toString("base64")}`;
    } catch {
      logoVille = null;
    }
  }
  return logoVille;
}

/** Le logo d'une édition : celui de Paramètres, à défaut celui de la Ville. */
export function logoEdition(logo: string | null | undefined): string | null {
  return logo || logoParDefaut();
}

export const CSS_ACTE = `
* { box-sizing: border-box; }
body { font-family: Arial, "Liberation Sans", Helvetica, sans-serif; font-size: 11pt; color: #000; line-height: 1.2; margin: 0; }
/* Comme dans le dossier de subvention : la feuille a 1,24 cm de marge, le texte 2,5 cm. */
.corps { padding: 0 1.26cm; }
p { margin: 0 0 7px; }
ul { margin: 4px 0 8px; padding-left: 40px; }
.v { color: #1f3a93; }
.pre { white-space: pre-wrap; }
.justifie { text-align: justify; }
.petit { font-size: 8.5pt; }
.i { font-style: italic; }
.tete { display: flex; align-items: flex-start; justify-content: space-between; margin: 0.15cm -1.26cm 1cm; }
.marque { display: flex; align-items: center; gap: 18px; }
.marque img { height: 92px; max-width: 110px; object-fit: contain; }
.marque .nom { font-weight: 700; font-size: 13pt; max-width: 110px; }
.marque h1 { font-family: Montserrat, "Arial Black", Arial, sans-serif; font-weight: 800; font-size: 24pt; line-height: 1.02; margin: 0; padding-left: 18px; border-left: 1px solid #000; }
.cadre { border: 0.5pt solid #000; padding: 7px 9px 10px; width: 6.29cm; min-height: 2.95cm; flex-shrink: 0; font-family: Calibri, Carlito, Arial, sans-serif; font-size: 11pt; margin-right: 1px; }
.cadre .t { font-weight: 700; border-bottom: 1.5px solid #000; padding-bottom: 4px; margin-bottom: 10px; }
.cartouche { border: 0.6pt solid #000; text-align: center; font-weight: 700; margin: 0 1px 18px 0; }
.cartouche .haut { background: #f2f2f2; padding: 14px 10px; font-size: 12pt; }
.cartouche .bas { background: #d9d9d9; border-top: 0.5pt solid #000; padding: 12px 10px; font-size: 15pt; }
.bandeau { background: #000; color: #fff; font-weight: 700; font-size: 13pt; padding: 8px 9px; margin: 18px 0 12px; display: flex; gap: 14px; break-after: avoid; }
.st { font-weight: 700; text-decoration: underline; margin: 14px 0 8px; break-after: avoid; }
.ligne { margin: 0 0 8px; }
table { border-collapse: collapse; width: 100%; margin: 0 0 10px; }
td, th { border: 0.5pt solid #000; padding: 3px 6px; text-align: left; vertical-align: top; font-weight: 400; }
th { background: #f2f2f2; font-weight: 700; }
tr { break-inside: avoid; }
/* Un tableau court (le décompte) ne se coupe pas entre deux pages. */
table.entier { break-inside: avoid; }
td.num, th.num { text-align: right; white-space: nowrap; }
td.lib { width: 31.2%; font-weight: 700; }
tr.total td { background: #d9d9d9; font-weight: 700; }
.boite { border: 0.6pt solid #000; padding: 8px; margin: 0 1px 12px 0; }
.signatures { display: flex; border: 0.6pt solid #000; margin: 22px 1px 0 0; break-inside: avoid; }
.signatures > div { flex: 1; padding: 10px 8px; min-height: 130px; }
.signatures > div + div { border-left: 0.6pt solid #000; }
.signatures .t { font-weight: 700; text-decoration: underline; margin-bottom: 8px; }
/* Une pièce d'une page (la facture) : mêmes éléments, espacements resserrés. */
.serre .tete { margin-bottom: 0.6cm; }
.serre .cartouche { margin-bottom: 12px; }
.serre .cartouche .haut { padding: 9px 10px; }
.serre .cartouche .bas { padding: 8px 10px; font-size: 14pt; }
.serre .bandeau { font-size: 12pt; padding: 6px 9px; margin: 12px 0 8px; }
.serre table { margin-bottom: 8px; }
/* Une seule signature (attestation) : la case de la collectivité, à droite. */
.signatures.seule { width: 50%; margin: 14px 1px 0 auto; }
.signatures.seule > div { min-height: 95px; }
/* Un ensemble qui ne se coupe pas : la signature ne part jamais seule sur une page. */
.ensemble { break-inside: avoid; }
/* Un tableau à nombreuses colonnes. */
table.serre { font-size: 10pt; table-layout: fixed; }
/* Les intitulés de montants passent sur deux lignes pour laisser la place au libellé. */
table.serre th.num { white-space: normal; }
.signe { display: inline-block; border: 2px solid #1f3a93; color: #1f3a93; padding: 3px 9px; font-weight: 700; margin: 6px 0; }
`;

/** Un article sous son bandeau noir, numéroté comme les fiches du dossier de subvention. */
export function bandeauActe(numero: string | number, titre: string): string {
  return `<div class="bandeau"><span>${numero}</span><span>${titre}</span></div>`;
}

/**
 * Le haut de la première page : le logo et le titre de l'acte, le cadre des références à droite,
 * puis le cartouche gris (objet de l'acte, lieu).
 */
export function enteteActe(a: {
  collectivite: string;
  logo: string | null | undefined;
  /** Le titre, sur plusieurs lignes. */
  titre: string[];
  /** Les lignes du cadre : libellé et valeur (non échappée). */
  references: [string, string][];
  /** Remplace le cadre des références (le QR code d'une feuille de salle). */
  droite?: string;
  cartoucheHaut: string;
  cartoucheBas: string;
}): string {
  const logo = logoEdition(a.logo);
  return `<div class="tete">
<div class="marque">${logo ? `<img src="${logo}" alt="${pa(a.collectivite)}">` : `<div class="nom">${pa(a.collectivite)}</div>`}<h1>${a.titre.map(pa).join("<br>")}</h1></div>
${a.droite ?? `<div class="cadre"><div class="t">Références</div>${a.references.map(([l, x]) => `${pa(l)} : ${va(x)}`).join("<br>")}</div>`}
</div>
<div class="cartouche"><div class="haut">${a.cartoucheHaut}</div><div class="bas">${a.cartoucheBas}</div></div>`;
}

/**
 * Le document complet d'un acte ; `serre` resserre les espacements d'une pièce d'une page, `css`
 * ajoute les règles propres à une édition.
 */
export function documentActe(corps: string, serre = false, css = ""): string {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>${CSS_ACTE}${css}</style></head><body><div class="corps${serre ? " serre" : ""}">
${corps}
</div></body></html>`;
}

/** Le cadre des deux signatures : la collectivité à gauche, l'occupant à droite. */
export function signaturesActe(collectivite: string, occupant: string): string {
  return `<div class="signatures"><div><div class="t">Pour la collectivité</div>${collectivite}</div><div><div class="t">L'occupant</div>${occupant}</div></div>`;
}
