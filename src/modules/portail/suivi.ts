/**
 * Le suivi des dossiers d'un usager : chargement contrôlé (whereUsager), la phrase
 * « prochaine étape » d'un dossier, le fil de discussion visible (jamais les notes
 * internes), l'historique sans notes internes.
 */
import type { Prisma } from "@/generated/prisma/client";
import { RESERVATION_STATUS, type ReservationStatus, statutSocle } from "@/lib/constantes";
import { paieDAvance } from "@/lib/facturation";
import type { AppSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { enabledIn } from "@/server/features";
import type { CurrentUser } from "@/server/guards";
import {
  annulableParUsager,
  INCLUDE_RESERVATION,
  type ReservationComplete,
  whereUsager,
} from "@/server/reservations";

export const INCLUDE_RESERVATION_USAGER = {
  ...INCLUDE_RESERVATION,
  espace: {
    include: {
      site: true,
      documents: {
        where: { kind: "photo", isPublic: true },
        orderBy: [{ position: "asc" as const }, { createdAt: "desc" as const }],
        take: 1,
      },
    },
  },
} satisfies Prisma.ReservationInclude;

export type ReservationUsager = Prisma.ReservationGetPayload<{
  include: typeof INCLUDE_RESERVATION_USAGER;
}>;

/** Les dossiers visibles par l'usager. */
export async function reservationsUsager(user: CurrentUser): Promise<ReservationUsager[]> {
  return prisma.reservation.findMany({
    where: whereUsager(user),
    include: INCLUDE_RESERVATION_USAGER,
    orderBy: { startAt: "asc" },
  });
}

/** Un dossier de l'usager, ou null s'il n'est pas le sien. */
export async function reservationUsager(
  user: CurrentUser,
  id: number,
): Promise<ReservationUsager | null> {
  return prisma.reservation.findFirst({
    where: { AND: [{ id }, whereUsager(user)] },
    include: INCLUDE_RESERVATION_USAGER,
  });
}

/** Le dossier appartient-il à l'usager ? (contrôle des routes d'écriture) */
export async function possede(user: CurrentUser, id: number): Promise<boolean> {
  const r = await prisma.reservation.findFirst({
    where: { AND: [{ id }, whereUsager(user)] },
    select: { id: true },
  });
  return Boolean(r);
}

/**
 * `action` : l'usager doit agir (ancre de la rubrique où il le fait) ; le bandeau prend alors la
 * couleur du statut et porte un bouton au libellé `bouton`. Sans action, il attend ou tout est en ordre.
 */
export type Etape = {
  texte: string;
  icone: string;
  teinte: string;
  action?: string;
  bouton?: string;
};

/** La phrase « prochaine étape » d'un dossier, pour l'usager. */
export function prochaineEtape(
  r: Pick<
    ReservationComplete,
    "status" | "startAt" | "acompte" | "montantTtc" | "factures" | "signedAt"
  >,
  cfg: AppSettings,
): Etape {
  const s = statutSocle(r) as ReservationStatus;
  const facturesDues = r.factures.filter((f) => f.status === "a_payer");
  // Une caution n'est pas une facture : le portail la nomme quand elle seule reste à régler.
  const seuleCaution = facturesDues.length > 0 && facturesDues.every((f) => f.type === "caution");
  switch (s) {
    case "a_traiter":
      return {
        texte:
          "Votre demande est bien reçue : la collectivité l'étudie et vous répond au plus vite.",
        icone: "hourglass",
        teinte: "amber",
      };
    case "en_traitement":
      return {
        texte:
          "La collectivité vous a demandé des précisions : répondez dans le fil de discussion.",
        icone: "message-circle",
        teinte: "sky",
        action: "messages",
        bouton: "Répondre",
      };
    case "acceptee":
      return enabledIn(cfg, "signature")
        ? {
            texte:
              "Bonne nouvelle, votre demande est acceptée : il vous reste à signer la convention.",
            icone: "pen-line",
            teinte: "rose",
            action: "signature",
            bouton: "Signer",
          }
        : {
            texte: "Votre demande est acceptée : la collectivité finalise la convention.",
            icone: "file-signature",
            teinte: "rose",
          };
    case "a_regler":
      return facturesDues.length
        ? {
            texte: `${r.signedAt ? "Convention signée" : "Votre demande est acceptée"} : votre réservation sera confirmée à réception de ${paieDAvance(r) ? "votre paiement" : "l'acompte"}.`,
            icone: "credit-card",
            teinte: "violet",
            action: "factures",
            bouton: "Voir la facture",
          }
        : {
            texte: r.signedAt
              ? "Convention signée : la confirmation est en cours."
              : "Votre demande est acceptée : la confirmation est en cours.",
            icone: "file-check",
            teinte: "violet",
          };
    case "confirmee":
      return facturesDues.length
        ? {
            texte: seuleCaution
              ? "Réservation confirmée. La caution reste à régler avant l'événement."
              : "Réservation confirmée. Une facture reste à régler avant l'événement.",
            icone: "credit-card",
            teinte: "emerald",
            action: "factures",
            bouton: seuleCaution ? "Voir la caution" : "Voir la facture",
          }
        : {
            texte: "Tout est en ordre : l'espace est réservé pour vous.",
            icone: "circle-check",
            teinte: "emerald",
          };
    case "terminee":
      return { texte: "L'événement a eu lieu. Merci !", icone: "check-check", teinte: "slate" };
    case "refusee":
      return {
        texte: "La collectivité n'a pas pu donner suite à cette demande.",
        icone: "circle-x",
        teinte: "red",
      };
    case "annulee":
      return { texte: "Cette réservation a été annulée.", icone: "ban", teinte: "red" };
    default:
      return { texte: RESERVATION_STATUS[s]?.aide ?? "", icone: "archive", teinte: "slate" };
  }
}

/** Le dossier est-il « en cours » (onglet En cours) ? */
export function enCours(status: string): boolean {
  return RESERVATION_STATUS[status as ReservationStatus]?.actif ?? false;
}

/** L'usager peut-il annuler lui-même ce dossier ? */
export function peutAnnuler(r: { status: string; startAt: Date }, cfg: AppSettings): boolean {
  return annulableParUsager(r, cfg.DELAI_ANNULATION_JOURS);
}

/** Le fil de discussion visible par l'usager (jamais les notes internes). */
export async function messagesVisibles(reservationId: number) {
  return prisma.message.findMany({
    where: { reservationId, isInternal: false },
    include: { author: { select: { firstName: true, lastName: true, name: true } } },
    orderBy: { createdAt: "asc" },
  });
}

/** Marque lus les messages de la collectivité sur ce dossier. */
export async function marquerMessagesLus(reservationId: number): Promise<void> {
  await prisma.message.updateMany({
    where: { reservationId, authorKind: "agent", isInternal: false, readAt: null },
    data: { readAt: new Date() },
  });
}

/** L'historique visible par l'usager : sans les notes internes. */
export async function historiqueVisible(reservationId: number) {
  const lignes = await prisma.reservationHistory.findMany({
    where: { reservationId },
    orderBy: { performedAt: "desc" },
  });
  return lignes.filter((l) => !/interne/i.test(l.action));
}
