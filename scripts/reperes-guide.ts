/**
 * Les identifiants des dossiers et des factures du jeu de démonstration, pour les captures du guide.
 *
 *   pnpm tsx scripts/reperes-guide.ts
 *
 * Un identifiant change d'un chargement du jeu à l'autre ; le titre d'un dossier et le numéro
 * d'une facture, eux, sont écrits dans le jeu. scripts/captures-guide.mjs désigne donc ses écrans
 * par ces repères et lit ici la correspondance (JSON sur la sortie standard).
 */
import "dotenv/config";
import { prisma } from "@/server/db";

const maintenant = new Date();
const dossiers = await prisma.reservation.findMany({
  select: {
    id: true,
    title: true,
    creneaux: {
      where: { startAt: { gt: maintenant }, status: "prevu" },
      orderBy: { startAt: "asc" },
      take: 1,
      select: { id: true, startAt: true },
    },
  },
  orderBy: { id: "asc" },
});
const factures = await prisma.facture.findMany({ select: { id: true, numero: true } });

// Le jour du milieu (heure de Paris) d'un blocage, désigné par son motif : la semaine où le montrer.
const blocages = await prisma.indisponibilite.findMany({
  select: { id: true, motif: true, startAt: true, endAt: true },
  orderBy: { id: "asc" },
});
const jourParis = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" });

const sortie = {
  // La page d'un blocage, désigné par son motif (le premier créé l'emporte).
  ficheBlocage: Object.fromEntries(
    blocages
      .filter((b) => b.motif)
      .reverse()
      .map((b) => [b.motif, b.id]),
  ) as Record<string, number>,
  blocage: Object.fromEntries(
    blocages
      .filter((b) => b.motif)
      .map((b) => [
        b.motif,
        jourParis.format(new Date((b.startAt.getTime() + b.endAt.getTime()) / 2)),
      ]),
  ) as Record<string, string>,
  dossier: {} as Record<string, number>,
  // Le prochain créneau à venir du dossier (page « Modifier un créneau »).
  creneau: {} as Record<string, number>,
  // Le jour (heure de Paris) de ce prochain créneau : la journée où montrer le dossier au planning.
  jour: {} as Record<string, string>,
  facture: Object.fromEntries(factures.map((f) => [f.numero, f.id])),
};
for (const d of dossiers) {
  // Deux dossiers de même titre : le premier créé l'emporte.
  sortie.dossier[d.title] ??= d.id;
  const prochain = d.creneaux[0];
  if (prochain) {
    sortie.creneau[d.title] ??= prochain.id;
    sortie.jour[d.title] ??= jourParis.format(prochain.startAt);
  }
}
console.log(JSON.stringify(sortie));
await prisma.$disconnect();
