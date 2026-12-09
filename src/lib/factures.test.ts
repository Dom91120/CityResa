import { describe, expect, it } from "vitest";
import {
  aRembourser,
  encaissable,
  modalitesFacture,
  modeleFacture,
  nomFacture,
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
