import { champ } from "@/lib/forms-util";
import { prisma } from "@/server/db";
import { require as exigerModule } from "@/server/features";
import { requireUsager } from "@/server/guards";
import { interdit, pasTrouve, redirection, traiterFormulaire } from "@/server/http";
import { simulerResultat } from "@/server/payfip";

/**
 * POST /portail/paiement-simule/<idop> : l'usager choisit l'issue du paiement fictif, puis
 * revient par la même adresse de retour que depuis PayFiP (le résultat y est relu).
 */
export async function POST(req: Request, { params }: { params: Promise<{ idop: string }> }) {
  await exigerModule("payfip");
  const idOp = (await params).idop;
  return traiterFormulaire(req, async (form) => {
    const user = await requireUsager();
    const t = await prisma.paiementEnLigne.findUnique({
      where: { idOp },
      select: { userId: true, simulateur: true },
    });
    if (!t?.simulateur) return pasTrouve();
    if (t.userId !== user.id) return interdit();
    await simulerResultat(idOp, champ(form, "resultat"));
    return redirection(`/api/payfip/retour?idop=${encodeURIComponent(idOp)}`);
  });
}
