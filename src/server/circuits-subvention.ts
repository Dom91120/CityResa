/**
 * Circuits et services, côté subventions.
 *
 * Le circuit d'un dossier de subvention dit deux choses :
 * - quel SERVICE l'instruit (les associations sportives au Service des sports, par exemple) ;
 * - s'il passe par la COMMISSION avant le vote (`Definition.commission`) : sinon l'instruction
 *   mène directement à la délibération du conseil municipal.
 *
 * Il peut aussi insérer des contrôles (relecture, avis, visa) avant le vote et avant le versement.
 */
import { aiguiller, type Faits, lireDefinition, passeEnCommission } from "@/lib/circuits";
import { montant } from "@/lib/libelles";
import { circuitsEnService, type Porteur, processusActif } from "@/server/circuits";
import { prisma } from "@/server/db";

type DossierFaits = {
  type: string;
  nature: string;
  montantDemande: number;
  secteurId: number | null;
  organisation: { sportive: boolean; conventionnee: boolean };
};

/** Ce que les règles peuvent lire d'un dossier de subvention. */
export function faitsSubvention(s: DossierFaits): Faits {
  return {
    sportive: s.organisation.sportive,
    conventionnee: s.organisation.conventionnee,
    type_subvention: s.type,
    nature_demande: s.nature,
    secteur_instruction: s.secteurId ? String(s.secteurId) : null,
    montant_demande: s.montantDemande,
  };
}

/** Tant que le dossier n'est pas soumis à la commission ni voté, son circuit peut encore changer. */
const AIGUILLABLE = ["brouillon", "deposee", "instruction"];

/**
 * Confie un dossier à un circuit et à un service instructeur : au dépôt, puis de nouveau si
 * le secteur d'instruction change avant la soumission à la commission. `acteur` : trace dans
 * l'historique quand le circuit ou le service change.
 */
export async function aiguillerSubvention(id: number, acteur: string | null = null): Promise<void> {
  if (!(await processusActif())) return;
  const s = await prisma.subvention.findUnique({
    where: { id },
    include: { organisation: { select: { sportive: true, conventionnee: true } } },
  });
  if (!s || !AIGUILLABLE.includes(s.status)) return;
  const retenu = aiguiller(await circuitsEnService("subvention"), faitsSubvention(s)).retenu;
  const circuitVersionId = retenu?.versionId ?? null;
  const serviceId = retenu?.definition.serviceId ?? null;
  if (circuitVersionId === s.circuitVersionId && serviceId === s.serviceId) return;
  await prisma.subvention.update({ where: { id }, data: { circuitVersionId, serviceId } });
  if (acteur && (s.circuitVersionId || s.serviceId)) {
    const service = serviceId
      ? await prisma.service.findUnique({ where: { id: serviceId }, select: { name: true } })
      : null;
    await prisma.subventionHistory.create({
      data: {
        subventionId: id,
        action: "Circuit modifié",
        comment: `${retenu?.name ?? "Aucun circuit"}${service ? ` · instruction par ${service.name}` : ""}`,
        performedBy: acteur,
      },
    });
  }
}

export type Consultation = {
  circuit: { id: number; name: string; numero: number } | null;
  service: { id: number; name: string; email: string | null; phone: string | null } | null;
  /** Le dossier passe par la commission avant le vote. */
  commission: boolean;
};

/**
 * Le dossier passe-t-il par la commission ? Oui par défaut : sans circuit, ou module Circuits et services
 * éteint, il suit le cycle complet.
 */
export async function commissionDuDossier(s: {
  circuitVersionId: number | null;
}): Promise<boolean> {
  if (!s.circuitVersionId || !(await processusActif())) return true;
  const v = await prisma.circuitVersion.findUnique({
    where: { id: s.circuitVersionId },
    select: { definition: true },
  });
  return passeEnCommission(v ? lireDefinition(v.definition) : null);
}

/** Le circuit d'un dossier de subvention : service instructeur, passage en commission. */
export async function consultation(s: {
  serviceId: number | null;
  circuitVersionId: number | null;
}): Promise<Consultation | null> {
  if (!(await processusActif())) return null;
  if (!s.circuitVersionId && !s.serviceId) return null;
  const [v, service] = await Promise.all([
    s.circuitVersionId
      ? prisma.circuitVersion.findUnique({
          where: { id: s.circuitVersionId },
          include: { circuit: true },
        })
      : null,
    s.serviceId
      ? prisma.service.findUnique({
          where: { id: s.serviceId },
          select: { id: true, name: true, email: true, phone: true },
        })
      : null,
  ]);
  return {
    circuit: v ? { id: v.circuit.id, name: v.circuit.name, numero: v.numero } : null,
    service,
    commission: passeEnCommission(v ? lireDefinition(v.definition) : null),
  };
}

// ── Contrôles du moteur (visa, relecture avant le vote) ──

type SubventionPorteur = {
  id: number;
  numero: string;
  objet: string;
  status: string;
  exercice: number;
  type: string;
  nature: string;
  montantDemande: number;
  secteurId: number | null;
  serviceId: number | null;
  circuitVersionId: number | null;
  dossierDocumentId?: number | null;
  organisation: { name: string; sportive: boolean; conventionnee: boolean };
};

/** Une demande de subvention vue par le moteur de contrôles. */
export function porteurSubvention(s: SubventionPorteur): Porteur {
  return {
    objet: "subvention",
    id: s.id,
    numero: s.numero,
    titre: s.objet,
    detail: `${s.organisation.name} · exercice ${s.exercice} · ${montant(s.montantDemande)} demandés`,
    document: s.dossierDocumentId ?? null,
    lien: `/subventions/${s.id}`,
    demandeur: s.organisation.name,
    status: s.status,
    serviceId: s.serviceId,
    circuitVersionId: s.circuitVersionId,
    suiveurs: [],
    faits: faitsSubvention(s),
    historiser: async (action, comment, acteur) => {
      await prisma.subventionHistory.create({
        data: { subventionId: s.id, action, comment, performedBy: acteur },
      });
    },
  };
}

export async function porteurSubventionParId(id: number): Promise<Porteur | null> {
  const s = await prisma.subvention.findUnique({
    where: { id },
    include: { organisation: { select: { name: true, sportive: true, conventionnee: true } } },
  });
  return s ? porteurSubvention(s) : null;
}
