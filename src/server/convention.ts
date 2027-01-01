/**
 * La convention de mise à disposition : rendue en HTML puis en PDF, enregistrée comme
 * pièce du dossier (kind « convention »). Régénérée avec la mention de signature une
 * fois signée.
 */

import { usagerDevis } from "@/lib/acompte";
import { ORGANISATION_TYPES, TARIF_UNITES } from "@/lib/constantes";
import { nomRepresentant, qualiteRepresentant } from "@/lib/dossier-usager";
import { mentionAcompte } from "@/lib/facturation";
import { dateCourte, dateHeure, montant, plage } from "@/lib/libelles";
import { intituleConvention } from "@/lib/parcours-circuit";
import { lignesSignataire, signataireEnLigne } from "@/lib/services";
import {
  bandeauActe,
  documentActe,
  enteteActe,
  MARGES_ACTE,
  signaturesActe,
  va,
} from "@/server/acte-pdf";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { enregistrerPdf } from "@/server/documents";
import { escapeHtml } from "@/server/email-templates";
import { versionFaitSigner } from "@/server/parcours-circuit";
import { htmlVersPdf } from "@/server/pdf";
import { chargerReservation, deviser, type ReservationComplete } from "@/server/reservations";
import { signataireDossier } from "@/server/services";

function p(s: string | null | undefined): string {
  return escapeHtml(s ?? "");
}

/** Le HTML complet de la convention d'un dossier. */
export async function htmlConvention(r: ReservationComplete): Promise<string> {
  const cfg = await getSettings();
  // Le signataire du service auquel le dossier est confié ; à défaut, celui de la collectivité.
  const signataire = signataireDossier(cfg, r.service);
  const devis = await deviser(
    r.espaceId,
    usagerDevis(r.organisation),
    r.creneaux.filter((c) => c.status === "prevu"),
    r.options.map((o) => ({ optionId: o.optionId, quantite: o.quantite })),
    r.materiels.map((m) => ({ materielId: m.materielId, quantite: m.quantite })),
    r.gratuit,
  );
  const creneaux = r.creneaux.filter((c) => c.status === "prevu");
  const occupant = r.organisation
    ? `${p(r.organisation.name)} (${ORGANISATION_TYPES[r.organisation.type] ?? r.organisation.type})${nomRepresentant(r.organisation) ? `, représentée par ${p(nomRepresentant(r.organisation))}, ${p(qualiteRepresentant(r.organisation.type).toLowerCase())}` : ""}`
    : r.user
      ? `${p(r.user.firstName)} ${p(r.user.lastName)}`
      : "—";
  const adresse = r.organisation
    ? [
        r.organisation.address,
        [r.organisation.postalCode, r.organisation.city].filter(Boolean).join(" "),
      ]
        .filter(Boolean)
        .join(", ")
    : "";
  const tarifs = await prisma.tarif.findMany({
    where: { espaceId: r.espaceId },
    include: { profil: true },
  });
  const grille = tarifs.filter((t) =>
    r.organisation?.profilId ? t.profilId === r.organisation.profilId : t.profilId === null,
  );
  const signature = r.signedAt
    ? `<span class="signe">Signé électroniquement</span><br><span class="petit">par ${va(r.signerName)} le ${va(dateHeure(r.signedAt))}${r.signerIp ? ` (IP ${p(r.signerIp)})` : ""}</span>`
    : `<span class="petit i">Signature électronique en attente</span>`;
  // Un site d'un seul espace porte souvent le même nom que lui : on ne l'écrit qu'une fois.
  const memeNom = r.espace.name.trim() === r.espace.site.name.trim();
  const lieu = [
    r.espace.site.address,
    [r.espace.site.postalCode, r.espace.site.city].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");
  return documentActe(`${enteteActe({
    collectivite: cfg.COLLECTIVITE_NOM,
    logo: cfg.COLLECTIVITE_LOGO,
    titre: ["Convention", "de mise", "à disposition"],
    references: [
      ["Numéro de dossier", r.numero],
      ["Éditée le", dateCourte(new Date())],
      ...(r.service ? ([["Service", r.service.name]] as [string, string][]) : []),
    ],
    cartoucheHaut: `Convention de mise à disposition d'un espace municipal<br><br><span style="text-decoration:underline">${p(r.espace.name).toUpperCase()}</span>${memeNom ? "" : `<br>${p(r.espace.site.name)}`}`,
    cartoucheBas: p(r.title),
  })}

${bandeauActe(1, "Les parties")}
<p class="st" style="margin-top:0">Entre</p>
<p class="ligne"><strong>${p(cfg.COLLECTIVITE_NOM)}</strong>${cfg.COLLECTIVITE_ADRESSE ? `, ${p(cfg.COLLECTIVITE_ADRESSE)}` : ""}, représentée par ${p(signataireEnLigne(signataire))}, ci-après « la collectivité »,</p>
<p class="st">Et</p>
<p class="ligne"><span class="v"><strong>${occupant}</strong>${adresse ? `, ${p(adresse)}` : ""}${r.user?.email ? ` (${p(r.user.email)})` : ""}</span>, ci-après « l'occupant ».</p>
${r.service ? `<p class="petit">Dossier suivi par : ${p(r.service.name)}${r.service.email || r.service.phone ? ` (${p([r.service.email, r.service.phone].filter(Boolean).join(" · "))})` : ""}.</p>` : ""}

${bandeauActe(2, "Objet de la mise à disposition")}
<table><tbody>
<tr><td class="lib">Espace :</td><td>${va(r.espace.name)}${memeNom ? "" : `, ${va(r.espace.site.name)}`}${lieu ? `<br>${va(lieu)}` : ""}</td></tr>
<tr><td class="lib">Événement :</td><td>${va(r.title)}${r.nature ? `<br>${va(r.nature.label)}` : ""}</td></tr>
${r.participants ? `<tr><td class="lib">Participants attendus :</td><td>${va(String(r.participants))}</td></tr>` : ""}
</tbody></table>
<p class="st">Créneaux (${creneaux.length})</p>
<table><thead><tr><th>Date et horaires</th><th class="num" style="width:18%">Durée</th></tr></thead><tbody>
${creneaux.map((c) => `<tr><td>${va(plage(c.startAt, c.endAt))}</td><td class="num"><span class="v">${(Math.round(((c.endAt.getTime() - c.startAt.getTime()) / 36e5) * 10) / 10).toLocaleString("fr-FR")} h</span></td></tr>`).join("")}
</tbody></table>

${bandeauActe(3, "Conditions financières")}
${r.gratuit ? `<p><strong>Mise à disposition à titre gracieux.</strong>${r.gratuitMotif ? ` Fondement : ${va(r.gratuitMotif)}.` : ""}</p>` : ""}
<table class="entier"><thead><tr><th>Désignation</th><th class="num" style="width:9%">Qté</th><th class="num" style="width:18%">Prix unitaire</th><th class="num" style="width:18%">Montant</th></tr></thead><tbody>
${devis.lignes.map((l) => `<tr><td>${va(l.libelle)}</td><td class="num">${va(String(l.quantite))}</td><td class="num">${va(montant(l.unitaire))}</td><td class="num">${va(montant(l.montant))}</td></tr>`).join("")}
${devis.lignes.length ? "" : `<tr><td colspan="4" class="i">Aucune redevance.</td></tr>`}
<tr><td colspan="3" class="num">Total HT</td><td class="num">${va(montant(devis.ht))}</td></tr>
${devis.tva ? `<tr><td colspan="3" class="num">TVA (${cfg.TVA_TAUX} %)</td><td class="num">${va(montant(devis.tva))}</td></tr>` : ""}
<tr class="total"><td colspan="3" class="num">Total TTC</td><td class="num">${va(montant(devis.ttc))}</td></tr>
${devis.acompte ? `<tr><td colspan="3" class="num">${mentionAcompte(devis.ttc, devis.acompte, await versionFaitSigner(r.circuitVersionId))}</td><td class="num">${va(montant(devis.acompte))}</td></tr>` : ""}
${devis.caution ? `<tr><td colspan="3" class="num">Caution (restituée après état des lieux)</td><td class="num">${va(montant(devis.caution))}</td></tr>` : ""}
</tbody></table>
${grille.length ? `<p class="petit">Grille appliquée${r.organisation?.profil ? ` (${p(r.organisation.profil.label)})` : ""} : ${grille.map((t) => `${TARIF_UNITES[t.unite] ?? t.unite} ${montant(t.montant)}`).join(" · ")}</p>` : ""}

${bandeauActe(4, "Conditions de mise à disposition")}
<div class="pre justifie">${p(cfg.CONVENTION_TEXTE)}</div>
${r.espace.rules ? `<p class="st">Règlement propre à l'espace</p><div class="pre justifie">${p(r.espace.rules)}</div>` : ""}
${r.espace.instructions ? `<p class="st">Consignes d'accès</p><div class="pre justifie">${p(r.espace.instructions)}</div>` : ""}

${signaturesActe(
  `${lignesSignataire(signataire).map(p).join("<br>")}<br><span class="petit">Accepté le ${r.decisionAt ? dateCourte(r.decisionAt) : dateCourte(new Date())}${r.decisionBy ? ` par ${p(r.decisionBy)}` : ""}</span>`,
  signature,
)}`);
}

/** Génère (ou régénère) le PDF de la convention et l'accroche au dossier. */
export async function genererConvention(r: ReservationComplete, acteur: string): Promise<number> {
  const html = await htmlConvention(r);
  const pdf = await htmlVersPdf(html, MARGES_ACTE, { numeroPages: true });
  if (r.conventionDocumentId) {
    await prisma.document.delete({ where: { id: r.conventionDocumentId } }).catch(() => {});
  }
  const doc = await enregistrerPdf(
    "reservation",
    r.id,
    `convention-${r.numero}${r.signedAt ? "-signee" : ""}.pdf`,
    pdf,
    "convention",
    intituleConvention(Boolean(r.signedAt), await versionFaitSigner(r.circuitVersionId)),
  );
  await prisma.reservation.update({ where: { id: r.id }, data: { conventionDocumentId: doc.id } });
  await prisma.reservationHistory.create({
    data: {
      reservationId: r.id,
      action: r.signedAt ? "Convention signée éditée" : "Convention éditée",
      performedBy: acteur,
    },
  });
  return doc.id;
}

/** Le PDF de la convention d'un dossier (à la volée, sans l'enregistrer). */
export async function pdfConvention(id: number): Promise<Buffer | null> {
  const r = await chargerReservation(id);
  if (!r) return null;
  return htmlVersPdf(await htmlConvention(r), MARGES_ACTE, { numeroPages: true });
}
