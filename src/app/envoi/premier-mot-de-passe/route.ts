import { poserMotDePasse } from "@/server/amorcage";
import { auditRecord } from "@/server/audit";
import { prisma } from "@/server/db";
import { getCurrentUser } from "@/server/guards";
import { redirection, redirigerAvecMessage, traiterFormulaire } from "@/server/http";
import { reprocheMotDePasse, verifyPassword } from "@/server/password";

const ICI = "/premier-mot-de-passe";

/** POST /premier-mot-de-passe : la personne remplace le mot de passe provisoire de son compte. */
export async function POST(req: Request) {
  return traiterFormulaire(
    req,
    async (form) => {
      // Ni requireUser ni ses dérivés : ils ramènent ici tant que le mot de passe est provisoire.
      const user = await getCurrentUser();
      if (!user) return redirection("/connexion");
      const accueil = user.isAgent ? "/" : "/portail/mes-reservations";
      if (!user.motDePasseProvisoire) return redirection(accueil);
      const nouveau = String(form.get("password") ?? "");
      if (nouveau !== String(form.get("password2") ?? ""))
        return redirigerAvecMessage(ICI, "Les deux mots de passe ne correspondent pas.", "danger");
      const reproche = reprocheMotDePasse(nouveau, user.settings.PASSWORD_MIN_LENGTH);
      if (reproche) return redirigerAvecMessage(ICI, reproche, "danger");
      const cred = await prisma.authAccount.findFirst({
        where: { userId: user.id, providerId: "credential" },
      });
      if (cred?.password && (await verifyPassword(cred.password, nouveau)))
        return redirigerAvecMessage(
          ICI,
          "Choisissez un mot de passe différent de celui qui vous a été remis.",
          "danger",
        );
      await poserMotDePasse(user.id, nouveau);
      await auditRecord("premier mot de passe choisi", user.email, "securite", user.email);
      return redirigerAvecMessage(accueil, "Mot de passe enregistré : bienvenue.", "success");
    },
    ICI,
  );
}
