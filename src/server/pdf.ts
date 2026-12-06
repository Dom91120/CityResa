/**
 * Rendu PDF (HTML → PDF par Chromium headless, via Puppeteer). Les gabarits sont du HTML,
 * la mise en page du CSS, le navigateur fait le reste.
 */
import puppeteer, { type Browser } from "puppeteer";

let navigateur: Promise<Browser> | null = null;

async function obtenirNavigateur(): Promise<Browser> {
  if (!navigateur) {
    navigateur = puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
    });
    navigateur.catch(() => {
      navigateur = null;
    });
  }
  const b = await navigateur;
  if (!b.connected) {
    navigateur = null;
    return obtenirNavigateur();
  }
  return b;
}

export type MargesPdf = { top: string; right: string; bottom: string; left: string };

export type OptionsPdf = {
  format?: "A4" | "A3";
  paysage?: boolean;
  /** Le numéro de page, centré en pied (dossiers de plusieurs pages). */
  numeroPages?: boolean;
};

/** Un document HTML complet → les octets du PDF (A4 portrait par défaut ; A3 et paysage pour les plannings). */
export async function htmlVersPdf(
  html: string,
  marges: MargesPdf = { top: "18mm", right: "16mm", bottom: "18mm", left: "16mm" },
  opts: OptionsPdf = {},
): Promise<Buffer> {
  const b = await obtenirNavigateur();
  const page = await b.newPage();
  try {
    await page.setContent(html, { waitUntil: "load", timeout: 30_000 });
    const pdf = await page.pdf({
      format: opts.format ?? "A4",
      landscape: opts.paysage ?? false,
      printBackground: true,
      margin: marges,
      preferCSSPageSize: false,
      displayHeaderFooter: opts.numeroPages ?? false,
      headerTemplate: "<span></span>",
      footerTemplate:
        '<div style="width:100%;text-align:center;font-family:Calibri,Carlito,Arial,sans-serif;font-size:11pt;color:#000"><span class="pageNumber"></span></div>',
    });
    return Buffer.from(pdf);
  } finally {
    await page.close().catch(() => {});
  }
}

/** Réponse HTTP d'un PDF (en ligne par défaut). */
export function reponsePdf(octets: Buffer, filename: string, attachment = false): Response {
  return new Response(new Uint8Array(octets), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${attachment ? "attachment" : "inline"}; filename="${filename}"`,
      "Content-Length": String(octets.length),
    },
  });
}
