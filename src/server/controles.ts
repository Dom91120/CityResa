/**
 * Les contrôles de circuit ouverts sur les réservations (relecture, avis, visa en attente), pour
 * la pastille de statut : elle nomme celui qui retient le dossier. Chargés une fois par page,
 * tous dossiers confondus : ils sont peu nombreux, et une liste en affiche plusieurs.
 */
import { cache } from "react";
import { type ControleAttendu, RESERVATION_STATUS } from "@/lib/constantes";
import { dateCourte } from "@/lib/libelles";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { enabledIn } from "@/server/features";

const ouverts = cache(async (): Promise<Map<number, ControleAttendu[]>> => {
  const parDossier = new Map<number, ControleAttendu[]>();
  if (!enabledIn(await getSettings(), "processus")) return parDossier;
  const etapes = await prisma.dossierEtape.findMany({
    where: { objet: "reservation", status: "ouverte" },
    select: { objetId: true, libelle: true, nature: true, intervenant: true, ouvertAt: true },
    orderBy: [{ ouvertAt: "asc" }, { id: "asc" }],
  });
  for (const e of etapes) {
    const liste = parDossier.get(e.objetId) ?? [];
    const qui = (e.intervenant as { libelle?: unknown } | null)?.libelle;
    liste.push({
      libelle: e.libelle,
      nature: e.nature,
      intervenant: typeof qui === "string" && qui ? qui : undefined,
      le: dateCourte(e.ouvertAt),
    });
    parDossier.set(e.objetId, liste);
  }
  return parDossier;
});

/** Les contrôles qu'attend une réservation, du plus ancien au plus récent. */
export async function controlesAttendus(reservationId: number): Promise<ControleAttendu[]> {
  return (await ouverts()).get(reservationId) ?? [];
}

/** Le jour de la dernière demande de complément des dossiers qui en attendent un. */
const complements = cache(async (): Promise<Map<number, string>> => {
  const lignes = await prisma.reservationHistory.findMany({
    where: {
      action: RESERVATION_STATUS.en_traitement.label,
      reservation: { status: "en_traitement" },
    },
    select: { reservationId: true, performedAt: true },
    orderBy: [{ performedAt: "asc" }, { id: "asc" }],
  });
  return new Map(lignes.map((l) => [l.reservationId, dateCourte(l.performedAt)]));
});

/** Quand le complément qu'attend cette réservation a été demandé (« 28/12/2026 »), s'il est connu. */
export async function complementDemandeLe(reservationId: number): Promise<string | undefined> {
  return (await complements()).get(reservationId);
}
