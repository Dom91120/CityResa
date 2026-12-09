import { reservationUsager } from "@/modules/portail/suivi";
import { prisma } from "@/server/db";
import { UserFacingError } from "@/server/errors";
import { require as exigerModule } from "@/server/features";
import { requireUsager } from "@/server/guards";
import {
  idDe,
  interdit,
  pasTrouve,
  redirection,
  redirigerAvecMessage,
  traiterFormulaire,
} from "@/server/http";
import { demarrerPaiement } from "@/server/payfip";

/**
 * POST /portail/mes-reservations/<id>/factures/<fid>/payer : ouvre un paiement en ligne et
 * envoie l'usager sur la page de paiement de PayFiP (ou du simulateur).
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string; fid: string }> },
) {
  await exigerModule("paiements");
  await exigerModule("payfip");
  const p = await params;
  const id = idDe(p.id);
  const fid = idDe(p.fid);
  if (!id || !fid) return pasTrouve();
  const retour = `/portail/mes-reservations/${id}#factures`;
  return traiterFormulaire(
    req,
    async () => {
      const user = await requireUsager();
      const r = await reservationUsager(user, id);
      if (!r) return interdit();
      const f = await prisma.facture.findFirst({
        where: { id: fid, reservationId: id },
        select: { id: true, numero: true },
      });
      if (!f) return pasTrouve();
      try {
        const depart = await demarrerPaiement(f.id, user);
        if ("dejaReglee" in depart)
          return redirigerAvecMessage(retour, `La facture ${f.numero} est déjà réglée.`, "info");
        // Adresse fabriquée par le serveur (PayFiP ou simulateur), jamais reçue du formulaire.
        return depart.url.startsWith("/")
          ? redirection(depart.url)
          : new Response(null, { status: 303, headers: { Location: depart.url } });
      } catch (e) {
        if (e instanceof UserFacingError) return redirigerAvecMessage(retour, e.message, "danger");
        throw e;
      }
    },
    retour,
  );
}
