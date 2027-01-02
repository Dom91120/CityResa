/**
 * Facturation : factures d'acompte, de solde, de caution ; paiements ; PDF.
 */

import { FACTURE_TYPES, PAIEMENT_MODES, statutSocle } from "@/lib/constantes";
import { resteAFacturer } from "@/lib/facturation";
import {
  annulableParAvoir,
  annulableSimplement,
  aRembourser,
  encaissable,
  estAvoirAnnulation,
  modalitesFacture,
  montantRemboursement,
  nomFacture,
  statutAvoirAnnulation,
  statutInitialFacture,
} from "@/lib/factures";
import { dateCourte, espaceEtSite, montant, plage } from "@/lib/libelles";
import { formaterSiret } from "@/lib/siret";
import { bandeauActe, documentActe, enteteActe, MARGES_ACTE, va } from "@/server/acte-pdf";
import { auditRecord } from "@/server/audit";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { enregistrerPdf } from "@/server/documents";
import { escapeHtml } from "@/server/email-templates";
import { UserFacingError } from "@/server/errors";
import { enabledIn, payfipPourService } from "@/server/features";
import { notifier } from "@/server/notifications";
import { prochainNumero } from "@/server/numerotation";
import { htmlVersPdf } from "@/server/pdf";
import {
  chargerReservation,
  courrielUsager,
  type ReservationComplete,
} from "@/server/reservations";
import { numcliPayfipDe } from "@/server/services";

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
      // L'avoir qui annule cette facture ; pour un avoir d'annulation, la facture annulée.
      avoir: { select: { id: true, numero: true, motif: true, createdAt: true } },
      origine: { select: { id: true, numero: true, type: true, createdAt: true } },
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
  // La caution et l'avoir ont chacun leur suite : ils ne trouent pas celle des factures.
  const numero = await prochainNumero(
    type === "caution" ? "CAU" : type === "avoir" ? "AVO" : "FAC",
  );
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
      modalites: modalitesFacture(
        type,
        null,
        payfipPourService(cfg, await numcliPayfipDe(r.serviceId)),
      ),
    });
  return f;
}

/** Enregistre un paiement ; solde la facture si le total est atteint. */
export async function enregistrerPaiement(
  factureId: number,
  montantPaye: number,
  mode: string,
  reference: string | null,
  /** `id` nul : règlement reçu sans agent (paiement en ligne). */
  acteur: { id: string | null; name: string },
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
  const paiement = await prisma.paiement.create({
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
      if (
        soldee &&
        (f.type === "acompte" || f.type === "totale") &&
        statutSocle(r) === "a_regler"
      ) {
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
  return paiement;
}

/**
 * Annule d'un simple changement de statut ce qui n'est pas une facture : une caution que personne
 * n'a réglée, un avoir de trop-facturé pas encore remboursé. Une facture, elle, s'annule par un
 * avoir (`annulerParAvoir`).
 */
export async function annulerFacture(factureId: number, acteur: string): Promise<void> {
  const f = await prisma.facture.findUnique({
    where: { id: factureId },
    include: { paiements: { select: { id: true } } },
  });
  if (!f) throw new UserFacingError("Facture introuvable.");
  if (annulableParAvoir(f))
    throw new UserFacingError("Une facture émise ne s'annule que par un avoir.");
  if (estAvoirAnnulation(f))
    throw new UserFacingError("Un avoir d'annulation ne s'annule pas : il tient lieu de pièce.");
  if (!annulableSimplement(f)) throw new UserFacingError("Cette pièce ne peut plus être annulée.");
  if (f.paiements.length)
    throw new UserFacingError(
      "Cette caution porte déjà un règlement : elle se restitue, elle ne s'annule pas.",
    );
  await prisma.facture.update({ where: { id: factureId }, data: { status: "annulee" } });
  await auditRecord(
    f.type === "caution" ? "annulation caution" : "annulation avoir",
    f.numero,
    "paiements",
    acteur,
  );
}

/**
 * Annule une facture par un avoir : l'avoir (suite A…) la cite, reprend son montant et porte le
 * motif ; la facture passe « Annulée ». Ce que l'usager avait réglé lui revient (avoir « À
 * rembourser ») ; sans règlement, l'avoir solde la facture et se clôt aussitôt. Sauf `silencieux`,
 * l'avoir part à l'usager avec son PDF.
 */
export async function annulerParAvoir(
  factureId: number,
  motif: string,
  acteur: string,
  opts: {
    silencieux?: boolean;
    /** Régularisation d'une facture annulée avant les avoirs : déjà « Annulée », sans courriel. */
    retroactif?: boolean;
  } = {},
) {
  const f = await prisma.facture.findUnique({
    where: { id: factureId },
    include: { paiements: { select: { montant: true } }, avoir: { select: { numero: true } } },
  });
  if (!f) throw new UserFacingError("Facture introuvable.");
  if (f.avoir)
    throw new UserFacingError(`Cette facture est déjà annulée par l'avoir ${f.avoir.numero}.`);
  const regularisation =
    opts.retroactif && f.status === "annulee" && f.type !== "caution" && f.type !== "avoir";
  if (!regularisation && !annulableParAvoir(f))
    throw new UserFacingError(
      f.type === "caution"
        ? "Une caution n'est pas une facture : elle s'annule sans avoir."
        : f.status === "annulee"
          ? "Cette facture est déjà annulée."
          : "Cette pièce ne s'annule pas par un avoir.",
    );
  const raison = motif.trim().slice(0, 300);
  if (!raison) throw new UserFacingError("Indiquez le motif de l'annulation.");
  const paye = Math.round(f.paiements.reduce((s, p) => s + p.montant, 0) * 100) / 100;
  const numero = await prochainNumero("AVO");
  const [avoir] = await prisma.$transaction([
    prisma.facture.create({
      data: {
        numero,
        reservationId: f.reservationId,
        organisationId: f.organisationId,
        type: "avoir",
        libelle: `Annulation de la facture ${f.numero} · ${f.libelle}`.slice(0, 200),
        // L'avoir reprend le décompte de la facture qu'il annule, TVA comprise.
        montantHt: f.montantHt,
        tva: f.tva,
        montantTtc: f.montantTtc,
        status: statutAvoirAnnulation(paye),
        remboursement: paye,
        dueAt: null,
        origineId: f.id,
        motif: raison,
        createdBy: acteur,
      },
    }),
    prisma.facture.update({ where: { id: f.id }, data: { status: "annulee" } }),
  ]);
  if (f.reservationId)
    await prisma.reservationHistory.create({
      data: {
        reservationId: f.reservationId,
        action: `Facture ${f.numero} annulée par l'avoir ${numero}`,
        comment: `${montant(f.montantTtc)} · ${raison}${paye ? ` · ${montant(paye)} à rembourser` : ""}`,
        performedBy: acteur,
      },
    });
  await auditRecord(
    "annulation facture",
    `${f.numero} par l'avoir ${numero} · ${montant(f.montantTtc)} · ${raison}`,
    "paiements",
    acteur,
  );
  let pdf: Buffer | null = null;
  try {
    pdf = await pdfFacture(avoir.id);
    if (pdf && f.reservationId) {
      const doc = await enregistrerPdf(
        "reservation",
        f.reservationId,
        `${numero}.pdf`,
        pdf,
        "facture",
        `Avoir ${numero}`,
      );
      await prisma.facture.update({ where: { id: avoir.id }, data: { pdfDocumentId: doc.id } });
    }
  } catch (e) {
    console.error("[avoir] PDF impossible :", e);
  }
  if (!opts.silencieux && !regularisation) {
    try {
      const { envoyerFacture } = await import("@/modules/paiements/server");
      await envoyerFacture(avoir.id);
    } catch (e) {
      // Pas d'adresse connue : l'avoir reste à remettre en main propre.
      if (!(e instanceof UserFacingError)) console.error("[avoir] courriel impossible :", e);
    }
  }
  return avoir;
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
    `${f.numero} · ${montant(montantRemboursement(f))}`,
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
  // Le service auquel le dossier est confié (module Circuits et services) : l'interlocuteur du débiteur.
  const service = enabledIn(cfg, "processus") ? r?.service : null;
  // « Facture d'acompte », « Avoir »… : le nom en toutes lettres, capitale en tête. Une caution
  // n'est pas une recette : sa pièce s'intitule « Dépôt de garantie ».
  const depot = f.type === "caution";
  const nom = depot ? "dépôt de garantie" : nomFacture(f.type);
  const type = nom.charAt(0).toUpperCase() + nom.slice(1);
  const avoir = f.type === "avoir";
  // Un avoir d'annulation cite la facture annulée et ne rembourse que ce qui avait été réglé.
  const origine = avoir ? f.origine : null;
  const retour = montantRemboursement(f);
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
        : f.status === "annulee"
          ? `Annulée${f.avoir ? ` par l'avoir ${f.avoir.numero}` : ""}`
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
        ...(origine ? ([["Annule", origine.numero]] as [string, string][]) : []),
      ],
      cartoucheHaut: `${p(type)} N° ${p(f.numero)}<br><span style="text-decoration:underline">${p(debiteur).toUpperCase()}</span>${r ? `<br>${p(r.title)}` : ""}`,
      cartoucheBas: origine
        ? `Facture ${origine.numero} annulée : ${montant(f.montantTtc)}`
        : f.avoir
          ? `Annulée par l'avoir ${f.avoir.numero}`
          : `${avoir ? "Montant à vous rembourser" : "Net à payer"} : ${montant(f.montantTtc)}`,
    })}

${bandeauActe(1, "Les parties")}
<table><thead><tr><th style="width:50%">Émetteur</th><th>${avoir ? "Bénéficiaire" : "Débiteur"}</th></tr></thead><tbody><tr>
<td><strong>${p(cfg.COLLECTIVITE_NOM)}</strong>${cfg.COLLECTIVITE_ADRESSE ? `<br>${p(cfg.COLLECTIVITE_ADRESSE)}` : ""}${cfg.COLLECTIVITE_SIRET ? `<br>SIRET : ${p(formaterSiret(cfg.COLLECTIVITE_SIRET))}` : ""}</td>
<td><span class="v"><strong>${p(debiteur)}</strong>${adresse ? `<br>${p(adresse)}` : ""}${client?.siret ? `<br>SIRET : ${p(formaterSiret(client.siret))}` : ""}${contact?.email ? `<br>${p(contact.email)}` : ""}</span></td>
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
${origine ? `${ligne("Facture annulée", `${va(origine.numero)}, émise le ${dateCourte(origine.createdAt)}`)}${ligne("Motif", va(f.motif ?? ""))}` : ""}
${f.avoir ? ligne("Annulée par", `l'avoir ${va(f.avoir.numero)} du ${dateCourte(f.avoir.createdAt)}`) : ""}
</tbody></table>

${bandeauActe(3, "Décompte")}
<table class="entier"><thead><tr><th>Désignation</th><th class="num" style="width:17%">Montant HT</th><th class="num" style="width:13%">TVA</th><th class="num" style="width:18%">Montant TTC</th></tr></thead><tbody>
<tr><td>${va(f.libelle)}</td><td class="num">${va(montant(f.montantHt))}</td><td class="num">${va(montant(f.tva))}</td><td class="num">${va(montant(f.montantTtc))}</td></tr>
${
  origine
    ? `<tr class="total"><td colspan="3" class="num">Montant de l'avoir</td><td class="num">${va(montant(f.montantTtc))}</td></tr><tr><td colspan="3" class="num">Réglé sur la facture annulée</td><td class="num">${va(montant(retour))}</td></tr><tr><td colspan="3" class="num">Montant à vous rembourser</td><td class="num">${va(montant(retour))}</td></tr>`
    : `<tr class="total"><td colspan="3" class="num">${avoir ? "Montant à vous rembourser" : "Net à payer"}</td><td class="num">${va(montant(f.montantTtc))}</td></tr>`
}
${paye && !f.avoir ? `<tr><td colspan="3" class="num">Déjà réglé</td><td class="num">${va(montant(paye))}</td></tr><tr><td colspan="3" class="num">Reste dû</td><td class="num">${va(montant(Math.max(0, f.montantTtc - paye)))}</td></tr>` : ""}
</tbody></table>
${cachet ? `<p><span class="signe">${cachet}</span></p>` : ""}

${
  avoir
    ? origine && retour === 0
      ? `${bandeauActe(4, "Portée de l'avoir")}<p class="justifie">Cet avoir annule la facture ${va(origine.numero)}, qui n'est plus due. Vous n'avez rien à régler et aucun remboursement n'est attendu.</p>`
      : origine
        ? `${bandeauActe(4, "Remboursement")}<p class="justifie">Cet avoir annule la facture ${va(origine.numero)}. La somme que vous aviez réglée, ${va(montant(retour))}, vous sera remboursée par la régie. Vous n'avez rien à régler.</p>`
        : `${bandeauActe(4, "Remboursement")}<p class="justifie">Ce montant vous est dû par la collectivité : il vous sera remboursé par la régie. Vous n'avez rien à régler.</p>`
    : f.avoir
      ? `${bandeauActe(4, "Annulation")}<p class="justifie">Cette facture est annulée par l'avoir ${va(f.avoir.numero)} du ${dateCourte(f.avoir.createdAt)} : elle n'est plus due.</p>`
      : `${bandeauActe(4, "Modalités de règlement")}
<p class="justifie">${!depot && r && payfipPourService(cfg, await numcliPayfipDe(r.serviceId)) ? `En ligne par carte bancaire depuis votre espace usager, ${va(`${cfg.APP_BASE_URL}/portail`)} (paiement sécurisé PayFiP de la DGFiP), ou en ` : "En "}régie auprès des services de la collectivité, par chèque à l'ordre du Trésor public, ou par virement en rappelant le numéro ${va(f.numero)}.</p>`
}
${depot ? `<p class="petit i">Dépôt de garantie restitué après l'état des lieux de sortie, sous réserve de dégradations.</p>` : ""}`,
    true,
  );
  return htmlVersPdf(html, MARGES_ACTE, { numeroPages: true });
}
