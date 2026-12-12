/**
 * Éditions au format calendrier : planning hebdomadaire d'un ou plusieurs espaces (A4 ou A3,
 * paysage, noir et blanc), feuille de salle avec QR code vers la version en ligne, semaine
 * type d'une saison. Règles pures dans src/lib/editions.ts, rendu HTML → PDF ici.
 */
import QRCode from "qrcode";
import { Prisma } from "@/generated/prisma/client";
import { STATUTS_FERMES } from "@/lib/constantes";
import {
  couloirs,
  type EvtSemaine,
  joursDeLaSemaine,
  plageAffichee,
  plageMinutes,
  projeter,
  type SerieHebdo,
  semaineType,
} from "@/lib/editions";
import { dateCourte, dateHeure, dateMoyenne, NOMS_JOURS_COURTS } from "@/lib/libelles";
import { parisMidnight } from "@/lib/paris-time";
import { type FiltresEvts, filtrerEvts } from "@/lib/planning-vues";
import { fenetre, occupationsPlanning } from "@/modules/planning/server";
import { bandeauActe, documentActe, enteteActe, logoEdition, MARGES_ACTE } from "@/server/acte-pdf";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { escapeHtml } from "@/server/email-templates";
import { htmlVersPdf } from "@/server/pdf";

const p = (s: string | null | undefined) => escapeHtml(s ?? "");

export type EspaceEdition = { id: number; name: string; site: string };

/**
 * Les occupations d'une semaine (créneaux vivants et blocages) projetées sur ses jours ; les
 * filtres du planning, s'il y en a, écartent des créneaux mais jamais un blocage.
 */
export async function occupationsSemaine(
  espaceIds: number[],
  lundi: string,
  filtres?: FiltresEvts,
): Promise<EvtSemaine[]> {
  const jours = joursDeLaSemaine(lundi);
  const occ = await occupationsPlanning(espaceIds, fenetre("semaine", lundi));
  const blocages = occ.blocages;
  const creneaux = filtres ? filtrerEvts(occ.creneaux, filtres) : occ.creneaux;
  return projeter(
    [
      ...creneaux.map((c) => ({
        startAt: c.startAt,
        endAt: c.endAt,
        titre: c.titre,
        sousTitre: c.qui,
        genre: "reservation" as const,
        espaceId: c.espaceId,
      })),
      ...blocages.map((b) => ({
        startAt: b.startAt,
        endAt: b.endAt,
        titre: b.motif ? `Fermé · ${b.motif}` : "Fermé",
        sousTitre: "",
        genre: "blocage" as const,
        espaceId: b.espaceId,
      })),
    ],
    jours,
  );
}

/**
 * Les séries hebdomadaires acquises (dossiers acceptés, signés ou confirmés) des espaces sur une
 * saison, ramenées sur une semaine. Une demande encore à traiter n'y figure pas : la semaine type
 * décrit ce qui est accordé, pas ce qui est demandé.
 */
export async function seriesSemaineType(
  espaceIds: number[],
  saison: { debut: string; fin: string },
): Promise<SerieHebdo[]> {
  if (!espaceIds.length) return [];
  const de = parisMidnight(saison.debut);
  const a = new Date(parisMidnight(saison.fin).getTime() + 86_400_000);
  const dossiers = await prisma.reservation.findMany({
    where: {
      espaceId: { in: espaceIds },
      status: { in: STATUTS_FERMES },
      recurrence: { not: Prisma.DbNull },
      creneaux: { some: { status: "prevu", startAt: { gte: de, lt: a } } },
    },
    include: {
      organisation: { select: { name: true } },
      user: { select: { firstName: true, lastName: true } },
      creneaux: { where: { status: "prevu", startAt: { gte: de, lt: a } } },
    },
  });
  return semaineType(
    dossiers.map((d) => ({
      id: d.id,
      numero: d.numero,
      title: d.title,
      qui: d.organisation?.name ?? (d.user ? `${d.user.firstName} ${d.user.lastName}`.trim() : ""),
      espaceId: d.espaceId,
      recurrence: d.recurrence,
      creneaux: d.creneaux,
    })),
  );
}

/** Les séries d'une semaine type, au format des événements d'une grille (jour = rang ISO). */
export function evtsDeSeries(series: readonly SerieHebdo[]): EvtSemaine[] {
  return series.map((s) => ({
    jour: s.jour,
    debutMin: s.debutMin,
    finMin: s.finMin,
    titre: s.titre,
    sousTitre: `${s.qui} · ${s.nb} séance${s.nb > 1 ? "s" : ""}${s.horsVacances ? " · hors vacances" : ""}`,
    genre: "reservation" as const,
    espaceId: s.espaceId,
  }));
}

/** Un QR code SVG (sans marge) vers une adresse. */
export async function qrSvg(url: string): Promise<string> {
  return QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M" });
}

/**
 * La présentation du dossier de subvention, à l'échelle d'une feuille en paysage : Arial noir, logo
 * et titre, cadre des références, bandeau noir au nom de l'espace, numéro de page. La grille reste
 * en noir et blanc, pour l'impression.
 */
const CSS_PLANNING = `
  * { box-sizing: border-box; }
  body { font-family: Arial, "Liberation Sans", Helvetica, sans-serif; color: #000; margin: 0; font-size: 9pt; }
  .page { page-break-after: always; }
  .page:last-child { page-break-after: auto; }
  .tete { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 3mm; }
  .marque { display: flex; align-items: center; gap: 12px; }
  .marque img { height: 15mm; max-width: 22mm; object-fit: contain; }
  .marque .nom { font-weight: 700; font-size: 11pt; max-width: 30mm; }
  .marque h1 { font-family: Montserrat, "Arial Black", Arial, sans-serif; font-weight: 800; font-size: 19pt; line-height: 1.05; margin: 0; padding: 4px 0 4px 12px; border-left: 1px solid #000; }
  .cadre { border: 0.5pt solid #000; padding: 4px 8px 5px; min-width: 70mm; font-family: Calibri, Carlito, Arial, sans-serif; font-size: 9.5pt; line-height: 1.25; }
  .cadre .t { font-weight: 700; border-bottom: 1.5px solid #000; padding-bottom: 2px; margin-bottom: 3px; }
  .bandeau { background: #000; color: #fff; font-weight: 700; font-size: 12pt; padding: 5px 8px; margin-bottom: 2mm; display: flex; justify-content: space-between; align-items: baseline; gap: 14px; }
  .bandeau .site { font-weight: 400; font-size: 10pt; }
  .grille { display: grid; grid-template-columns: 34px repeat(7, 1fr); border: 0.5pt solid #000; }
  .grille .coin, .grille .jour { border-bottom: 0.5pt solid #000; border-right: 0.5pt solid #000; padding: 3px 4px; font-weight: 700; font-size: 8.5pt; text-align: center; background: #f2f2f2; }
  .grille .jour.we { background: #d9d9d9; }
  .grille .heures, .grille .col { position: relative; border-right: 0.5pt solid #000; }
  .grille > :nth-child(8n) { border-right: 0; }
  .grille .col.we { background: #f2f2f2; }
  .grille .heures .h, .grille .col .ligne { position: absolute; left: 0; right: 0; border-top: 1px solid #bbb; }
  .grille .heures .h { font-size: 7pt; color: #333; padding-left: 2px; line-height: 1; }
  .grille .col .ligne.pleine { border-top-color: #777; }
  .evt { position: absolute; border: 1px solid #000; background: #fff; padding: 1px 3px; overflow: hidden; font-size: 7.2pt; line-height: 1.2; }
  .evt .t { font-weight: 700; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .evt .s { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #222; }
  .evt.blocage { background: repeating-linear-gradient(45deg, #fff, #fff 3px, #999 3px, #999 5px); font-weight: 700; }
  .evt.blocage .t { background: #fff; display: inline-block; padding: 0 2px; white-space: normal; }
  .legende { font-size: 7.5pt; margin-top: 4px; }
`;

export type GrilleSemaine = {
  espace: EspaceEdition;
  /** Libellés des 7 colonnes. */
  jours: string[];
  evts: EvtSemaine[];
};

export type ParamsPlanning = {
  titre: string;
  sousTitre: string;
  grilles: GrilleSemaine[];
  format: "A4" | "A3";
  collectivite: string;
  legende?: string;
  /** Le logo de Paramètres ; à défaut, celui de la Ville. */
  logo?: string | null;
};

/** Le HTML d'un planning hebdomadaire noir et blanc : une page par espace. */
export function htmlPlanningSemaine(q: ParamsPlanning): string {
  // La hauteur de la grille (mm) : ce que la feuille laisse sous l'en-tête et le bandeau.
  const hauteur = q.format === "A3" ? 232 : 144;
  const logo = logoEdition(q.logo);
  const marque = (titre: string) =>
    `<div class="marque">${logo ? `<img src="${logo}" alt="${p(q.collectivite)}">` : `<div class="nom">${p(q.collectivite)}</div>`}<h1>${p(titre)}</h1></div>`;
  const edite = `Édité le ${dateHeure(new Date())}`;
  const pages = q.grilles.map((g) => {
    // Seules les réservations élargissent les heures affichées : un blocage de plusieurs jours
    // court de minuit à minuit et étirerait la grille sur 24 heures.
    const { debutH, finH } = plageAffichee(g.evts.filter((e) => e.genre !== "blocage"));
    const total = (finH - debutH) * 60;
    const pct = (min: number) =>
      ((Math.min(Math.max(min, debutH * 60), finH * 60) - debutH * 60) / total) * 100;
    const heures = Array.from({ length: finH - debutH }, (_, i) => debutH + i);
    const lignes = heures
      .map(
        (h) =>
          `<div class="ligne pleine" style="top:${pct(h * 60)}%"></div><div class="ligne" style="top:${pct(h * 60 + 30)}%"></div>`,
      )
      .join("");
    const cols = g.jours
      .map((_label, i) => {
        const jour = i + 1;
        const we = jour >= 6;
        const dedans = couloirs(g.evts.filter((e) => e.jour === jour));
        const boites = dedans
          .map((e) => {
            const top = pct(e.debutMin);
            const h = Math.max(pct(e.finMin) - top, 1.2);
            const largeur = 100 / e.nbCouloirs;
            return `<div class="evt${e.genre === "blocage" ? " blocage" : ""}" style="top:${top}%;height:${h}%;left:${e.couloir * largeur}%;width:${largeur}%"><span class="t">${p(e.debutMin <= 0 && e.finMin >= 1440 ? e.titre : `${plageMinutes(e.debutMin, e.finMin)} ${e.titre}`)}</span>${e.sousTitre ? `<span class="s">${p(e.sousTitre)}</span>` : ""}</div>`;
          })
          .join("");
        return `<div class="col${we ? " we" : ""}" style="height:${hauteur}mm">${lignes}${boites}</div>`;
      })
      .join("");
    return `<div class="page">
<div class="tete">${marque(q.titre)}<div class="cadre"><div class="t">Références</div>${p(q.sousTitre)}<br>${p(q.collectivite)} · ${edite}</div></div>
<div class="bandeau"><span>${p(g.espace.name)}</span>${g.espace.site && g.espace.site !== g.espace.name ? `<span class="site">${p(g.espace.site)}</span>` : ""}</div>
<div class="grille">
<div class="coin"></div>${g.jours.map((j, i) => `<div class="jour${i >= 5 ? " we" : ""}">${p(j)}</div>`).join("")}
<div class="heures" style="height:${hauteur}mm">${heures.map((h) => `<div class="h" style="top:${pct(h * 60)}%">${h}h</div>`).join("")}</div>
${cols}
</div>
${q.legende ? `<div class="legende">${p(q.legende)}</div>` : ""}
</div>`;
  });
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${p(q.titre)}</title><style>${CSS_PLANNING}</style></head><body>${pages.join("") || `<div class="page"><div class="tete">${marque(q.titre)}</div><p>Aucun espace.</p></div>`}</body></html>`;
}

export async function pdfPlanningSemaine(q: ParamsPlanning): Promise<Buffer> {
  const logo = q.logo === undefined ? (await getSettings()).COLLECTIVITE_LOGO : q.logo;
  return htmlVersPdf(
    htmlPlanningSemaine({ ...q, logo }),
    { top: "10mm", right: "10mm", bottom: "14mm", left: "10mm" },
    { format: q.format, paysage: true, numeroPages: true },
  );
}

/** Les libellés des colonnes d'une semaine datée : « Lun. 16/11/2026 ». */
export function libellesJours(lundi: string): string[] {
  return joursDeLaSemaine(lundi).map((j) => dateMoyenne(parisMidnight(j)));
}

/** Les libellés des colonnes d'une semaine type : « Lundi »… */
export function libellesJoursType(): string[] {
  return ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
}

// ── Feuille de salle ──

/** Ce que la feuille de salle ajoute à la présentation commune : le QR code et les lignes de jour. */
const CSS_FEUILLE = `
  .qr { border: 0.5pt solid #000; padding: 6px 8px 5px; width: 3.6cm; flex-shrink: 0; text-align: center; font-family: Calibri, Carlito, Arial, sans-serif; font-size: 9pt; margin-right: 1px; }
  .qr svg { width: 26mm; height: 26mm; display: block; margin: 0 auto 3px; }
  .marque h1 { font-size: 22pt; }
  tr.jour td { background: #d9d9d9; font-weight: 700; }
  td.h { white-space: nowrap; width: 3.2cm; }
  td.org { width: 34%; }
`;

export type ParamsFeuille = {
  espace: {
    name: string;
    site: string;
    adresse: string;
    instructions: string | null;
    rules: string | null;
  };
  lundi: string;
  evts: EvtSemaine[];
  url: string;
  qr: string;
  collectivite: string;
  /** Le logo de Paramètres ; à défaut, celui de la Ville. */
  logo?: string | null;
};

/** Le corps d'une feuille de salle, sans son document. */
function corpsFeuilleSalle(q: ParamsFeuille): string {
  const jours = joursDeLaSemaine(q.lundi);
  const lignes = jours
    .map((j, i) => {
      const du = q.evts.filter((e) => e.jour === i + 1).sort((a, b) => a.debutMin - b.debutMin);
      const date = parisMidnight(j);
      const titre = `<tr class="jour"><td colspan="3">${NOMS_JOURS_COURTS[i]} ${dateCourte(date)}</td></tr>`;
      if (!du.length) return `${titre}<tr><td colspan="3" class="i">Libre</td></tr>`;
      return (
        titre +
        du
          .map(
            (e) =>
              `<tr><td class="h">${p(plageMinutes(e.debutMin, e.finMin))}</td><td>${e.genre === "blocage" ? `<strong>${p(e.titre)}</strong>` : p(e.titre)}</td><td class="org">${p(e.sousTitre)}</td></tr>`,
          )
          .join("")
      );
    })
    .join("");
  const memeNom = q.espace.site.trim() === q.espace.name.trim();
  let n = 0;
  return `${enteteActe({
    collectivite: q.collectivite,
    logo: q.logo,
    titre: ["Feuille", "de salle"],
    references: [],
    droite: `<div class="qr">${q.qr}Planning en ligne</div>`,
    cartoucheHaut: `<span style="font-size:15pt">${p(q.espace.name).toUpperCase()}</span>${memeNom && !q.espace.adresse ? "" : `<br>${p([memeNom ? "" : q.espace.site, q.espace.adresse].filter(Boolean).join(" · "))}`}`,
    cartoucheBas: `Semaine du ${dateCourte(parisMidnight(jours[0]))} au ${dateCourte(parisMidnight(jours[6]))}`,
  })}
${bandeauActe(++n, "Programme de la semaine")}
<table><thead><tr><th>Horaires</th><th>Événement</th><th>Organisateur</th></tr></thead><tbody>${lignes}</tbody></table>
${q.espace.instructions ? `${bandeauActe(++n, "Consignes")}<div class="pre justifie">${p(q.espace.instructions)}</div>` : ""}
${q.espace.rules ? `${bandeauActe(++n, "Règlement")}<div class="pre justifie">${p(q.espace.rules)}</div>` : ""}
<p class="petit" style="margin-top:14px">${p(q.collectivite)} · édité le ${dateHeure(new Date())} · ${p(q.url)}</p>`;
}

/** La feuille de salle : le programme de la semaine à afficher à la porte, avec le QR code de la version en ligne. */
export function htmlFeuilleSalle(q: ParamsFeuille): string {
  return documentActe(corpsFeuilleSalle(q), true, CSS_FEUILLE);
}

/** Les feuilles de plusieurs espaces dans un même document : chacune commence sur une nouvelle page. */
export function htmlFeuillesSalle(feuilles: readonly ParamsFeuille[]): string {
  return documentActe(
    feuilles
      .map((q, i) => `<div${i ? ' style="break-before:page"' : ""}>${corpsFeuilleSalle(q)}</div>`)
      .join("\n"),
    true,
    CSS_FEUILLE,
  );
}

export async function pdfFeuilleSalle(q: ParamsFeuille): Promise<Buffer> {
  const logo = q.logo === undefined ? (await getSettings()).COLLECTIVITE_LOGO : q.logo;
  return htmlVersPdf(htmlFeuilleSalle({ ...q, logo }), MARGES_ACTE, { numeroPages: true });
}

/**
 * Les feuilles de salle de plusieurs espaces en un seul PDF. Sans numéro de page : il courrait
 * d'une feuille à l'autre, alors que chacune s'affiche seule à sa porte.
 */
export async function pdfFeuillesSalle(feuilles: readonly ParamsFeuille[]): Promise<Buffer> {
  const logo = (await getSettings()).COLLECTIVITE_LOGO;
  return htmlVersPdf(htmlFeuillesSalle(feuilles.map((q) => ({ ...q, logo }))), MARGES_ACTE);
}

/** L'adresse postale d'un site sur une ligne. */
export function adresseSite(site: {
  address: string | null;
  postalCode: string | null;
  city: string | null;
}): string {
  return [site.address, [site.postalCode, site.city].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
}

/** L'adresse publique d'un espace sur le portail (cible du QR code). */
export async function urlPublique(slug: string): Promise<string> {
  const cfg = await getSettings();
  return `${cfg.APP_BASE_URL}/portail/espaces/${slug}`;
}
