import { describe, expect, it } from "vitest";
import { afficheUneCarte, buildCsp, ORIGINE_CARTE } from "./csp";

describe("buildCsp", () => {
  it("n'encadre que l'application par défaut", () => {
    expect(buildCsp("n")).toContain("frame-src 'self';");
  });
  it("ajoute les origines encadrables demandées", () => {
    expect(buildCsp("n", false, false, [], [ORIGINE_CARTE])).toContain(
      `frame-src 'self' ${ORIGINE_CARTE};`,
    );
  });
});

describe("afficheUneCarte", () => {
  it("vaut pour la fiche d'un site", () => {
    expect(afficheUneCarte("/sites/12")).toBe(true);
  });
  it("ne vaut ni pour la liste, ni pour le formulaire, ni pour le portail", () => {
    expect(afficheUneCarte("/sites")).toBe(false);
    expect(afficheUneCarte("/sites/12/modifier")).toBe(false);
    expect(afficheUneCarte("/portail/espaces/salle")).toBe(false);
  });
});
