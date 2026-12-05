import { describe, expect, it } from "vitest";
import { RESERVATION_STATUS, statutUsager } from "@/lib/constantes";

describe("statutUsager", () => {
  it("dit « À l'étude » là où l'agent lit « À traiter »", () => {
    expect(statutUsager("a_traiter", true).label).toBe("À l'étude");
    expect(statutUsager("a_traiter", false).label).toBe("À l'étude");
  });

  it("dit « À signer » pour un dossier accepté, si la signature est suivie", () => {
    expect(statutUsager("acceptee", true).label).toBe("À signer");
    expect(statutUsager("acceptee", false).label).toBe("Acceptée");
  });

  it("garde le mot du statut pour les autres", () => {
    for (const s of ["en_traitement", "signee", "confirmee", "terminee", "refusee"] as const)
      expect(statutUsager(s, true)).toBe(RESERVATION_STATUS[s]);
  });
});
