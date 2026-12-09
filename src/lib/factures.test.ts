import { describe, expect, it } from "vitest";
import {
  annulableParAvoir,
  annulableSimplement,
  aRembourser,
  encaissable,
  estAvoirAnnulation,
  modalitesFacture,
  modeleFacture,
  montantRemboursement,
  nomFacture,
  recuDe,
  statutAvoirAnnulation,
  statutInitialFacture,
} from "@/lib/factures";

describe("factures", () => {
  it("un avoir naît à rembourser, toute autre facture à payer", () => {
    expect(statutInitialFacture("avoir")).toBe("a_rembourser");
    for (const t of ["acompte", "solde", "caution", "frais"])
      expect(statutInitialFacture(t)).toBe("a_payer");
  });

  it("seule une facture à payer s'encaisse", () => {
    expect(encaissable({ status: "a_payer" })).toBe(true);
    for (const s of ["a_rembourser", "payee", "annulee", "remboursee"])
      expect(encaissable({ status: s })).toBe(false);
  });

  it("seul un avoir en attente est à rembourser", () => {
    expect(aRembourser({ status: "a_rembourser" })).toBe(true);
    expect(aRembourser({ status: "remboursee" })).toBe(false);
    expect(aRembourser({ status: "a_payer" })).toBe(false);
  });

  it("une facture se nomme dans une phrase", () => {
    expect(nomFacture("acompte")).toBe("facture d'acompte");
    expect(nomFacture("frais")).toBe("facture de frais d'annulation");
    expect(nomFacture("avoir")).toBe("avoir");
    expect(nomFacture("caution")).toBe("demande de caution");
    expect(nomFacture("autre")).toBe("facture");
  });

  it("hors dossier, un avoir et une facture libre ont leur propre courriel", () => {
    expect(modeleFacture({ type: "solde", reservationId: 12 })).toBe("facture_emise");
    expect(modeleFacture({ type: "solde", reservationId: null })).toBe("facture_libre");
    expect(modeleFacture({ type: "avoir", reservationId: null })).toBe("avoir_emis");
  });

  it("le courriel d'un avoir ne demande aucun règlement", () => {
    expect(modalitesFacture("avoir")).toContain("remboursé");
    expect(modalitesFacture("solde")).toContain("règlement");
  });
});

describe("annulation par avoir", () => {
  it("une facture, due ou réglée, s'annule par un avoir", () => {
    expect(annulableParAvoir({ type: "acompte", status: "a_payer" })).toBe(true);
    expect(annulableParAvoir({ type: "solde", status: "payee" })).toBe(true);
    expect(annulableParAvoir({ type: "frais", status: "a_payer" })).toBe(true);
    expect(annulableParAvoir({ type: "solde", status: "annulee" })).toBe(false);
  });
  it("ni une caution ni un avoir ne s'annulent par un avoir", () => {
    expect(annulableParAvoir({ type: "caution", status: "a_payer" })).toBe(false);
    expect(annulableParAvoir({ type: "avoir", status: "a_rembourser" })).toBe(false);
  });
  it("une caution non réglée et un avoir de trop-facturé s'annulent simplement", () => {
    expect(annulableSimplement({ type: "caution", status: "a_payer" })).toBe(true);
    expect(annulableSimplement({ type: "caution", status: "payee" })).toBe(false);
    expect(annulableSimplement({ type: "avoir", status: "a_rembourser" })).toBe(true);
    expect(annulableSimplement({ type: "avoir", status: "remboursee" })).toBe(false);
    expect(annulableSimplement({ type: "acompte", status: "a_payer" })).toBe(false);
  });
  it("un avoir d'annulation ne s'annule pas", () => {
    const a = { type: "avoir", status: "a_rembourser", origineId: 12 };
    expect(estAvoirAnnulation(a)).toBe(true);
    expect(annulableSimplement(a)).toBe(false);
    expect(estAvoirAnnulation({ type: "avoir", origineId: null })).toBe(false);
  });
  it("sans règlement, l'avoir d'annulation n'attend aucun remboursement", () => {
    expect(statutAvoirAnnulation(0)).toBe("imputee");
    expect(statutAvoirAnnulation(50)).toBe("a_rembourser");
  });
  it("l'avoir d'annulation ne rembourse que ce qui avait été réglé", () => {
    expect(montantRemboursement({ montantTtc: 120, remboursement: 50 })).toBe(50);
    expect(montantRemboursement({ montantTtc: 120, remboursement: 0 })).toBe(0);
    expect(montantRemboursement({ montantTtc: 80, remboursement: null })).toBe(80);
    expect(montantRemboursement({ montantTtc: 80 })).toBe(80);
  });
  it("le courriel d'un avoir sans remboursement le dit", () => {
    expect(modalitesFacture("avoir", 0)).toContain("solde la facture annulée");
    expect(modalitesFacture("avoir", 50)).toContain("remboursé");
  });
});

describe("recuDe", () => {
  const c = (status: string, paiements: number[] = [], type = "caution") => ({
    type,
    status,
    montantTtc: 400,
    paiements: paiements.map((montant) => ({ montant })),
  });
  it("additionne les règlements saisis", () => {
    expect(recuDe(c("a_payer", [100, 50.5], "solde"))).toBe(150.5);
    expect(recuDe(c("payee", [400]))).toBe(400);
  });
  it("compte le montant d'une caution constatée encaissée sans règlement", () => {
    expect(recuDe(c("payee"))).toBe(400);
    expect(recuDe(c("restit_part"))).toBe(400);
    expect(recuDe(c("retenue"))).toBe(400);
    expect(recuDe(c("remboursee"))).toBe(400);
  });
  it("ne compte rien pour une caution due ou annulée, ni pour une autre pièce", () => {
    expect(recuDe(c("a_payer"))).toBe(0);
    expect(recuDe(c("annulee"))).toBe(0);
    expect(recuDe(c("payee", [], "solde"))).toBe(0);
  });
});
