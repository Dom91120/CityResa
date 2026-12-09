import { PAIEMENT_EN_LIGNE_STATUS, relisible } from "@/lib/payfip";
import { prisma } from "@/server/db";
import { UserFacingError } from "@/server/errors";
import { require as exigerModule } from "@/server/features";
import { requireEdit } from "@/server/guards";
import { idDe, pasTrouve, redirigerAvecMessage, suite, traiterFormulaire } from "@/server/http";
import { marquerRapproche, verifierTentative } from "@/server/payfip";

/**
 * POST /paiements/en-ligne/<id>/verifier : relit le résultat d'une tentative auprès de PayFiP.
 * POST /paiements/en-ligne/<id>/rapprocher : un paiement reçu, non imputé, a été traité à la main.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string; action: string }> },
) {
  await exigerModule("paiements");
  const p = await params;
  const id = idDe(p.id);
  if (!id || !["verifier", "rapprocher"].includes(p.action)) return pasTrouve();
  return traiterFormulaire(
    req,
    async (form) => {
      const user = await requireEdit("paiements");
      const retour = suite(form, "/paiements/en-ligne");
      const t = await prisma.paiementEnLigne.findUnique({
        where: { id },
        select: {
          idOp: true,
          facture: { select: { reservation: { select: { serviceId: true } } } },
        },
      });
      if (!t) return pasTrouve();
      if (!user.factureOuverte(t.facture.reservation?.serviceId))
        return redirigerAvecMessage(
          retour,
          "Ce paiement relève d'un dossier confié à un autre service.",
          "danger",
        );
      try {
        if (p.action === "rapprocher") {
          await marquerRapproche(id, user.email);
          return redirigerAvecMessage(retour, "Paiement en ligne marqué rapproché.", "success");
        }
        const apres = await verifierTentative(t.idOp);
        const statut = PAIEMENT_EN_LIGNE_STATUS[apres?.status ?? ""]?.label ?? "inconnu";
        return redirigerAvecMessage(
          retour,
          apres && relisible(apres.status, apres.createdAt)
            ? `PayFiP n'a pas encore de résultat pour cette tentative${apres.erreur ? ` (${apres.erreur})` : ""}.`
            : `Tentative vérifiée : ${statut.toLowerCase()}.`,
          apres?.status === "paye" ? "success" : "info",
        );
      } catch (e) {
        if (e instanceof UserFacingError) return redirigerAvecMessage(retour, e.message, "danger");
        throw e;
      }
    },
    "/paiements/en-ligne",
  );
}
