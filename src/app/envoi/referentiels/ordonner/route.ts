import { champ } from "@/lib/forms-util";
import { ordonner } from "@/modules/referentiels/server";
import { UserFacingError } from "@/server/errors";
import { requireAdmin } from "@/server/guards";
import { redirigerAvecMessage, traiterFormulaire } from "@/server/http";

/** POST /referentiels/ordonner : l'ordre des valeurs d'un référentiel (`kind`, `ordre`). */
export async function POST(req: Request) {
  return traiterFormulaire(
    req,
    async (form) => {
      await requireAdmin();
      const kind = champ(form, "kind");
      const retour = `/referentiels#${kind}`;
      try {
        const ordre = champ(form, "ordre")
          .split(",")
          .map(Number)
          .filter((n) => Number.isInteger(n) && n > 0);
        await ordonner(kind, ordre);
        return redirigerAvecMessage(retour, "Ordre enregistré.", "success");
      } catch (e) {
        if (e instanceof UserFacingError) return redirigerAvecMessage(retour, e.message, "danger");
        throw e;
      }
    },
    "/referentiels",
  );
}
