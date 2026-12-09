/**
 * Les gestes du module PAIEMENTS (routes POST sous src/app/envoi/paiements) : encaisser,
 * annuler (une facture par un avoir, une caution sans), renvoyer une facture, créer une facture libre.
 */
import { PAIEMENT_MODES } from "@/lib/constantes";
import { annulableParAvoir } from "@/lib/factures";
import { champ } from "@/lib/forms-util";
import { montant } from "@/lib/libelles";
import {
  creerFactureLibre,
  envoyerFacture,
  lireFactureLibre,
  lirePaiement,
  payeDe,
} from "@/modules/paiements/server";
import { auditRecord } from "@/server/audit";
import { prisma } from "@/server/db";
import { UserFacingError } from "@/server/errors";
import {
  annulerFacture,
  annulerParAvoir,
  chargerFacture,
  enregistrerPaiement,
  rembourserAvoir,
} from "@/server/factures";
import type { CurrentUser } from "@/server/guards";
import { pasTrouve, redirigerAvecMessage, suite } from "@/server/http";
import { invalidateNavCounts } from "@/server/nav";

function erreur(e: unknown, retour: string): Promise<Response> {
  if (e instanceof UserFacingError) return redirigerAvecMessage(retour, e.message, "danger");
  throw e;
}

/** POST /paiements/[id]/paiement */
/** La facture d'un dossier confié à un service se traite dans ce service (ou en régie). */
function exigerService(user: CurrentUser, serviceId: number | null | undefined): void {
  if (!user.factureOuverte(serviceId))
    throw new UserFacingError(
      "Cette facture relève d'un dossier confié à un autre service : elle se traite dans ce service.",
    );
}

export async function encaisser(user: CurrentUser, id: number, form: FormData): Promise<Response> {
  const retour = suite(form, `/paiements/${id}`);
  try {
    const f = await chargerFacture(id);
    if (!f) return pasTrouve();
    exigerService(user, f.reservation?.serviceId);
    const p = lirePaiement(form);
    await enregistrerPaiement(id, p.montant, p.mode, p.reference, {
      id: user.id,
      name: user.name,
    });
    // `enregistrerPaiement` date le règlement à l'instant : on pose la date saisie après coup.
    if (p.paidAt) {
      const dernier = await prisma.paiement.findFirst({
        where: { factureId: id },
        orderBy: { id: "desc" },
      });
      if (dernier)
        await prisma.paiement.update({ where: { id: dernier.id }, data: { paidAt: p.paidAt } });
    }
    invalidateNavCounts();
    const apres = await chargerFacture(id);
    const soldee = apres?.status === "payee";
    return redirigerAvecMessage(
      retour,
      `Paiement de ${montant(p.montant)} (${PAIEMENT_MODES[p.mode]}) enregistré${soldee ? " : facture soldée" : ""}.`,
      "success",
    );
  } catch (e) {
    return erreur(e, retour);
  }
}

/** POST /paiements/[id]/annuler */
export async function annuler(user: CurrentUser, id: number, form: FormData): Promise<Response> {
  const retour = suite(form, `/paiements/${id}`);
  try {
    const f = await chargerFacture(id);
    if (!f) return pasTrouve();
    exigerService(user, f.reservation?.serviceId);
    if (f.status === "annulee")
      return redirigerAvecMessage(retour, "Cette pièce est déjà annulée.", "info");
    // Une facture émise ne s'efface pas : elle s'annule par un avoir, qui la cite.
    if (annulableParAvoir(f)) {
      const paye = payeDe(f);
      const avoir = await annulerParAvoir(id, champ(form, "motif"), user.name);
      invalidateNavCounts();
      return redirigerAvecMessage(
        `/paiements/${avoir.id}`,
        `Facture ${f.numero} annulée par l'avoir ${avoir.numero}${paye ? ` : ${montant(paye)} à rembourser à l'usager` : ", sans remboursement"}.`,
        "success",
      );
    }
    await annulerFacture(id, user.email);
    if (f.reservationId)
      await prisma.reservationHistory.create({
        data: {
          reservationId: f.reservationId,
          action: `${f.type === "caution" ? "Caution" : "Avoir"} ${f.numero} ${f.type === "caution" ? "annulée" : "annulé"}`,
          performedBy: user.name,
        },
      });
    invalidateNavCounts();
    return redirigerAvecMessage(
      retour,
      f.type === "caution" ? `Caution ${f.numero} annulée.` : `Avoir ${f.numero} annulé.`,
      "success",
    );
  } catch (e) {
    return erreur(e, retour);
  }
}

/** POST /paiements/[id]/rembourser : l'avoir a été remboursé à l'usager. */
export async function rembourser(user: CurrentUser, id: number, form: FormData): Promise<Response> {
  const retour = suite(form, `/paiements/${id}`);
  try {
    const f = await chargerFacture(id);
    if (!f) return pasTrouve();
    exigerService(user, f.reservation?.serviceId);
    await rembourserAvoir(id, user.email);
    invalidateNavCounts();
    return redirigerAvecMessage(retour, `Avoir ${f.numero} marqué remboursé.`, "success");
  } catch (e) {
    return erreur(e, retour);
  }
}

/** POST /paiements/[id]/renvoyer */
export async function renvoyer(user: CurrentUser, id: number, form: FormData): Promise<Response> {
  const retour = suite(form, `/paiements/${id}`);
  try {
    const f = await chargerFacture(id);
    if (!f) return pasTrouve();
    exigerService(user, f.reservation?.serviceId);
    if (f.status === "annulee") throw new UserFacingError("Cette facture est annulée.");
    const parti = await envoyerFacture(id);
    if (!parti)
      return redirigerAvecMessage(
        retour,
        "Le courriel n'a pas pu partir (modèle désactivé ou envoi en échec).",
        "warning",
      );
    await auditRecord("renvoi facture", f.numero, "paiements", user.email);
    return redirigerAvecMessage(
      retour,
      f.type === "avoir"
        ? `Avoir ${f.numero} renvoyé à l'usager.`
        : `${f.type === "caution" ? "Caution" : "Facture"} ${f.numero} renvoyée à l'usager.`,
      "success",
    );
  } catch (e) {
    return erreur(e, retour);
  }
}

/** POST /paiements/nouvelle */
export async function creerLibre(user: CurrentUser, form: FormData): Promise<Response> {
  try {
    const f = await creerFactureLibre(lireFactureLibre(form), user);
    return redirigerAvecMessage(
      `/paiements/${f.id}`,
      f.type === "avoir"
        ? `Avoir ${f.numero} émis : il reste à rembourser l'usager.`
        : `Facture ${f.numero} émise.`,
      "success",
    );
  } catch (e) {
    return erreur(e, "/paiements/nouvelle");
  }
}
