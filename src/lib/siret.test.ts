import { describe, expect, it } from "vitest";
import { controlerSiret, formaterSiret, siretExige, siretValide } from "./siret";

describe("siret", () => {
  it("quatorze chiffres et une clé juste", () => {
    expect(siretValide("81234567800021")).toBe(true);
    expect(siretValide("812 345 678 00021")).toBe(true);
    expect(siretValide("81234567800022")).toBe(false);
    expect(siretValide("8123456780002")).toBe(false);
    expect(siretValide("00000000000000")).toBe(false);
    expect(siretValide("8123456780002A")).toBe(false);
  });

  it("les établissements de La Poste ont leur propre clé", () => {
    expect(siretValide("35600000000048")).toBe(true);
    expect(siretValide("35600000049837")).toBe(true);
    expect(siretValide("35600000049838")).toBe(false);
  });

  it("se présente par groupes", () => {
    expect(formaterSiret("81234567800021")).toBe("812 345 678 00021");
    expect(formaterSiret("812.345.678-00021")).toBe("812 345 678 00021");
    expect(formaterSiret("abc")).toBe("abc");
  });

  it("est exigé d'une entreprise, contrôlé pour les autres", () => {
    expect(siretExige("entreprise")).toBe(true);
    expect(siretExige("association")).toBe(false);
    expect(controlerSiret("entreprise", "")).toEqual({
      siret: null,
      erreur: "Indiquez le SIRET de l'entreprise (14 chiffres).",
    });
    expect(controlerSiret("association", null)).toEqual({ siret: null, erreur: null });
    expect(controlerSiret("association", "1234")).toEqual({
      siret: null,
      erreur: "Le SIRET compte 14 chiffres.",
    });
    expect(controlerSiret("association", "81234567800022").erreur).toContain("pas valide");
    expect(controlerSiret("entreprise", "81234567800021")).toEqual({
      siret: "812 345 678 00021",
      erreur: null,
    });
  });
});
