/**
 * Régularise les factures annulées avant la mise en place des avoirs : chacune reçoit l'avoir
 * d'annulation qui lui manquait (suite A…, PDF enregistré au dossier), sans courriel à l'usager.
 * Les cautions n'en reçoivent pas : un dépôt de garantie n'est pas une facture.
 *
 *   pnpm tsx scripts/avoirs-retroactifs.ts            émet les avoirs manquants
 *   pnpm tsx scripts/avoirs-retroactifs.ts --essai    liste seulement ce qui serait émis
 *
 * Sans effet au second passage : une facture qui a son avoir est laissée telle quelle.
 */
import "dotenv/config";
import { montant } from "@/lib/libelles";
import { prisma } from "@/server/db";
import { annulerParAvoir } from "@/server/factures";

const MOTIF = "Régularisation : facture annulée avant la mise en place des avoirs";
const essai = process.argv.includes("--essai");

const factures = await prisma.facture.findMany({
  where: { status: "annulee", type: { notIn: ["caution", "avoir"] }, avoir: null },
  orderBy: { id: "asc" },
  select: { id: true, numero: true, montantTtc: true },
});
if (!factures.length) console.log("Aucune facture annulée sans avoir : rien à régulariser.");
for (const f of factures) {
  if (essai) {
    console.log(`à régulariser : ${f.numero} · ${montant(f.montantTtc)}`);
    continue;
  }
  const a = await annulerParAvoir(f.id, MOTIF, "Régularisation", { retroactif: true });
  const reste =
    a.status === "a_rembourser" ? ` · ${montant(a.remboursement ?? 0)} à rembourser` : "";
  console.log(`${f.numero} · ${montant(f.montantTtc)} → avoir ${a.numero}${reste}`);
}
process.exit(0);
