import { journal } from "@/server/log";
import { lireIdOpRequete, verifierTentative } from "@/server/payfip";

/**
 * GET|POST /api/payfip/notification?idop=… : PayFiP prévient, de serveur à serveur, qu'une
 * opération a un résultat (`urlnotif`). L'appel n'est pas authentifié et n'a pas à l'être : il ne
 * fait que déclencher la relecture du résultat auprès de PayFiP, sans effet sur un identifiant
 * inconnu ou une tentative déjà close. Toujours 200, pour ne rien apprendre à qui sonde.
 */
async function notification(req: Request): Promise<Response> {
  const idOp = await lireIdOpRequete(req);
  if (idOp) {
    try {
      await verifierTentative(idOp);
    } catch (e) {
      journal.erreur("payfip", "vérification à la notification en erreur", { idOp, erreur: e });
    }
  }
  return new Response("OK", {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export const GET = notification;
export const POST = notification;
