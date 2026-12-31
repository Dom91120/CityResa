import { prestationsCommunes } from "@/modules/espaces/routes";
import { traiterFormulaire } from "@/server/http";

/** POST /espaces/prestations */
export async function POST(req: Request) {
  return traiterFormulaire(req, (form) => prestationsCommunes(form), "/espaces/prestations");
}
