import { describe, expect, it } from "vitest";
import {
  acompteAttendu,
  ETAPES,
  etapesFrise,
  issueDossier,
  RESERVATION_STATUS,
  statutAgent,
  statutPlanning,
  statutUsager,
} from "@/lib/constantes";

describe("statutUsager", () => {
  it("dit « À l'étude » là où l'agent lit « À traiter »", () => {
    expect(statutUsager("a_traiter", true).label).toBe("À l'étude");
    expect(statutUsager("a_traiter", false).label).toBe("À l'étude");
  });

  it("dit « À signer » pour un dossier accepté, si la signature est suivie", () => {
    expect(statutUsager("acceptee", true).label).toBe("À signer");
    expect(statutUsager("acceptee", false).label).toBe("Acceptée");
  });

  it("dit « Complément à fournir » là où l'agent lit « Complément demandé »", () => {
    expect(RESERVATION_STATUS.en_traitement.label).toBe("Complément demandé");
    expect(statutUsager("en_traitement", true).label).toBe("Complément à fournir");
    expect(statutUsager("en_traitement", false).label).toBe("Complément à fournir");
  });

  it("garde le mot du statut pour les autres", () => {
    for (const s of ["signee", "confirmee", "terminee", "refusee"] as const)
      expect(statutUsager(s, true)).toBe(RESERVATION_STATUS[s]);
  });
});

describe("statutAgent", () => {
  it("dit « À signer », comme le portail, pour un dossier accepté, si la signature est suivie", () => {
    const s = statutAgent("acceptee", true);
    expect(s.label).toBe("À signer");
    expect(s.label).toBe(statutUsager("acceptee", true).label);
    expect(s.teinte).toBe(RESERVATION_STATUS.acceptee.teinte);
  });

  it("garde « Acceptée » sans module de signature, et le mot des autres statuts", () => {
    expect(statutAgent("acceptee", false)).toBe(RESERVATION_STATUS.acceptee);
    for (const s of ["a_traiter", "en_traitement", "signee", "confirmee"] as const)
      expect(statutAgent(s, true)).toBe(RESERVATION_STATUS[s]);
  });

  it("ne touche pas au mot de la décision", () => {
    expect(RESERVATION_STATUS.acceptee.label).toBe("Acceptée");
  });
});

describe("etapesFrise", () => {
  it("garde les quatre étapes sans acompte", () => {
    expect(etapesFrise(false)).toBe(ETAPES);
  });

  it("intercale « Acompte » avant la confirmation quand un acompte est attendu", () => {
    const e = etapesFrise(true);
    expect(e.map((x) => x.label)).toEqual([
      "Demande",
      "Signature",
      "Acompte",
      "Confirmée",
      "Terminée",
    ]);
    expect(e.find((x) => x.statuts.includes("signee"))?.cle).toBe("acompte");
    expect(e.find((x) => x.statuts.includes("confirmee"))?.cle).toBe("confirmation");
  });

  it("place chaque statut du parcours sur une seule étape", () => {
    for (const acompte of [false, true]) {
      const statuts = etapesFrise(acompte).flatMap((x) => x.statuts);
      expect(new Set(statuts).size).toBe(statuts.length);
      expect(statuts).toContain("signee");
    }
  });
});

describe("acompteAttendu", () => {
  it("demande le module Paiements, un dossier payant et un acompte", () => {
    expect(acompteAttendu({ montantTtc: 200, acompte: 60 }, true)).toBe(true);
    expect(acompteAttendu({ montantTtc: 200, acompte: 60 }, false)).toBe(false);
    expect(acompteAttendu({ montantTtc: 200, acompte: 0 }, true)).toBe(false);
    expect(acompteAttendu({ montantTtc: 0, acompte: 60 }, true)).toBe(false);
  });
});

describe("issueDossier", () => {
  it("rend le statut d'un dossier vivant", () => {
    expect(issueDossier({ status: "confirmee", refusalReason: "x" })).toBe("confirmee");
  });
  it("retrouve l'issue d'un dossier archivé", () => {
    expect(issueDossier({ status: "archivee", cancelledAt: new Date() })).toBe("annulee");
    expect(issueDossier({ status: "archivee", refusalReason: "Salle indisponible" })).toBe(
      "refusee",
    );
    expect(issueDossier({ status: "archivee" })).toBe("archivee");
  });
});

describe("statutPlanning", () => {
  it("garde les dossiers en cours et terminés, sous leur statut", () => {
    expect(statutPlanning("a_traiter")).toBe("a_traiter");
    expect(statutPlanning("confirmee")).toBe("confirmee");
    expect(statutPlanning("terminee")).toBe("terminee");
  });

  it("lit un dossier archivé comme terminé et écarte les refusés et annulés", () => {
    expect(statutPlanning("archivee")).toBe("terminee");
    expect(statutPlanning("refusee")).toBeNull();
    expect(statutPlanning("annulee")).toBeNull();
  });
});
