/**
 * Le parcours que suit un dossier : celui de la version de circuit sous laquelle il est né
 * (`circuitVersionId`), ou le cycle d'origine quand elle n'en décrit pas, que le dossier n'a pas
 * de circuit ou que le module Circuits et services est éteint. Les règles sont dans `src/lib/parcours-circuit.ts`.
 * Fichier à part de `circuits.ts`, qui dépend de `reservations.ts` : celui-ci peut le lire sans boucle.
 */

import { cache } from "react";
import { lireDefinition } from "@/lib/circuits";
import {
  faitSigner,
  PARCOURS_ORIGINE,
  type Parcours,
  parcoursEffectif,
} from "@/lib/parcours-circuit";
import { type Workflow, workflowDeParcours } from "@/lib/workflow";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { enabledIn } from "@/server/features";

export async function parcoursDuDossier(d: { circuitVersionId: number | null }): Promise<Parcours> {
  if (!d.circuitVersionId || !enabledIn(await getSettings(), "processus")) return PARCOURS_ORIGINE;
  const version = await prisma.circuitVersion.findUnique({
    where: { id: d.circuitVersionId },
    select: { definition: true },
  });
  return parcoursEffectif(version ? lireDefinition(version.definition).parcours : null);
}

/**
 * Le workflow que suit un dossier : ses statuts, ses passages, sa naissance. Tant que le moteur
 * n'exécute que les statuts du socle (« Workflow libre », lots 2 et 3), c'est celui que décrit
 * son parcours ; il se lira tel qu'enregistré quand tout raisonnera par famille.
 */
export async function workflowDuDossier(d: { circuitVersionId: number | null }): Promise<Workflow> {
  return workflowDeVersion(d.circuitVersionId);
}

/** Le même, par version de circuit : lu une fois par page (la frise, la fiche, les boutons). */
export const workflowDeVersion = cache(
  async (circuitVersionId: number | null): Promise<Workflow> =>
    workflowDeParcours(await parcoursDuDossier({ circuitVersionId })),
);

/**
 * La version de circuit fait-elle signer une convention ? Pour l'affichage (frise) : une lecture
 * par version et par rendu, quel que soit le nombre de dossiers d'une liste.
 */
export const versionFaitSigner = cache(
  async (circuitVersionId: number | null): Promise<boolean> =>
    faitSigner(await parcoursDuDossier({ circuitVersionId })),
);
