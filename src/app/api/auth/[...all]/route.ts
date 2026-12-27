import { toNextJsHandler } from "better-auth/next-js";
import { routeAuthExposee } from "@/lib/auth-routes";
import { auth } from "@/server/auth";

// Better Auth sous /api/auth/* : seul le lien de réinitialisation y est servi. Les formulaires
// de l'application appellent Better Auth côté serveur, après leurs propres contrôles.
const handler = toNextJsHandler(auth);

function garde(suite: (req: Request) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    if (!routeAuthExposee(req.method, new URL(req.url).pathname))
      return new Response("Introuvable", { status: 404 });
    return suite(req);
  };
}

export const GET = garde(handler.GET);
export const POST = garde(handler.POST);
