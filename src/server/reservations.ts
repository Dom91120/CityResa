/**
 * Le cœur métier des réservations : disponibilité, création d'un dossier (créneaux,
 * récurrence, options, matériel, devis), transitions de statut avec notifications et
 * courriels, fil de discussion, historique.
 */

import type { Prisma } from "@/generated/prisma/client";
import {
  cautionDemandee,
  dispenseDeCaution,
  exonerationDe,
  lireAcomptes,
  reglageDesAssociations,
  tauxAcompteDe,
  type UsagerDevis,
  usagerDevis,
} from "@/lib/acompte";
import { fraisPrevus, lireBareme } from "@/lib/annulation";
import {
  acompteAttendu,
  RESERVATION_STATUS,
  type ReservationStatus,
  STATUTS_FERMES,
  STATUTS_OCCUPANTS,
} from "@/lib/constantes";
import {
  bornes,
  conflits,
  conflitsCapacite,
  developperRecurrence,
  type Intervalle,
  occupationDossier,
  type Recurrence,
  reglesAuCreneau,
  utiliseCalendrier,
  verifierRegles,
} from "@/lib/creneaux";
import { manquesDossier, nomRepresentant, phraseManques } from "@/lib/dossier-usager";
import { paieDAvance, tauxGeneralAcompte } from "@/lib/facturation";
import { dateHeure, dateMoyenne, montant, plage } from "@/lib/libelles";
import { proposable, retenuesDossier, retenuSurCreneaux } from "@/lib/materiel-stock";
import { STATUTS_OPTION } from "@/lib/options";
import {
  PARCOURS_ORIGINE,
  type Parcours,
  passagesOuverts,
  refusDePassage,
  statutDepart,
  statutEffectif,
} from "@/lib/parcours-circuit";
import { variablesService } from "@/lib/services";
import { calculerDevis, type Devis } from "@/lib/tarification";
import { auditRecord } from "@/server/audit";
import { joursExclus } from "@/server/calendrier";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { escapeHtml } from "@/server/email-templates";
import { UserFacingError } from "@/server/errors";
import { enabledIn, signatureEnLigneIn } from "@/server/features";
import type { CurrentUser } from "@/server/guards";
import { horairesSaisonDe } from "@/server/horaires";
import { type Attachment, envoyerDepuisModele } from "@/server/mailer";
import { invalidateNavCounts } from "@/server/nav";
import { notifier, notifierAgents } from "@/server/notifications";
import { prochainNumero } from "@/server/numerotation";
import { parcoursDuDossier } from "@/server/parcours-circuit";
import { verifierPieces } from "@/server/pieces";

export const INCLUDE_RESERVATION = {
  espace: { include: { site: true, parent: true, enfants: true } },
  organisation: { include: { profil: true } },
  service: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      signataire: true,
      signataireQualite: true,
    },
  },
  user: true,
  agent: true,
  nature: true,
  creneaux: { orderBy: { startAt: "asc" as const }, include: { personnel: true } },
  options: { include: { option: true } },
  materiels: { include: { materiel: true } },
  factures: { include: { paiements: true }, orderBy: { createdAt: "asc" as const } },
  avenants: { orderBy: { numero: "asc" as const } },
  etatsDesLieux: {
    include: { documents: { orderBy: { position: "asc" as const } } },
    orderBy: { kind: "asc" as const },
  },
} satisfies Prisma.ReservationInclude;

export type ReservationComplete = Prisma.ReservationGetPayload<{
  include: typeof INCLUDE_RESERVATION;
}>;

export async function chargerReservation(id: number): Promise<ReservationComplete | null> {
  return prisma.reservation.findUnique({ where: { id }, include: INCLUDE_RESERVATION });
}

/** L'espace, son parent et ses enfants : réserver l'un bloque les autres. */
export async function familleEspace(espaceId: number): Promise<number[]> {
  const e = await prisma.espace.findUnique({
    where: { id: espaceId },
    select: { id: true, parentId: true, enfants: { select: { id: true } } },
  });
  if (!e) return [espaceId];
  const ids = new Set<number>([e.id, ...e.enfants.map((x) => x.id)]);
  if (e.parentId) {
    ids.add(e.parentId);
    const freres = await prisma.espace.findMany({
      where: { parentId: e.parentId },
      select: { id: true },
    });
    // Les frères d'un sous-espace ne sont PAS bloqués : seul le parent l'est.
    for (const f of freres) ids.delete(f.id);
    ids.add(e.id);
  }
  return [...ids];
}

export type Occupant = Intervalle & {
  id: number;
  reservationId: number | null;
  libelle: string;
  genre: "reservation" | "blocage";
  espaceId: number;
};

/** Tout ce qui occupe un espace (et sa famille) sur une période : créneaux vivants et blocages. */
export async function occupants(
  espaceId: number,
  de: Date,
  a: Date,
  excludeReservationId: number | null = null,
): Promise<Occupant[]> {
  const ids = await familleEspace(espaceId);
  const vivant = {
    status: { in: STATUTS_OCCUPANTS },
    ...(excludeReservationId ? { id: { not: excludeReservationId } } : {}),
  };
  const [creneaux, continus, blocages] = await Promise.all([
    prisma.creneau.findMany({
      where: {
        espaceId: { in: ids },
        status: "prevu",
        startAt: { lt: a },
        endAt: { gt: de },
        reservation: { ...vivant, continu: false },
      },
      include: { reservation: { select: { numero: true, title: true, status: true } } },
    }),
    // Un dossier en occupation continue tient l'espace d'un bout à l'autre, entre ses créneaux
    // aussi : c'est son intervalle entier qui occupe (`occupationDossier`).
    prisma.reservation.findMany({
      where: {
        ...vivant,
        continu: true,
        espaceId: { in: ids },
        startAt: { lt: a },
        endAt: { gt: de },
        creneaux: { some: { status: "prevu" } },
      },
      select: {
        id: true,
        espaceId: true,
        numero: true,
        title: true,
        startAt: true,
        endAt: true,
        creneaux: {
          where: { status: "prevu" },
          select: { id: true },
          orderBy: { startAt: "asc" },
          take: 1,
        },
      },
    }),
    prisma.indisponibilite.findMany({
      where: { espaceId: { in: ids }, startAt: { lt: a }, endAt: { gt: de } },
    }),
  ]);
  return [
    ...creneaux.map((c) => ({
      id: c.id,
      reservationId: c.reservationId,
      espaceId: c.espaceId,
      startAt: c.startAt,
      endAt: c.endAt,
      libelle: `${c.reservation.numero} · ${c.reservation.title}`,
      genre: "reservation" as const,
    })),
    ...continus.map((r) => ({
      id: r.creneaux[0]?.id ?? 0,
      reservationId: r.id,
      espaceId: r.espaceId,
      startAt: r.startAt,
      endAt: r.endAt,
      libelle: `${r.numero} · ${r.title} (occupation continue)`,
      genre: "reservation" as const,
    })),
    ...blocages.map((b) => ({
      id: b.id,
      reservationId: null,
      espaceId: b.espaceId,
      startAt: b.startAt,
      endAt: b.endAt,
      libelle: b.motif ? `Bloqué · ${b.motif}` : "Bloqué",
      genre: "blocage" as const,
    })),
  ];
}

export type Conflit = { demande: Intervalle; existant: Occupant };

/**
 * Les conflits d'une liste de créneaux demandés sur un espace. Un blocage bloque toujours ;
 * les réservations en place ne bloquent qu'à partir de la capacité simultanée de l'espace.
 */
export async function verifierDisponibilite(
  espace: {
    id: number;
    bufferBeforeMin: number;
    bufferAfterMin: number;
    capaciteSimultanee?: number;
  },
  creneaux: Intervalle[],
  excludeReservationId: number | null = null,
): Promise<Conflit[]> {
  if (!creneaux.length) return [];
  const b = bornes(creneaux);
  const marge = Math.max(espace.bufferBeforeMin, espace.bufferAfterMin) * 60_000 + 1;
  const exist = await occupants(
    espace.id,
    new Date(b.startAt.getTime() - marge),
    new Date(b.endAt.getTime() + marge),
    excludeReservationId,
  );
  const marges = { avantMin: espace.bufferBeforeMin, apresMin: espace.bufferAfterMin };
  return [
    ...conflits(
      creneaux,
      exist.filter((o) => o.genre === "blocage"),
      marges,
    ),
    ...conflitsCapacite(
      creneaux,
      exist.filter((o) => o.genre === "reservation"),
      marges,
      espace.capaciteSimultanee ?? 1,
    ),
  ];
}

export type DemandeEntree = {
  espaceId: number;
  title: string;
  natureId: number | null;
  description: string | null;
  participants: number | null;
  isPublicEvent: boolean;
  premier: Intervalle;
  recurrence: Recurrence | null;
  /**
   * Occupation continue : l'espace et le matériel restent réservés entre les créneaux, qui ne sont
   * plus que les tranches d'ouverture. Sans effet sur un dossier d'un seul créneau.
   */
  continu?: boolean;
  options: { optionId: number; quantite: number }[];
  materiels: { materielId: number; quantite: number }[];
  organisationId: number | null;
  userId: string | null;
  source: "portail" | "backoffice";
  gratuit?: boolean;
  /**
   * Gratuité et fondement d'un dossier repris tel quel (jeu de démonstration, dossiers anciens) :
   * aucun écran ne les saisit plus, la gratuité ne tient qu'aux règles de la collectivité.
   */
  gratuitMotif?: string | null;
  /** Un agent peut passer outre délai et horizon. */
  ignorerDelai?: boolean;
  /** Créneau de saison attribué par une campagne : sa caution suit le réglage des campagnes. */
  deCampagne?: boolean;
  statutInitial?: ReservationStatus;
  /** Création en lot (campagne) : ni courriel ni notification, l'appelant prévient groupé. */
  sansCourriel?: boolean;
  /** Option : date limite au-delà de laquelle un dossier non acquis est libéré d'office. */
  optionExpiresAt?: Date | null;
  /**
   * L'agent qui saisit agit-il pour ce service ? Sinon, il enregistre la demande « à traiter »
   * mais ne la crée pas acceptée : la décision revient au service auquel elle est confiée.
   */
  agitPour?: (serviceId: number | null) => boolean;
};

/** Le devis d'une demande (pur calcul, sans écriture). */
export async function deviser(
  espaceId: number,
  usager: UsagerDevis,
  creneaux: Intervalle[],
  options: { optionId: number; quantite: number }[],
  materiels: { materielId: number; quantite: number }[],
  gratuit = false,
  /** Le dossier vient d'un vœu de campagne (créneau de saison). */
  deCampagne = false,
): Promise<Devis> {
  const cfg = await getSettings();
  const [espace, tarifs, opts, mats, profil] = await Promise.all([
    prisma.espace.findUniqueOrThrow({ where: { id: espaceId } }),
    prisma.tarif.findMany({ where: { espaceId } }),
    options.length
      ? prisma.option.findMany({ where: { id: { in: options.map((o) => o.optionId) } } })
      : [],
    materiels.length
      ? prisma.materiel.findMany({ where: { id: { in: materiels.map((m) => m.materielId) } } })
      : [],
    usager.profilId
      ? prisma.referential.findUnique({ where: { id: usager.profilId }, select: { code: true } })
      : null,
  ]);
  // Un service de la collectivité ne paie jamais, une association ne paie pas sur un secteur qui
  // ne fait pas payer les siennes (celles de la commune et les extérieures se règlent à part,
  // d'après le profil tarifaire de l'organisation) : tout est à zéro, sans que ce soit une gratuité accordée
  // par un agent (`gratuit` reste tel que demandé).
  const exonereMotif = exonerationDe(
    reglageDesAssociations(
      {
        commune: { salle: cfg.ASSOCIATIONS_PAIENT_SALLE, sport: cfg.ASSOCIATIONS_PAIENT_SPORT },
        exterieure: {
          salle: cfg.ASSOCIATIONS_EXT_PAIENT_SALLE,
          sport: cfg.ASSOCIATIONS_EXT_PAIENT_SPORT,
        },
      },
      profil?.code,
    ),
    espace.secteur,
    usager.type,
  );
  const exonere = exonereMotif !== null;
  // La caution des associations se règle à part, par secteur, qu'elles paient ou non.
  // Un créneau de saison attribué par une campagne n'en porte une que si la Ville l'a réglé ainsi.
  const cautionEspace = cautionDemandee(
    dispenseDeCaution(
      reglageDesAssociations(
        {
          commune: { salle: cfg.ASSOCIATIONS_CAUTION_SALLE, sport: cfg.ASSOCIATIONS_CAUTION_SPORT },
          exterieure: {
            salle: cfg.ASSOCIATIONS_EXT_CAUTION_SALLE,
            sport: cfg.ASSOCIATIONS_EXT_CAUTION_SPORT,
          },
        },
        profil?.code,
      ),
      espace.secteur,
      usager.type,
    ),
    deCampagne,
    cfg.CAMPAGNES_CAUTION,
  )
    ? espace.cautionAmount
    : 0;
  const devis = calculerDevis({
    tarifs,
    profilId: usager.profilId,
    creneaux,
    options: opts.map((o) => ({
      label: o.label,
      montant: o.montant,
      unite: o.unite,
      quantite: options.find((x) => x.optionId === o.id)?.quantite ?? 1,
    })),
    materiels: mats.map((m) => ({
      label: m.name,
      montant: m.montant,
      unite: m.unite,
      quantite: materiels.find((x) => x.materielId === m.id)?.quantite ?? 1,
    })),
    tvaTaux: cfg.TVA_TAUX,
    caution: cautionEspace,
    gratuit: gratuit || exonere,
    // « Les usagers paient d'avance » porte le taux général à 100 % : l'acompte est la totalité.
    acomptePct: tauxAcompteDe(
      tauxGeneralAcompte(cfg.PAIEMENT_AVANCE, cfg.ACOMPTE_PCT),
      lireAcomptes(cfg.ACOMPTE_PAR_TYPE),
      usager,
    ),
  });
  if (!exonere) return devis;
  // La caution n'est pas une redevance : elle reste due, comme avec un tarif nul dans la grille,
  // sauf si le secteur en dispense les associations.
  const caution = gratuit ? 0 : Math.round((cautionEspace || 0) * 100) / 100;
  return { ...devis, gratuit, exonere: true, exonereMotif: exonereMotif ?? undefined, caution };
}

/**
 * Refuse le matériel rattaché à un autre site ou à un autre espace que celui du dossier (règle
 * pure : `proposable`). Le stock commun accompagne n'importe quel espace.
 */
export async function verifierRattachement(
  materielIds: number[],
  espace: { id: number; siteId: number },
): Promise<void> {
  if (!materielIds.length) return;
  const mats = await prisma.materiel.findMany({
    where: { id: { in: materielIds } },
    include: { site: true, espace: true },
  });
  const refuse = mats.find((m) => !proposable(m, espace));
  if (refuse)
    throw new UserFacingError(
      `« ${refuse.name} » est réservé à ${refuse.espace ? `l'espace « ${refuse.espace.name} »` : `au site « ${refuse.site?.name ?? ""} »`} : il ne peut pas accompagner cette réservation.`,
    );
}

/** Le stock de matériel disponible sur une période (stock total − mobilisé par les dossiers vivants). */
export async function stockDisponible(
  materielId: number,
  de: Date,
  a: Date,
  excludeReservationId: number | null = null,
): Promise<number> {
  return stockDisponibleSur(materielId, [{ startAt: de, endAt: a }], excludeReservationId);
}

/**
 * Le stock disponible sur des créneaux : au pire d'entre eux, ce qui reste une fois ôté ce que
 * les autres dossiers vivants retiennent à ce moment-là. Un dossier ne retient son matériel que
 * pendant ses créneaux prévus (`retenuesDossier`) : une série ne bloque pas le stock entre deux
 * séances.
 */
export async function stockDisponibleSur(
  materielId: number,
  creneaux: readonly Intervalle[],
  excludeReservationId: number | null = null,
): Promise<number> {
  const m = await prisma.materiel.findUnique({ where: { id: materielId } });
  if (!m) return 0;
  if (!creneaux.length) return m.stockTotal - m.horsService;
  const b = bornes([...creneaux]);
  const mobilise = await prisma.reservationMateriel.findMany({
    where: {
      materielId,
      reservation: {
        status: { in: STATUTS_OCCUPANTS },
        startAt: { lt: b.endAt },
        endAt: { gt: b.startAt },
        ...(excludeReservationId ? { id: { not: excludeReservationId } } : {}),
      },
    },
    select: {
      quantite: true,
      reservation: {
        select: {
          startAt: true,
          endAt: true,
          continu: true,
          creneaux: { select: { startAt: true, endAt: true, status: true } },
        },
      },
    },
  });
  const retenu = retenuSurCreneaux(
    creneaux,
    mobilise.map((x) => retenuesDossier(x.reservation.creneaux, x.quantite, x.reservation)),
  );
  return m.stockTotal - m.horsService - retenu;
}

/** Crée un dossier complet. Lève une UserFacingError sur toute règle non respectée. */
export async function creerReservation(
  e: DemandeEntree,
  acteur: string,
): Promise<ReservationComplete> {
  const espace = await prisma.espace.findUnique({
    where: { id: e.espaceId },
    include: { site: true },
  });
  if (!espace?.isActive) throw new UserFacingError("Cet espace n'est pas disponible.");
  if (!e.title.trim()) throw new UserFacingError("Indiquez l'objet de la réservation.");
  const now = new Date();
  const creneaux = developperRecurrence(
    e.premier,
    e.recurrence,
    await joursExclus(e.premier, e.recurrence),
  );
  if (!creneaux.length)
    throw new UserFacingError(
      utiliseCalendrier(e.recurrence)
        ? "Aucun créneau à réserver : toutes les dates tombent pendant les vacances ou un jour férié."
        : "Aucun créneau à réserver.",
    );
  const periodes = await horairesSaisonDe(espace.id);
  for (const c of creneaux) {
    const erreurs = verifierRegles(reglesAuCreneau(espace, periodes, c), c, now, {
      ignorerDelai: e.ignorerDelai,
    });
    if (erreurs.length)
      throw new UserFacingError(`${dateMoyenne(c.startAt)} : ${erreurs.join(" ")}`);
  }
  // En occupation continue, c'est tout l'intervalle qui doit être libre, pas seulement les créneaux.
  const continu = Boolean(e.continu) && creneaux.length > 1;
  const conflitsTrouves = await verifierDisponibilite(espace, occupationDossier(creneaux, continu));
  if (conflitsTrouves.length) {
    const c = conflitsTrouves[0];
    throw new UserFacingError(
      `Créneau indisponible : ${plage(c.demande.startAt, c.demande.endAt)} chevauche « ${c.existant.libelle} »${conflitsTrouves.length > 1 ? ` (${conflitsTrouves.length} conflits)` : ""}.`,
    );
  }
  const b = bornes(creneaux);
  await verifierRattachement(
    e.materiels.map((m) => m.materielId),
    espace,
  );
  for (const m of e.materiels) {
    const dispo = await stockDisponibleSur(m.materielId, occupationDossier(creneaux, continu));
    if (m.quantite > dispo) {
      const mat = await prisma.materiel.findUnique({ where: { id: m.materielId } });
      throw new UserFacingError(
        `Stock insuffisant pour « ${mat?.name ?? "matériel"} » : ${dispo} disponible(s).`,
      );
    }
  }
  const org = e.organisationId
    ? await prisma.organisation.findUnique({
        where: { id: e.organisationId },
        include: { profil: true },
      })
    : null;
  if (e.source === "portail") {
    const cfg0 = await getSettings();
    if (cfg0.VALIDATION_COMPTE_USAGER && org && !org.validatedAt)
      throw new UserFacingError(
        "Votre organisation doit d'abord être validée par la collectivité avant de déposer une demande.",
      );
    if (espace.allowedProfiles.length) {
      const code = org?.profil?.code ?? null;
      if (!code || !espace.allowedProfiles.includes(code))
        throw new UserFacingError(
          "Cet espace n'est pas ouvert à la réservation pour votre profil.",
        );
    }
    // Les données exigées (siège, président et AG pour une association, contact joignable…).
    if (org) {
      const contact = e.userId
        ? await prisma.user.findUnique({
            where: { id: e.userId },
            select: { firstName: true, lastName: true, email: true, phone: true },
          })
        : null;
      const manques = manquesDossier(org, contact);
      if (manques.length)
        throw new UserFacingError(
          `Votre dossier est incomplet pour déposer une demande. ${phraseManques(manques)}`,
        );
      await verifierPieces(org, "depot", cfg0);
    }
    if (!e.participants) throw new UserFacingError("Indiquez le nombre de participants prévus.");
  }
  const devis = await deviser(
    espace.id,
    usagerDevis(org),
    creneaux,
    e.options,
    e.materiels,
    e.gratuit ?? false,
    e.deCampagne ?? false,
  );
  // Le demandeur est toujours l'usager : une saisie au back-office rattache le dossier au
  // premier compte actif de l'organisation (les courriels et la cloche lui parviennent),
  // l'agent n'apparaissant que dans l'historique.
  let demandeurId = e.userId;
  if (e.source === "backoffice") {
    const membre = org
      ? await prisma.user.findFirst({
          where: { organisationId: org.id, kind: "usager", isActive: true },
          orderBy: { createdAt: "asc" },
          select: { id: true },
        })
      : null;
    demandeurId = membre?.id ?? null;
  }
  const cfg = await getSettings();
  // Processus : le dossier est confié à un circuit et à un service. Son parcours peut imposer le
  // statut où il naît ; et si le circuit lui impose une étape préalable (relecture, visa), il
  // ne naît pas acquis mais « à traiter ».
  const { circuitPour } = await import("@/server/circuits");
  const circuit = await circuitPour({
    espaceId: espace.id,
    espace,
    organisation: org,
    gratuit: devis.gratuit,
    isPublicEvent: e.isPublicEvent,
    recurrence: e.recurrence,
    materiels: e.materiels,
    source: e.source,
    montantTtc: devis.ttc,
    participants: e.participants,
    startAt: creneaux[0].startAt,
    createdAt: now,
  });
  let statut = statutDepart(
    circuit?.parcours ?? PARCOURS_ORIGINE,
    e.statutInitial,
    espace.requiresValidation,
  );
  if (
    e.agitPour &&
    circuit?.serviceId &&
    STATUTS_FERMES.includes(statut) &&
    !e.agitPour(circuit.serviceId)
  ) {
    const s = await prisma.service.findUnique({
      where: { id: circuit.serviceId },
      select: { name: true },
    });
    throw new UserFacingError(
      `Cette demande revient au service « ${s?.name ?? "concerné"} » : enregistrez-la « À traiter », il la décidera.`,
    );
  }
  const retenuParCircuit = Boolean(circuit?.bloquantes.length) && STATUTS_FERMES.includes(statut);
  if (retenuParCircuit) statut = "a_traiter";
  // Un dossier acquis d'emblée (saisie d'un agent, espace sans validation) obéit à la règle des pièces.
  if (org && e.source === "backoffice" && STATUTS_FERMES.includes(statut))
    await verifierPieces(org, "acceptation", cfg);
  const [opts, mats] = await Promise.all([
    e.options.length
      ? prisma.option.findMany({ where: { id: { in: e.options.map((o) => o.optionId) } } })
      : [],
    e.materiels.length
      ? prisma.materiel.findMany({ where: { id: { in: e.materiels.map((m) => m.materielId) } } })
      : [],
  ]);
  // Le numéro se prend en dernier : une création refusée plus haut n'en consomme aucun.
  const numero = await prochainNumero("RES");
  const r = await prisma.reservation.create({
    data: {
      numero,
      espaceId: espace.id,
      organisationId: e.organisationId,
      userId: demandeurId,
      title: e.title.trim().slice(0, 160),
      natureId: e.natureId,
      description: e.description,
      participants: e.participants,
      isPublicEvent: e.isPublicEvent,
      continu,
      status: statut,
      startAt: b.startAt,
      endAt: b.endAt,
      recurrence: e.recurrence ? (e.recurrence as object) : undefined,
      setupMin: espace.bufferBeforeMin,
      teardownMin: espace.bufferAfterMin,
      montantHt: devis.ht,
      montantTtc: devis.ttc,
      acompte: devis.acompte,
      caution: devis.caution,
      // Un dossier créé d'emblée acquis attend sa caution, comme après une acceptation.
      ...(devis.caution > 0 && ["acceptee", "a_regler", "confirmee"].includes(statut)
        ? { cautionStatus: "attendue" }
        : {}),
      gratuit: devis.gratuit,
      gratuitMotif: devis.gratuit ? (e.gratuitMotif?.trim().slice(0, 300) ?? null) : null,
      optionExpiresAt:
        e.optionExpiresAt && (STATUTS_OPTION as readonly string[]).includes(statut)
          ? e.optionExpiresAt
          : null,
      source: e.source,
      circuitVersionId: circuit?.versionId ?? null,
      serviceId: circuit?.serviceId ?? null,
      decisionAt: statut === "confirmee" ? now : null,
      decisionBy: statut === "confirmee" ? "automatique" : null,
      creneaux: {
        create: creneaux.map((c) => ({ espaceId: espace.id, startAt: c.startAt, endAt: c.endAt })),
      },
      options: {
        create: e.options
          .filter((o) => opts.some((x) => x.id === o.optionId))
          .map((o) => ({
            optionId: o.optionId,
            quantite: o.quantite,
            montant:
              devis.lignes.find(
                (l) =>
                  l.type === "option" && l.libelle === opts.find((x) => x.id === o.optionId)?.label,
              )?.montant ?? 0,
          })),
      },
      materiels: {
        create: e.materiels
          .filter((m) => mats.some((x) => x.id === m.materielId))
          .map((m) => ({
            materielId: m.materielId,
            quantite: m.quantite,
            montant:
              devis.lignes.find(
                (l) =>
                  l.type === "materiel" &&
                  l.libelle === mats.find((x) => x.id === m.materielId)?.name,
              )?.montant ?? 0,
          })),
      },
      histories: {
        create: {
          action: "Demande déposée",
          comment: `${creneaux.length} créneau(x) · ${RESERVATION_STATUS[statut].label}`,
          performedBy: acteur,
        },
      },
    },
    include: INCLUDE_RESERVATION,
  });
  invalidateNavCounts();
  await auditRecord("creation reservation", `${r.numero} · ${r.title}`, "reservations", acteur);
  if (STATUTS_FERMES.includes(statut) && enabledIn(cfg, "personnel")) {
    const { affecterDossier } = await import("@/server/affectation");
    await affecterDossier(r.id, acteur).catch((err) => console.error("[affectation]", err));
  }
  if (retenuParCircuit) {
    const { etatCircuit, ouvrirEtapesPrealables } = await import("@/server/circuits");
    const etat = await etatCircuit(r);
    if (etat)
      await ouvrirEtapesPrealables(
        r,
        etat,
        acteur,
        devis.gratuit ? `Gratuité demandée : ${e.gratuitMotif?.trim() ?? ""}` : null,
      ).catch((err) => console.error("[circuit]", err));
    await historiser(
      r.id,
      "Dossier retenu par son circuit",
      `${circuit?.name} : ${circuit?.bloquantes.map((x) => x.libelle).join(", ")}`,
      acteur,
    );
  }
  if (e.sansCourriel) return r;
  // Un dossier créé d'emblée signé ou confirmé (saisie d'un agent) entre dans la même séquence
  // de facturation qu'après une signature : acompte (ou totalité) et caution, puis le solde si
  // son moment est déjà venu.
  if (statut === "a_regler" || statut === "confirmee") {
    const { demarrerFacturation, emettreSoldeSiDu } = await import("@/server/facturation");
    await demarrerFacturation(r, acteur).catch((err) => console.error("[facture]", err));
    if (statut === "confirmee") {
      const maj = (await chargerReservation(r.id)) as ReservationComplete | null;
      if (maj) await emettreSoldeSiDu(maj, acteur).catch((err) => console.error("[facture]", err));
    }
  }
  const lienBo = `${cfg.APP_BASE_URL}/reservations/${r.id}`;
  const dates =
    plage(r.startAt, r.endAt) + (creneaux.length > 1 ? ` (${creneaux.length} créneaux)` : "");
  const demandeur = r.user ? `${r.user.firstName} ${r.user.lastName}`.trim() : acteur;
  if (statut === "a_traiter") {
    const emails = await notifierAgents(
      espace.id,
      "reservation",
      `Nouvelle demande ${r.numero}`,
      `${espace.name} · ${dates} · ${demandeur}`,
      `/reservations/${r.id}`,
      r.serviceId,
    );
    await envoyerDepuisModele(
      "reservation_nouvelle_agent",
      emails,
      {
        numero: r.numero,
        espace: espace.name,
        dates,
        demandeur,
        organisation: r.organisation?.name ?? "—",
        titre: r.title,
        lien: lienBo,
      },
      { reservationId: r.id },
    );
  }
  // Un dossier qui naît acquis (saisie d'un agent, espace sans validation) a sa convention, comme
  // après une approbation : sans elle, l'usager signerait un texte qu'il ne peut pas lire.
  if (statut === "acceptee" || statut === "confirmee") {
    const { genererConvention } = await import("@/server/convention");
    await genererConvention(r, acteur).catch((err) => console.error("[convention]", err));
    const apres = (await chargerReservation(r.id)) as ReservationComplete;
    if (statut === "acceptee") {
      await courrielUsager(apres, "reservation_acceptee", {
        suite: signatureEnLigneIn(cfg)
          ? "Il vous reste à signer la convention de mise à disposition depuis votre espace."
          : "Il vous reste à nous retourner signée la convention de mise à disposition, que vous recevez par un second message.",
      });
      await courrielConventionASigner(apres);
    } else {
      await courrielUsager(apres, "reservation_confirmee", {
        consignes: espace.instructions ?? "—",
      });
    }
    return apres;
  }
  await courrielUsager(r, "reservation_recue", { consignes: espace.instructions ?? "—" });
  return r;
}

/** Une émission d'office qui échoue ne fait pas échouer le changement de statut. */
function sansEchec(p: Promise<boolean>): Promise<boolean> {
  return p.catch((e) => {
    console.error("[facture]", e);
    return false;
  });
}

/**
 * Une facture émise d'office (à la signature, à la confirmation) respecte le circuit du dossier :
 * s'il soumet toute facture à un visa, le visa est demandé et la facture attend ; l'agent
 * l'émettra depuis la fiche une fois la réponse reçue.
 */
export async function factureRetenue(
  r: ReservationComplete,
  type: "acompte" | "totale" | "solde" | "caution",
  acteur: string,
): Promise<boolean> {
  const { retenuAvant } = await import("@/server/circuits");
  // L'étape peut joindre le document du dossier : un dossier signé sur papier sans convention
  // éditée (reprise de données) reçoit la sienne avant que le visa soit demandé.
  let dossier = r;
  if (!dossier.conventionDocumentId) {
    const { genererConvention } = await import("@/server/convention");
    await genererConvention(dossier, acteur).catch((e) => console.error("[convention]", e));
    dossier = ((await chargerReservation(r.id)) as ReservationComplete | null) ?? r;
  }
  const libelles = await retenuAvant(
    dossier,
    "avant_facture",
    acteur,
    `Facture envisagée : ${type} · dossier ${r.numero}`,
  ).catch((e) => {
    console.error("[circuit]", e);
    return [] as string[];
  });
  if (!libelles.length) return false;
  await historiser(
    r.id,
    "Facture en attente",
    `${{ acompte: "La facture d'acompte", totale: "La facture", solde: "La facture du solde", caution: "La caution" }[type]} sera émise après : ${libelles.join(", ")}`,
    acteur,
  );
  return true;
}

/** Les variables communes aux courriels d'un dossier. */
export async function variablesDossier(r: ReservationComplete): Promise<Record<string, string>> {
  const cfg = await getSettings();
  const n = r.creneaux.filter((c) => c.status === "prevu").length;
  return {
    numero: r.numero,
    titre: r.title,
    espace: r.espace.name,
    site: r.espace.site.name,
    dates: plage(r.startAt, r.endAt) + (n > 1 ? ` (${n} créneaux)` : ""),
    prenom: r.user?.firstName || r.organisation?.legalFirstName || "Madame, Monsieur",
    demandeur: r.user
      ? `${r.user.firstName} ${r.user.lastName}`.trim()
      : ((r.organisation ? nomRepresentant(r.organisation) : null) ?? ""),
    organisation: r.organisation?.name ?? "",
    lien: `${cfg.APP_BASE_URL}/portail/mes-reservations/${r.id}`,
    lien_bo: `${cfg.APP_BASE_URL}/reservations/${r.id}`,
    consignes: r.espace.instructions ?? "—",
    // Le service auquel le dossier est confié (module Circuits et services) : nom, contact, signature.
    ...variablesService(cfg.COLLECTIVITE_NOM, r.service, escapeHtml),
  };
}

/** Envoie un courriel au demandeur (et notifie son compte). */
export async function courrielUsager(
  r: ReservationComplete,
  key: string,
  extra: Record<string, string> = {},
  attachments?: Attachment[],
): Promise<void> {
  const to = r.user?.email ?? r.organisation?.email;
  if (!to) return;
  if (r.user && r.user.notifEmail === false && !["signature_code"].includes(key)) {
    // Courriels coupés par l'usager : la cloche reste.
  } else {
    await envoyerDepuisModele(
      key,
      to,
      { ...(await variablesDossier(r)), ...extra },
      { reservationId: r.id, attachments },
    );
  }
  if (r.userId) {
    const titres: Record<string, string> = {
      reservation_recue: `Demande ${r.numero} enregistrée`,
      reservation_acceptee: `Demande ${r.numero} acceptée`,
      convention_a_signer: `Convention ${r.numero} à signer`,
      reservation_confirmee: `Réservation ${r.numero} confirmée`,
      reservation_refusee: `Demande ${r.numero} refusée`,
      reservation_annulee: `Réservation ${r.numero} annulée`,
      reservation_infos: `Précisions demandées sur ${r.numero}`,
      reservation_signee: `Convention ${r.numero} signée`,
      fermeture_exceptionnelle: `Fermeture de ${r.espace.name} : ${r.numero} concerné`,
      creneaux_modifies: `Réservation ${r.numero} : nouveaux horaires`,
      priorite_municipale: `Réservation ${r.numero} : créneau réquisitionné par la Ville`,
      avenant_a_signer: `Avenant à signer pour ${r.numero}`,
      avenant_signe: `Avenant de ${r.numero} signé`,
      caution_restituee: `Caution de ${r.numero} restituée`,
      caution_retenue: `Caution de ${r.numero} : retenue`,
      option_relance: `Option ${r.numero} : échéance proche`,
    };
    if (titres[key])
      await notifier(
        r.userId,
        "reservation",
        titres[key],
        r.espace.name,
        `/portail/mes-reservations/${r.id}`,
      );
  }
}

/** Les deux modèles qui demandent la signature de la convention (en ligne, ou sur papier). */
export const MODELES_CONVENTION_A_SIGNER = ["convention_a_signer", "convention_a_retourner"];

/**
 * Demande à l'usager de signer sa convention (premier envoi et relances) : en ligne quand il le
 * peut ; sinon (portail coupé) la convention part en pièce jointe, à retourner signée.
 */
export async function courrielConventionASigner(r: ReservationComplete): Promise<void> {
  if (signatureEnLigneIn(await getSettings())) return courrielUsager(r, "convention_a_signer");
  const { pdfConvention } = await import("@/server/convention");
  const pdf = await pdfConvention(r.id).catch((e) => {
    console.error("[convention à retourner]", e);
    return null;
  });
  await courrielUsager(
    r,
    "convention_a_retourner",
    {},
    pdf
      ? [{ filename: `convention-${r.numero}.pdf`, content: pdf, contentType: "application/pdf" }]
      : undefined,
  );
}

/** Pose (ou déplace) l'échéance d'une option sur un dossier non acquis. */
export async function poserOption(
  r: ReservationComplete,
  expiresAt: Date,
  acteur: string,
): Promise<void> {
  if (!(STATUTS_OPTION as readonly string[]).includes(r.status))
    throw new UserFacingError(
      "Une option se pose sur un dossier à traiter, en attente d'un complément ou accepté.",
    );
  if (expiresAt <= new Date()) throw new UserFacingError("L'échéance de l'option est déjà passée.");
  if (expiresAt > r.startAt)
    throw new UserFacingError("L'échéance de l'option doit précéder le début de la réservation.");
  await prisma.reservation.update({
    where: { id: r.id },
    data: { optionExpiresAt: expiresAt, optionRelanceAt: null },
  });
  await historiser(r.id, "Option posée", `jusqu'au ${dateHeure(expiresAt)}`, acteur);
}

export async function leverOption(r: ReservationComplete, acteur: string): Promise<void> {
  if (!r.optionExpiresAt) throw new UserFacingError("Ce dossier n'est pas en option.");
  await prisma.reservation.update({
    where: { id: r.id },
    data: { optionExpiresAt: null, optionRelanceAt: null },
  });
  await historiser(r.id, "Option levée", null, acteur);
}

/** Remet les bornes du dossier sur ses créneaux vivants. */
export async function majBornes(id: number): Promise<void> {
  const prevus = await prisma.creneau.findMany({ where: { reservationId: id, status: "prevu" } });
  if (!prevus.length) return;
  const b = bornes(prevus);
  await prisma.reservation.update({ where: { id }, data: { startAt: b.startAt, endAt: b.endAt } });
}

export async function historiser(
  reservationId: number,
  action: string,
  comment: string | null,
  acteur: string,
): Promise<void> {
  await prisma.reservationHistory.create({
    data: { reservationId, action, comment, performedBy: acteur },
  });
}

/**
 * Les statuts atteignables depuis l'actuel : les passages du parcours du dossier (celui de sa
 * version de circuit, le cycle d'origine à défaut), avec les modules actifs.
 */
export function transitionsPossibles(
  r: { status: string },
  settings: { SIGNATURE_ENABLED: boolean },
  parcours: Parcours = PARCOURS_ORIGINE,
): ReservationStatus[] {
  return passagesOuverts(parcours, r.status, settings.SIGNATURE_ENABLED);
}

/**
 * Change le statut d'un dossier : vérifie la transition, enregistre la décision, envoie
 * les courriels, pose les notifications. `motif` pour un refus ou une annulation,
 * `message` pour une demande d'informations.
 */
export async function changerStatut(
  id: number,
  nouveau: ReservationStatus,
  acteur: CurrentUser | { name: string; isAgent: boolean },
  opts: {
    motif?: string;
    message?: string;
    parSysteme?: boolean;
    sansFrais?: boolean;
    /** L'appelant prévient lui-même l'usager (réquisition municipale) : pas de courriel d'annulation. */
    sansCourriel?: boolean;
  } = {},
): Promise<ReservationComplete> {
  const r = await chargerReservation(id);
  if (!r) throw new UserFacingError("Réservation introuvable.");
  const cfg = await getSettings();
  const parcours = await parcoursDuDossier(r);
  const admis = opts.parSysteme
    ? Object.keys(RESERVATION_STATUS)
    : transitionsPossibles(r, cfg, parcours);
  if (!admis.includes(nouveau))
    throw new UserFacingError(refusDePassage(parcours, r.status as ReservationStatus, nouveau));
  const now = new Date();
  // Une acceptation (re)vérifie la disponibilité : un autre dossier a pu être confirmé entre-temps.
  if (
    ["acceptee", "confirmee", "a_regler"].includes(nouveau) &&
    !["acceptee", "confirmee", "a_regler"].includes(r.status)
  ) {
    const c = await verifierDisponibilite(
      r.espace,
      occupationDossier(
        r.creneaux.filter((x) => x.status === "prevu"),
        r.continu,
      ),
      r.id,
    );
    if (c.length)
      throw new UserFacingError(
        `Impossible d'accepter : ${plage(c[0].demande.startAt, c[0].demande.endAt)} est déjà occupé par « ${c[0].existant.libelle} ».`,
      );
    if (r.organisation && !opts.parSysteme)
      await verifierPieces(r.organisation, "acceptation", cfg);
  }
  // Là où la signature n'est pas suivie (module éteint, parcours sans « Signée »), une
  // acceptation confirme d'emblée ; et « Signée » ne se pose pas sur un parcours qui l'ignore.
  // Sur un parcours sans signature, un acompte attendu retient le dossier jusqu'à son règlement.
  const effectif = statutEffectif(
    parcours,
    nouveau,
    enabledIn(cfg, "signature"),
    acompteAttendu(r, enabledIn(cfg, "paiements")),
  );
  /** Acceptée sans convention à signer, paiement attendu : « Signée » en base, sans signature. */
  const accepteeARegler = effectif === "a_regler" && nouveau === "acceptee";
  const data: Prisma.ReservationUpdateInput = { status: effectif };
  // La décision : l'acceptation (ou la confirmation directe), ou le refus, qui la remplace.
  if (
    effectif === "refusee" ||
    ((["acceptee", "confirmee"].includes(effectif) || accepteeARegler) && !r.decisionAt)
  ) {
    data.decisionAt = now;
    data.decisionBy = acteur.name;
  }
  // Une demande refusée puis rouverte attend une nouvelle décision.
  if (r.status === "refusee" && effectif === "a_traiter") {
    data.decisionAt = null;
    data.decisionBy = null;
    // Le motif reste dans l'historique ; sur le dossier, il dirait encore « refusé » une fois archivé.
    data.refusalReason = null;
  }
  if (effectif === "refusee") data.refusalReason = opts.motif ?? null;
  if (effectif === "annulee") {
    data.cancelReason = opts.motif ?? null;
    data.cancelledAt = now;
    data.cancelledBy = acteur.name;
  }
  if (effectif === "archivee") data.archivedAt = now;
  if (effectif === "annulee" || effectif === "refusee")
    data.creneaux = { updateMany: { where: {}, data: { status: "annule" } } };
  // Un dossier acquis n'est plus une option.
  if (["a_regler", "confirmee"].includes(effectif) && r.optionExpiresAt)
    data.optionExpiresAt = null;
  // Une caution demandée entre dans son cycle dès que le dossier est acquis.
  if (
    ["acceptee", "a_regler", "confirmee"].includes(effectif) &&
    r.caution > 0 &&
    r.cautionStatus === "aucune"
  )
    data.cautionStatus = "attendue";
  // Frais d'annulation selon le barème, pour un dossier acquis ; l'agent peut y renoncer.
  const frais =
    effectif === "annulee" && !opts.sansFrais && enabledIn(cfg, "paiements")
      ? fraisPrevus(r, lireBareme(cfg.ANNULATION_BAREME), now)
      : null;
  await prisma.reservation.update({ where: { id }, data });
  const libelle = RESERVATION_STATUS[accepteeARegler ? "acceptee" : effectif].label;
  await historiser(
    id,
    libelle,
    opts.motif ??
      opts.message ??
      (accepteeARegler ? "Sans convention à signer : paiement attendu." : null),
    acteur.name,
  );
  // Les créneaux libérés intéressent la liste d'attente de l'espace.
  if (effectif === "annulee" || effectif === "refusee") {
    const { cloreEtapesOuvertes } = await import("@/server/circuits");
    await cloreEtapesOuvertes(id, acteur.name).catch((e) => console.error("[circuit]", e));
    const { notifierLiberation } = await import("@/server/liste-attente");
    await notifierLiberation(
      r.espaceId,
      r.creneaux.filter((c) => c.status === "prevu"),
    ).catch((e) => console.error("[liste d'attente]", e));
  }
  await auditRecord(`reservation ${effectif}`, r.numero, "reservations", acteur.name);
  invalidateNavCounts();
  // Un dossier qui devient ferme : le personnel de service est affecté ou proposé.
  if (
    STATUTS_FERMES.includes(effectif) &&
    !STATUTS_FERMES.includes(r.status as ReservationStatus) &&
    enabledIn(cfg, "personnel")
  ) {
    const { affecterDossier } = await import("@/server/affectation");
    await affecterDossier(id, acteur.name).catch((e) => console.error("[affectation]", e));
  }
  const maj = (await chargerReservation(id)) as ReservationComplete;

  if (effectif === "acceptee") {
    const { genererConvention } = await import("@/server/convention");
    await genererConvention(maj, acteur.name);
    const apres = (await chargerReservation(id)) as ReservationComplete;
    await courrielUsager(apres, "reservation_acceptee", {
      suite: signatureEnLigneIn(cfg)
        ? "Il vous reste à signer la convention de mise à disposition depuis votre espace."
        : "Il vous reste à nous retourner signée la convention de mise à disposition, que vous recevez par un second message.",
    });
    await courrielConventionASigner(apres);
    return apres;
  }
  if (effectif === "confirmee") {
    if (!r.conventionDocumentId) {
      const { genererConvention } = await import("@/server/convention");
      await genererConvention(maj, acteur.name).catch((e) => console.error("[convention]", e));
    }
    const apres = (await chargerReservation(id)) as ReservationComplete;
    // Ce qui n'est pas parti à la signature part ici : acompte (ou totalité) et caution dans un
    // seul courriel ; le solde suit, tout de suite si son moment est déjà venu.
    const { demarrerFacturation, emettreSoldeSiDu } = await import("@/server/facturation");
    await demarrerFacturation(apres, acteur.name).catch((e) => console.error("[facture]", e));
    const facture = (await chargerReservation(id)) as ReservationComplete;
    await emettreSoldeSiDu(facture, acteur.name).catch((e) => console.error("[facture]", e));
    await courrielUsager(apres, "reservation_confirmee");
    return (await chargerReservation(id)) as ReservationComplete;
  }
  if (effectif === "a_regler") {
    let dossier = maj;
    if (accepteeARegler) {
      // Pas de signature sur ce parcours : la convention se range au dossier, et l'usager
      // apprend que son règlement confirmera la réservation.
      const { genererConvention } = await import("@/server/convention");
      await genererConvention(maj, acteur.name).catch((e) => console.error("[convention]", e));
      dossier = (await chargerReservation(id)) as ReservationComplete;
      await courrielUsager(dossier, "reservation_acceptee", {
        suite: paieDAvance(dossier)
          ? "Votre réservation sera confirmée à réception de votre paiement : la facture vous parvient par un second message."
          : "Votre réservation sera confirmée à réception de l'acompte : la facture vous parvient par un second message.",
      });
    }
    // Acompte (ou totalité) attendu : il part tout de suite, avec la caution.
    const { demarrerFacturation } = await import("@/server/facturation");
    if ((await sansEchec(demarrerFacturation(dossier, acteur.name))) || accepteeARegler)
      return (await chargerReservation(id)) as ReservationComplete;
  }
  if (effectif === "terminee") {
    // L'événement a eu lieu : le solde part s'il n'est pas déjà émis.
    const { emettreSoldeSiDu } = await import("@/server/facturation");
    if (await sansEchec(emettreSoldeSiDu(maj, acteur.name)))
      return (await chargerReservation(id)) as ReservationComplete;
  }
  if (effectif === "refusee")
    await courrielUsager(maj, "reservation_refusee", { motif: opts.motif ?? "non précisé" });
  if (effectif === "annulee") {
    // Les factures encore dues tombent avec la réservation ; les frais font l'objet d'une facture propre.
    // Une facture s'annule par un avoir, toujours envoyé à l'usager : c'est la pièce qui en tient
    // lieu ; une caution non réglée, d'un changement de statut.
    const { annulerFacture, annulerParAvoir } = await import("@/server/factures");
    for (const f of maj.factures.filter((x) => x.status === "a_payer")) {
      if (f.type === "caution") {
        if (!f.paiements.length) await annulerFacture(f.id, acteur.name);
      } else await annulerParAvoir(f.id, "Réservation annulée", acteur.name);
    }
    let texteFrais = "";
    if (frais) {
      const { creerFacture } = await import("@/server/factures");
      const f = await creerFacture(maj, "frais", acteur.name, 30, frais.montant).catch((e) => {
        console.error("[frais annulation]", e);
        return null;
      });
      if (f) {
        texteFrais = `Annulation à ${frais.jours} jour(s) du début : des frais de ${montant(frais.montant)} (${frais.taux} % du montant) vous sont facturés (facture ${f.numero}).`;
        await historiser(
          id,
          "Frais d'annulation facturés",
          `${montant(frais.montant)} (${frais.taux} %, à ${frais.jours} jour(s))`,
          acteur.name,
        );
      }
    }
    if (!opts.sansCourriel)
      await courrielUsager(maj, "reservation_annulee", {
        motif: opts.motif ?? "non précisé",
        frais: texteFrais,
      });
    if (!acteur.isAgent)
      await notifierAgents(
        r.espaceId,
        "reservation",
        `Annulation de ${r.numero}`,
        `${r.espace.name} · ${plage(r.startAt, r.endAt)}`,
        `/reservations/${r.id}`,
        r.serviceId,
      );
  }
  if (effectif === "en_traitement" && opts.message) {
    await ajouterMessage(id, acteur, opts.message, false);
    await courrielUsager(maj, "reservation_infos", { message: opts.message });
  }
  return maj;
}

/** Ajoute un message au fil (et prévient l'autre partie). */
export async function ajouterMessage(
  reservationId: number,
  auteur: CurrentUser | { id?: string; name: string; isAgent: boolean },
  body: string,
  isInternal: boolean,
): Promise<void> {
  const texte = body.trim();
  if (!texte) throw new UserFacingError("Le message est vide.");
  const r = await chargerReservation(reservationId);
  if (!r) throw new UserFacingError("Réservation introuvable.");
  await prisma.message.create({
    data: {
      reservationId,
      authorId: "id" in auteur ? (auteur.id ?? null) : null,
      authorKind: auteur.isAgent ? "agent" : "usager",
      body: texte,
      isInternal: auteur.isAgent && isInternal,
    },
  });
  invalidateNavCounts();
  if (isInternal && auteur.isAgent) return;
  const extrait = texte.length > 300 ? `${texte.slice(0, 300)}…` : texte;
  if (auteur.isAgent) {
    await courrielUsager(r, "message_recu", { auteur: auteur.name, message: extrait });
    if (r.userId)
      await notifier(
        r.userId,
        "message",
        `Nouveau message sur ${r.numero}`,
        extrait,
        `/portail/mes-reservations/${r.id}`,
      );
  } else {
    const cfg = await getSettings();
    const emails = await notifierAgents(
      r.espaceId,
      "message",
      `Message de ${auteur.name} sur ${r.numero}`,
      extrait,
      `/reservations/${r.id}`,
      r.serviceId,
    );
    await envoyerDepuisModele(
      "message_recu",
      emails,
      {
        ...(await variablesDossier(r)),
        prenom: "",
        auteur: auteur.name,
        message: extrait,
        lien: `${cfg.APP_BASE_URL}/reservations/${r.id}`,
      },
      { reservationId: r.id },
    );
  }
}

/** Recalcule les montants d'un dossier (après modification des options, du matériel ou du profil). */
export async function recalculerMontants(
  id: number,
  gratuit?: boolean,
  gratuitMotif?: string | null,
): Promise<Devis> {
  const r = await chargerReservation(id);
  if (!r) throw new UserFacingError("Réservation introuvable.");
  const devis = await deviser(
    r.espaceId,
    usagerDevis(r.organisation),
    r.creneaux.filter((c) => c.status === "prevu"),
    r.options.map((o) => ({ optionId: o.optionId, quantite: o.quantite })),
    r.materiels.map((m) => ({ materielId: m.materielId, quantite: m.quantite })),
    gratuit ?? r.gratuit,
    // Un dossier né d'un vœu reste un créneau de campagne à chaque recalcul.
    (await prisma.voeu.count({ where: { reservationId: id } })) > 0,
  );
  await prisma.reservation.update({
    where: { id },
    data: {
      montantHt: devis.ht,
      montantTtc: devis.ttc,
      acompte: devis.acompte,
      caution: devis.caution,
      gratuit: devis.gratuit,
      ...(gratuit !== undefined
        ? {
            gratuitMotif: devis.gratuit
              ? (gratuitMotif?.trim().slice(0, 300) ?? r.gratuitMotif)
              : null,
          }
        : {}),
    },
  });
  return devis;
}

/** Les dossiers visibles par un usager : les siens et ceux de son organisation. */
export function whereUsager(user: CurrentUser): Prisma.ReservationWhereInput {
  return user.organisationId
    ? { OR: [{ userId: user.id }, { organisationId: user.organisationId }] }
    : { userId: user.id };
}

/** L'usager peut-il annuler lui-même (statut vivant et délai respecté) ? */
export function annulableParUsager(
  r: { status: string; startAt: Date },
  delaiJours: number,
  now = new Date(),
): boolean {
  if (!STATUTS_OCCUPANTS.includes(r.status as ReservationStatus)) return false;
  return r.startAt.getTime() - now.getTime() >= delaiJours * 86_400_000;
}
