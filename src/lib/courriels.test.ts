import { describe, expect, it } from "vitest";
import { canalEnvoi, nomModele, statutEnvoi } from "@/lib/courriels";

describe("traces d'envoi", () => {
  it("dit le statut en clair, y compris un statut inconnu", () => {
    expect(statutEnvoi("sent").label).toBe("Envoyé");
    expect(statutEnvoi("simule").label).toBe("Simulé");
    expect(statutEnvoi("erreur").teinte).toBe("red");
    expect(statutEnvoi("autre").label).toBe("autre");
  });
  it("nomme le modèle sans son destinataire, ou par sa clé s'il est inconnu", () => {
    const modeles = [{ key: "facture_annulee", label: "Facture annulée par un avoir (usager)" }];
    expect(nomModele("facture_annulee", modeles)).toBe("Facture annulée par un avoir");
    expect(nomModele("inconnu", modeles)).toBe("inconnu");
    expect(nomModele(null, modeles)).toBe("");
  });
  it("distingue le SMS du courriel", () => {
    expect(canalEnvoi("sms")).toBe("SMS");
    expect(canalEnvoi("email")).toBe("Courriel");
  });
});
