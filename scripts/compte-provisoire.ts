/**
 * Un compte d'agent au mot de passe provisoire, le temps d'une capture : l'écran « Choisir votre
 * mot de passe » ne s'affiche qu'à la première connexion d'un compte créé par la collectivité.
 *
 *   pnpm tsx scripts/compte-provisoire.ts <courriel> <mot de passe>   crée (ou remet) le compte
 *   pnpm tsx scripts/compte-provisoire.ts <courriel> --supprimer      le retire
 *
 * Appelé par scripts/captures-guide.mjs ; le compte ne reste jamais en base.
 */
import "dotenv/config";
import { poserMotDePasse } from "@/server/amorcage";
import { prisma } from "@/server/db";

const [email, motDePasse] = process.argv.slice(2);
if (!email?.endsWith("@exemple.fr") || !motDePasse) {
  console.error("Usage : compte-provisoire.ts <courriel @exemple.fr> <mot de passe | --supprimer>");
  process.exit(1);
}

const existant = await prisma.user.findUnique({ where: { email } });
if (existant) {
  await prisma.session.deleteMany({ where: { userId: existant.id } });
  await prisma.authAccount.deleteMany({ where: { userId: existant.id } });
  await prisma.user.delete({ where: { id: existant.id } });
}
if (motDePasse !== "--supprimer") {
  const u = await prisma.user.create({
    data: {
      email,
      name: "Julie Moreau",
      firstName: "Julie",
      lastName: "Moreau",
      fonction: "Chargée d'accueil",
      kind: "agent",
      role: "lecteur",
      secteur: "salle",
    },
  });
  await poserMotDePasse(u.id, motDePasse, { provisoire: true });
}
process.exit(0);
