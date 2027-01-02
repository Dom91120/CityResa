import { describe, expect, it } from "vitest";
import {
  avisCommissionOuvert,
  jalonsSubvention,
  referenceDeliberation,
  refusDePassage,
  transitionsSubvention,
} from "@/lib/subventions";

describe("cycle d'une subvention", () => {
  it("avec commission, l'instruction mène à son avis, puis au vote", () => {
    expect(transitionsSubvention("instruction", true)).toEqual(["avis", "refusee"]);
    expect(transitionsSubvention("avis", true)).toEqual(["votee", "refusee"]);
  });

  it("sans commission, l'instruction mène directement au vote", () => {
    expect(transitionsSubvention("instruction", false)).toEqual(["votee", "refusee"]);
    expect(transitionsSubvention("deposee", false)).toEqual(["instruction", "refusee"]);
  });

  it("un dossier déjà soumis à la commission se vote, même si son circuit n'y passe plus", () => {
    expect(transitionsSubvention("avis", false)).toEqual(["votee", "refusee"]);
  });

  it("un dossier clos ne bouge plus, un dossier voté se verse", () => {
    expect(transitionsSubvention("votee", true)).toEqual(["versee"]);
    expect(transitionsSubvention("refusee", true)).toEqual([]);
    expect(transitionsSubvention("versee", false)).toEqual([]);
    expect(transitionsSubvention("inconnu", true)).toEqual([]);
  });

  it("dit pourquoi un passage est refusé", () => {
    expect(refusDePassage("instruction", "avis", false)).toMatch(/ne passe pas par la commission/);
    expect(refusDePassage("instruction", "votee", true)).toMatch(/d'abord à son avis/);
    expect(refusDePassage("votee", "deposee", true)).toBe(
      "Passage de « Votée » à « Déposée » impossible.",
    );
  });

  it("la frise saute la commission quand le circuit n'y passe pas", () => {
    expect(jalonsSubvention(true).map((j) => j.cle)).toContain("avis");
    expect(jalonsSubvention(false).map((j) => j.cle)).toEqual([
      "brouillon",
      "deposee",
      "instruction",
      "votee",
      "versee",
    ]);
  });

  it("l'avis de la commission ne s'enregistre que sur un dossier qui lui est soumis", () => {
    expect(avisCommissionOuvert({ status: "avis" })).toBe(true);
    expect(avisCommissionOuvert({ status: "instruction" })).toBe(false);
    expect(avisCommissionOuvert({ status: "votee" })).toBe(false);
  });

  it("écrit la référence d'une délibération", () => {
    expect(referenceDeliberation({ numero: "2027-014", date: "12/02/2027" })).toBe(
      "Délibération n° 2027-014 du 12/02/2027",
    );
    expect(referenceDeliberation({ numero: null, date: "12/02/2027" })).toBe(
      "Délibération du 12/02/2027",
    );
    expect(referenceDeliberation({ numero: null, date: null })).toBe("");
  });
});
