import { headers } from "next/headers";
import { cheminInterne } from "@/lib/url";

/**
 * L'adresse où ramène un lien de retour : l'écran précédent, tel qu'on l'a laissé (filtres, tri,
 * page), quand le middleware le connaît (`x-retour`, voir `lib/parcours.ts`) ; sinon la destination
 * par défaut (la liste d'une fiche, la fiche d'un formulaire).
 */
export async function retourFiche(defaut: string): Promise<string> {
  const brut = (await headers()).get("x-retour");
  if (!brut) return defaut;
  try {
    return cheminInterne(decodeURIComponent(brut)) ?? defaut;
  } catch {
    return defaut;
  }
}
