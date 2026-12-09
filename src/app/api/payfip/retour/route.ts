import { flash } from "@/server/flash";
import { redirection } from "@/server/http";
import { journal } from "@/server/log";
import { lireIdOpRequete, messageRetour, verifierTentative } from "@/server/payfip";

/**
 * GET|POST /api/payfip/retour?idop=… : l'usager revient de la page de paiement (`urlredirect`).
 * La requête ne dit rien du résultat : il est relu auprès de PayFiP, puis l'usager est ramené à
 * son dossier avec un message. Sans session requise : elle peut ne pas accompagner un retour
 * envoyé en POST depuis un autre site, et la page du dossier la redemande au besoin.
 */
async function retour(req: Request): Promise<Response> {
  const idOp = await lireIdOpRequete(req);
  let t = null;
  try {
    t = idOp ? await verifierTentative(idOp) : null;
  } catch (e) {
    journal.erreur("payfip", "vérification au retour en erreur", { idOp, erreur: e });
  }
  if (!t) {
    await flash(
      "Paiement introuvable. S'il a été débité, il sera enregistré sous peu sur votre dossier.",
      "warning",
    );
    return redirection("/portail/mes-reservations");
  }
  const [message, categorie] = messageRetour(t);
  await flash(message, categorie);
  return redirection(
    t.facture.reservationId
      ? `/portail/mes-reservations/${t.facture.reservationId}#factures`
      : "/portail/mes-reservations",
  );
}

export const GET = retour;
export const POST = retour;
