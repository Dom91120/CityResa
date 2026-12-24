/**
 * Deux paiements en ligne de mise en scène, le temps d'une capture du guide : l'alerte et le
 * verrou ne se voient que sur une tentative restée sans réponse, ou toute récente.
 *
 *   pnpm tsx scripts/scene-payfip.ts --poser     pose les deux tentatives (simulateur)
 *   pnpm tsx scripts/scene-payfip.ts --retirer   les retire
 *
 * - F260003 : une tentative expirée la veille (onglet « Sans réponse », bouton rouge, triangle
 *   du menu) ;
 * - F260005 : une tentative ouverte à l'instant (verrou : « Payer en ligne » grisé un quart
 *   d'heure sur le portail).
 *
 * Appelé par scripts/captures-guide.mjs (captures marquées `scene: "payfip"`) ; les tentatives,
 * reconnaissables à leur identifiant « scene-guide-… », ne restent jamais en base. Aucune
 * notification ni courriel : elles sont posées telles quelles, sans passer par la vérification.
 */
import "dotenv/config";
import { prisma } from "@/server/db";

const PREFIXE = "scene-guide-";
const action = process.argv[2];
if (action !== "--poser" && action !== "--retirer") {
  console.error("Usage : scene-payfip.ts --poser | --retirer");
  process.exit(1);
}

await prisma.paiementEnLigne.deleteMany({ where: { idOp: { startsWith: PREFIXE } } });
if (action === "--poser") {
  const poser = async (numero: string, status: string, ageMs: number) => {
    const f = await prisma.facture.findFirst({
      where: { numero },
      include: { reservation: { include: { user: { select: { id: true, email: true } } } } },
    });
    if (!f) throw new Error(`Facture ${numero} absente du jeu de démonstration.`);
    const createdAt = new Date(Date.now() - ageMs);
    await prisma.paiementEnLigne.create({
      data: {
        factureId: f.id,
        idOp: `${PREFIXE}${numero}`,
        refdet: numero,
        exer: createdAt.getFullYear(),
        montant: f.montantTtc,
        mel: f.reservation?.user?.email ?? "usager@exemple.fr",
        saisie: "T",
        simulateur: true,
        status,
        userId: f.reservation?.user?.id ?? null,
        createdAt,
        verifiedAt: status === "expire" ? new Date() : null,
      },
    });
  };
  await poser("F260003", "expire", 25 * 3_600_000);
  await poser("F260005", "cree", 0);
}
await prisma.$disconnect();
