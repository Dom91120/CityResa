/**
 * Facturation : factures d'acompte, de solde, de caution ; paiements ; PDF.
 */

import { FACTURE_TYPES, PAIEMENT_MODES } from "@/lib/constantes";
import { resteAFacturer } from "@/lib/facturation";
import {
  aRembourser,
  encaissable,
  modalitesFacture,
  nomFacture,
  statutInitialFacture,
} from "@/lib/factures";
import { dateCourte, espaceEtSite, montant, plage } from "@/lib/libelles";
import { bandeauActe, documentActe, enteteActe, MARGES_ACTE, va } from "@/server/acte-pdf";
import { auditRecord } from "@/server/audit";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { enregistrerPdf } from "@/server/documents";
import { escapeHtml } from "@/server/email-templates";
import { UserFacingError } from "@/server/errors";
import { enabledIn } from "@/server/features";
import { notifier } from "@/server/notifications";
import { prochainNumero } from "@/server/numerotation";
import { htmlVersPdf } from "@/server/pdf";
import {
  chargerReservation,
  courrielUsager,
  type ReservationComplete,
} from "@/server/reservations";

export type FactureComplete = NonNullable<Awaited<ReturnType<typeof chargerFacture>>>;

export async function chargerFacture(id: number) {
  return prisma.facture.findUnique({
    where: { id },
    include: {
      paiements: { include: { recordedBy: true }, orderBy: { paidAt: "asc" } },
      reservation: {
        include: {
          espace: { include: { site: true } },
          user: true,
          organisation: true,
          service: { select: { name: true, email: true, phone: true } },
        },
      },
      organisation: true,
    },
  });
}

export type TypePiece =
  | "acompte"
  | "totale"
  | "solde"
  | "complement"
  | "avoir"
  | "caution"
  | "frais";

/**
 * Crée une pièce pour un dossier (acompte, totalité, solde, complément, avoir, caution, frais)
 * et, sauf `silencieux`, l'envoie à l'usager. Le solde, la totalité et le complément valent ce
 * qu'il reste à facturer du dossier ; l'avoir, ce qui a été facturé en trop.
 */
export async function creerFacture(
  r: ReservationComplete,
  type: TypePiece,
  acteur: string,
  dueDays = 30,
  /** Montant TTC imposé (frais d'annulation). */
  montantForce?: number,
  /** Sans courriel : l'appelant en envoie un seul pour plusieurs pièces. */
  silencieux = false,
) {
  const cfg = await getSettings();
  let ttc: number;
  if (montantForce !== undefined) ttc = Math.round(montantForce * 100) / 100;
  else if (type === "acompte") ttc = r.acompte;
  else if (type === "caution") ttc = r.caution;
  else if (type === "avoir") ttc = -resteAFacturer(r);
  else ttc = resteAFacturer(r);
  if (ttc <= 0)
    throw new UserFacingError(type === "avoir" ? "Rien à rembourser." : "Rien à facturer.");
  const taux = cfg.TVA_TAUX || 0;
  const horsTva = type === "caution" || type === "avoir";
  const ht = horsTva ? ttc : Math.round((ttc / (1 + taux / 100)) * 100) / 100;
  const numero = await prochainNumero(type === "caution" ? "CAU" : "FAC");
  const f = await prisma.facture.create({
    data: {
      numero,
      reservationId: r.id,
      organisationId: r.organisationId,
      type,
      libelle: `${FACTURE_TYPES[type]} · ${r.espace.name} · ${plage(r.startAt, r.endAt)}`,
      montantHt: ht,
      tva: horsTva ? 0 : Math.round((ttc - ht) * 100) / 100,
      montantTtc: ttc,
      // Un avoir se rembourse : ni « À payer », ni échéance.
      status: statutInitialFacture(type),
      dueAt: type === "avoir" ? null : new Date(Date.now() + dueDays * 86_400_000),
      createdBy: acteur,
    },
  });
  await prisma.reservationHistory.create({
    data: {
      reservationId: r.id,
      action: `${FACTURE_TYPES[type]} ${numero} ${type === "avoir" ? "émis" : "émise"}`,
      comment: montant(ttc),
      performedBy: acteur,
    },
  });
  await auditRecord("emission facture", `${numero} · ${montant(ttc)}`, "paiements", acteur);
  try {
    const pdf = await pdfFacture(f.id);
    if (pdf) {
      const doc = await enregistrerPdf(
        "reservation",
        r.id,
        `${numero}.pdf`,
        pdf,
        // Le dépôt de garantie n'est pas une facture : il a son propre type de document.
        type === "caution" ? "caution" : "facture",
        `${FACTURE_TYPES[type]} ${numero}`,
      );
      await prisma.facture.update({ where: { id: f.id }, data: { pdfDocumentId: doc.id } });
    }
  } catch (e) {
    console.error("[facture] PDF impossible :", e);
  }
  if (!silencieux)
    await courrielUsager(r, type === "avoir" ? "avoir_emis" : "facture_emise", {
      type_facture: nomFacture(type),
      numero_facture: numero,
      montant: montant(ttc),
      echeance: f.dueAt ? dateCourte(f.dueAt) : "—",
      modalites: modalitesFacture(type),
    });
  return f;
}

/** Enregistre un paiement ; solde la facture si le total est atteint. */
export async function enregistrerPaiement(
  factureId: number,
  montantPaye: number,
  mode: string,
  reference: string | null,
  acteur: { id: string; name: string },
  paidAt: Date = new Date(),
) {
  const f = await chargerFacture(factureId);
  if (!f) throw new UserFacingError("Facture introuvable.");
  if (f.status === "annulee") throw new UserFacingError("Facture annulée.");
  if (!encaissable(f))
    throw new UserFacingError(
      f.type === "avoir"
        ? "Un avoir ne s'encaisse pas : il se rembourse."
        : "Cette facture n'attend plus de règlement.",
    );
  if (!(mode in PAIEMENT_MODES)) throw new UserFacingError("Mode de paiement inconnu.");
  if (!(montantPaye > 0)) throw new UserFacingError("Montant invalide.");
  await prisma.paiement.create({
    data: { factureId, montant: montantPaye, mode, reference, paidAt, recordedById: acteur.id },
  });
  const total = f.paiements.reduce((s, p) => s + p.montant, 0) + montantPaye;
  const soldee = total + 0.005 >= f.montantTtc;
  if (soldee) {
    await prisma.facture.update({
      where: { id: factureId },
      data: { status: "payee", paidAt },
    });
    // Une caution réglée est encaissée : son cycle (états des lieux, restitution) commence.
    if (f.type === "caution" && f.reservationId)
      await prisma.reservation.updateMany({
        where: { id: f.reservationId, cautionStatus: { in: ["aucune", "attendue"] } },
        data: { cautionStatus: "encaissee", cautionEncaisseeAt: paidAt },
      });
  }
  await auditRecord(
    "paiement",
    `${f.numero} · ${montant(montantPaye)} (${PAIEMENT_MODES[mode]})`,
    "paiements",
    acteur.name,
  );
  if (f.reservationId) {
    await prisma.reservationHistory.create({
      data: {
        reservationId: f.reservationId,
        action: `Paiement reçu · ${f.numero}`,
        comment: `${montant(montantPaye)} · ${PAIEMENT_MODES[mode]}${soldee ? " · facture soldée" : ""}`,
        performedBy: acteur.name,
      },
    });
    const r = await chargerReservation(f.reservationId);
    if (r) {
      await courrielUsager(r, "paiement_recu", {
        numero_facture: f.numero,
        montant: montant(montantPaye),
      });
      if (r.userId)
        await notifier(
          r.userId,
          "paiement",
          `Paiement reçu · ${f.numero}`,
          montant(montantPaye),
          `/portail/mes-reservations/${r.id}`,
        );
      // L'acompte réglé — ou la totalité, pour qui paie d'avance — confirme un dossier signé.
      if (soldee && (f.type === "acompte" || f.type === "totale") && r.status === "signee") {
        const { changerStatut } = await import("@/server/reservations");
        await changerStatut(
          r.id,
          "confirmee",
          { name: acteur.name, isAgent: true },
          { parSysteme: true },
        );
      }
    }
  }
}

export async function annulerFacture(factureId: number, acteur: string): Promise<void> {
  const f = await prisma.facture.findUnique({ where: { id: factureId } });
  if (!f) throw new UserFacingError("Facture introuvable.");
  await prisma.facture.update({ where: { id: factureId }, data: { status: "annulee" } });
  await auditRecord("annulation facture", f.numero, "paiements", acteur);
}

/** Marque un avoir remboursé à l'usager. */
export async function rembourserAvoir(factureId: number, acteur: string): Promise<void> {
  const f = await prisma.facture.findUnique({ where: { id: factureId } });
  if (!f) throw new UserFacingError("Facture introuvable.");
  if (!aRembourser(f)) throw new UserFacingError("Cet avoir n'attend pas de remboursement.");
  await prisma.facture.update({
    where: { id: factureId },
    data: { status: "remboursee", paidAt: new Date() },
  });
  await auditRecord(
    "remboursement avoir",
    `${f.numero} · ${montant(f.montantTtc)}`,
    "paiements",
    acteur,
  );
}

function p(s: string | null | undefined): string {
  return escapeHtml(s ?? "");
}

/** Le PDF d'une facture. */
export async function pdfFacture(id: number): Promise<Buffer | null> {
  const f = await chargerFacture(id);
  if (!f) return null;
  const cfg = await getSettings();
  const r = f.reservation;
  const client = f.organisation ?? r?.organisation;
  const contact = r?.user;
  const paye = f.paiements.reduce((s, x) => s + x.montant, 0);
  // Le service auquel le dossier est confié (module Processus) : l'interlocuteur du débiteur.
  const service = enabledIn(cfg, "processus") ? r?.service : null;
  // « Facture d'acompte », « Avoir »… : le nom en toutes lettres, capitale en tête. Une caution
  // n'est pas une recette : sa pièce s'intitule « Dépôt de garantie ».
  const depot = f.type === "caution";
  const nom = depot ? "dépôt de garantie" : nomFacture(f.type);
  const type = nom.charAt(0).toUpperCase() + nom.slice(1);
  const avoir = f.type === "avoir";
  const debiteur = client
    ? client.name
    : contact
      ? `${contact.firstName} ${contact.lastName}`
      : "—";
  const adresse = client?.address
    ? [client.address, [client.postalCode, client.city].filter(Boolean).join(" ")]
        .filter(Boolean)
        .join(", ")
    : "";
  const cachet =
    f.status === "payee"
      ? `Acquittée le ${f.paidAt ? dateCourte(f.paidAt) : ""}`
      : avoir && f.status === "remboursee"
        ? `Remboursé le ${f.paidAt ? dateCourte(f.paidAt) : ""}`
        : "";
  const ligne = (libelle: string, valeur: string) =>
    `<tr><td class="lib">${libelle} :</td><td>${valeur}</td></tr>`;
  const html = documentActe(
    `${enteteActe({
      collectivite: cfg.COLLECTIVITE_NOM,
      logo: cfg.COLLECTIVITE_LOGO,
      // « Facture » sur une ligne, sa nature sur la suivante.
      titre: depot
        ? ["Dépôt", "de garantie"]
        : type.startsWith("Facture ")
          ? ["Facture", type.slice(8)]
          : [type],
      references: [
        ["Numéro", f.numero],
        ["Émise le", dateCourte(f.createdAt)],
        ...(f.dueAt ? ([["Échéance", dateCourte(f.dueAt)]] as [string, string][]) : []),
        ...(r ? ([["Dossier", r.numero]] as [string, string][]) : []),
      ],
      cartoucheHaut: `${p(type)} N° ${p(f.numero)}<br><span style="text-decoration:underline">${p(debiteur).toUpperCase()}</span>${r ? `<br>${p(r.title)}` : ""}`,
      cartoucheBas: `${avoir ? "Montant à vous rembourser" : "Net à payer"} : ${montant(f.montantTtc)}`,
    })}

${bandeauActe(1, "Les parties")}
<table><thead><tr><th style="width:50%">Émetteur</th><th>Débiteur</th></tr></thead><tbody><tr>
<td><strong>${p(cfg.COLLECTIVITE_NOM)}</strong>${cfg.COLLECTIVITE_ADRESSE ? `<br>${p(cfg.COLLECTIVITE_ADRESSE)}` : ""}</td>
<td><span class="v"><strong>${p(debiteur)}</strong>${adresse ? `<br>${p(adresse)}` : ""}${contact?.email ? `<br>${p(contact.email)}` : ""}</span></td>
</tr></tbody></table>

${bandeauActe(2, "Objet")}
<table><tbody>
${
  r
    ? `${ligne("Réservation", `${va(r.numero)} · ${va(r.title)}`)}
${ligne("Espace", va(espaceEtSite(r.espace)))}
${ligne("Période", va(plage(r.startAt, r.endAt)))}
${service ? ligne("Dossier suivi par", `${p(service.name)}${service.email || service.phone ? ` (${p([service.email, service.phone].filter(Boolean).join(" · "))})` : ""}`) : ""}`
    : ligne("Objet", va(f.libelle))
}
</tbody></table>

${bandeauActe(3, "Décompte")}
<table class="entier"><thead><tr><th>Désignation</th><th class="num" style="width:17%">Montant HT</th><th class="num" style="width:13%">TVA</th><th class="num" style="width:18%">Montant TTC</th></tr></thead><tbody>
<tr><td>${va(f.libelle)}</td><td class="num">${va(montant(f.montantHt))}</td><td class="num">${va(montant(f.tva))}</td><td class="num">${va(montant(f.montantTtc))}</td></tr>
<tr class="total"><td colspan="3" class="num">${avoir ? "Montant à vous rembourser" : "Net à payer"}</td><td class="num">${va(montant(f.montantTtc))}</td></tr>
${paye ? `<tr><td colspan="3" class="num">Déjà réglé</td><td class="num">${va(montant(paye))}</td></tr><tr><td colspan="3" class="num">Reste dû</td><td class="num">${va(montant(Math.max(0, f.montantTtc - paye)))}</td></tr>` : ""}
</tbody></table>
${cachet ? `<p><span class="signe">${cachet}</span></p>` : ""}

${
  avoir
    ? `${bandeauActe(4, "Remboursement")}<p class="justifie">Ce montant vous est dû par la collectivité : il vous sera remboursé par la régie. Vous n'avez rien à régler.</p>`
    : `${bandeauActe(4, "Modalités de règlement")}
<p class="justifie">En régie auprès des services de la collectivité, par chèque à l'ordre du Trésor public, ou par virement en rappelant le numéro ${va(f.numero)}.</p>`
}
${depot ? `<p class="petit i">Dépôt de garantie restitué après l'état des lieux de sortie, sous réserve de dégradations.</p>` : ""}`,
    true,
  );
  return htmlVersPdf(html, MARGES_ACTE, { numeroPages: true });
}
