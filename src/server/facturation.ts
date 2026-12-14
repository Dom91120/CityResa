/**
 * La séquence de facturation d'un dossier (règles pures dans src/lib/facturation.ts) : les pièces
 * de départ partent ensemble, dans un seul courriel ; le solde part plus tard, tout seul. Le
 * circuit du dossier peut retenir une émission d'office derrière un visa.
 */
import { lireMomentSolde, piecesDeDepart, soldeAEmettre } from "@/lib/facturation";
import { modalitesFacture, nomFacture } from "@/lib/factures";
import { dateCourte, montant } from "@/lib/libelles";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { escapeHtml } from "@/server/email-templates";
import { enabledIn, payfipPourService } from "@/server/features";
import type { Attachment } from "@/server/mailer";
import {
  chargerReservation,
  courrielUsager,
  factureRetenue,
  type ReservationComplete,
} from "@/server/reservations";
import { numcliPayfipDe } from "@/server/services";

const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Émet plusieurs pièces d'un dossier et les envoie dans un seul courriel, PDF joints. Une seule
 * pièce part par le courriel ordinaire d'une facture.
 */
export async function emettrePieces(
  r: ReservationComplete,
  types: ("acompte" | "totale" | "solde" | "caution")[],
  acteur: string,
): Promise<number> {
  if (!types.length) return 0;
  const { creerFacture, pdfFacture } = await import("@/server/factures");
  if (types.length === 1) {
    await creerFacture(r, types[0], acteur);
    return 1;
  }
  const lignes: string[] = [];
  const joints: Attachment[] = [];
  let dossier = r;
  for (const type of types) {
    const f = await creerFacture(dossier, type, acteur, 30, undefined, true).catch((e) => {
      console.error("[facture]", e);
      return null;
    });
    if (!f) continue;
    lignes.push(
      `<li>${escapeHtml(majuscule(nomFacture(type)))} <strong>${escapeHtml(f.numero)}</strong> : ${escapeHtml(montant(f.montantTtc))}${f.dueAt ? `, échéance ${escapeHtml(dateCourte(f.dueAt))}` : ""}</li>`,
    );
    const pdf = await pdfFacture(f.id).catch(() => null);
    if (pdf)
      joints.push({ filename: `${f.numero}.pdf`, content: pdf, contentType: "application/pdf" });
    // La pièce suivante se calcule sur le dossier à jour (le solde déduit l'acompte).
    dossier = ((await chargerReservation(r.id)) as ReservationComplete | null) ?? dossier;
  }
  if (lignes.length)
    await courrielUsager(
      dossier,
      "pieces_emises",
      {
        pieces: `<ul>${lignes.join("")}</ul>`,
        modalites: modalitesFacture(
          types.includes("caution") ? "caution" : types[0],
          null,
          payfipPourService(await getSettings(), await numcliPayfipDe(dossier.serviceId)),
        ),
      },
      joints,
    );
  return lignes.length;
}

/**
 * Le début de la facturation d'un dossier (convention signée, ou confirmation) : l'acompte — la
 * totalité si l'usager paie d'avance — et la caution, plus le solde si son moment est déjà venu.
 * Sans effet si tout est déjà émis ; vrai si quelque chose est parti.
 */
export async function demarrerFacturation(
  r: ReservationComplete,
  acteur: string,
): Promise<boolean> {
  const cfg = await getSettings();
  if (!enabledIn(cfg, "paiements")) return false;
  const pieces: ("acompte" | "totale" | "solde" | "caution")[] = piecesDeDepart(r);
  if (!pieces.length) return false;
  const redevance = pieces.find((p) => p !== "caution");
  if (await factureRetenue(r, redevance ?? "caution", acteur)) return false;
  return (await emettrePieces(r, pieces, acteur)) > 0;
}

/** Émet le solde d'un dossier si son moment est venu (réglages SOLDE_MOMENT, SOLDE_JOURS_AVANT). */
export async function emettreSoldeSiDu(r: ReservationComplete, acteur: string): Promise<boolean> {
  const cfg = await getSettings();
  if (!enabledIn(cfg, "paiements")) return false;
  const regle = { moment: lireMomentSolde(cfg.SOLDE_MOMENT), jours: cfg.SOLDE_JOURS_AVANT };
  if (!soldeAEmettre(r, regle, new Date())) return false;
  if (await factureRetenue(r, "solde", acteur)) return false;
  return (await emettrePieces(r, ["solde"], acteur)) > 0;
}

/** La tâche planifiée : le solde des dossiers confirmés dont l'événement approche. */
export async function emettreSoldesDus(): Promise<{ emis: number; vus: number }> {
  const cfg = await getSettings();
  if (!enabledIn(cfg, "paiements") || lireMomentSolde(cfg.SOLDE_MOMENT) !== "avant")
    return { emis: 0, vus: 0 };
  const horizon = new Date(Date.now() + cfg.SOLDE_JOURS_AVANT * 86_400_000);
  const candidats = await prisma.reservation.findMany({
    where: {
      status: "confirmee",
      gratuit: false,
      montantTtc: { gt: 0 },
      startAt: { lte: horizon },
      factures: { none: { type: { in: ["solde", "totale"] }, status: { not: "annulee" } } },
    },
    select: { id: true },
  });
  let emis = 0;
  for (const c of candidats) {
    const r = await chargerReservation(c.id);
    if (r && (await emettreSoldeSiDu(r, "système").catch(() => false))) emis++;
  }
  return { emis, vus: candidats.length };
}
