import { describe, expect, it } from "vitest";
import {
  associationExoneree,
  associationSansCaution,
  decrireAcomptes,
  dispenseDeCaution,
  ecrireAcomptes,
  exonerationDe,
  lireAcomptes,
  reglageDesAssociations,
  tauxAcompte,
  tauxAcompteDe,
  typesAvecAcompte,
  usagerDevis,
} from "@/lib/acompte";

describe("lireAcomptes", () => {
  it("lit un taux par type d'usager", () => {
    expect(lireAcomptes("association:0;entreprise:50")).toEqual({ association: 0, entreprise: 50 });
    expect(lireAcomptes(" entreprise : 12,5 % ")).toEqual({ entreprise: 12.5 });
  });

  it("ignore les types inconnus, les taux invalides et les doublons, borne à 100", () => {
    expect(lireAcomptes("club:10;association:abc;entreprise:150;entreprise:20")).toEqual({
      entreprise: 100,
    });
    expect(lireAcomptes("")).toEqual({});
    expect(lireAcomptes(null)).toEqual({});
  });

  it("se réécrit dans l'ordre des types", () => {
    expect(ecrireAcomptes(lireAcomptes("entreprise:50;association:0"))).toBe(
      "association:0;entreprise:50",
    );
    expect(ecrireAcomptes({})).toBe("");
  });
});

describe("tauxAcompte", () => {
  const parType = lireAcomptes("association:0;entreprise:50");

  it("prend le taux du type quand il existe, zéro compris", () => {
    expect(tauxAcompte(30, parType, "association")).toBe(0);
    expect(tauxAcompte(30, parType, "entreprise")).toBe(50);
  });

  it("retombe sur le taux général pour un type sans taux propre ou inconnu", () => {
    expect(tauxAcompte(30, parType, "particulier")).toBe(30);
    expect(tauxAcompte(30, parType, null)).toBe(30);
    expect(tauxAcompte(30, {}, "association")).toBe(30);
  });
});

describe("usagerDevis", () => {
  it("tient un dossier sans organisation pour celui d'un particulier", () => {
    expect(usagerDevis(null)).toEqual({ profilId: null, type: "particulier", horsAppli: false });
    expect(usagerDevis({ profilId: 4, type: "association", paiementHorsAppli: true })).toEqual({
      profilId: 4,
      type: "association",
      horsAppli: true,
    });
  });
});

describe("decrireAcomptes", () => {
  it("dit le taux général et les exceptions", () => {
    expect(decrireAcomptes(30, {})).toBe("30 %");
    expect(decrireAcomptes(30, lireAcomptes("entreprise:50;association:0"))).toBe(
      "30 %, sauf association 0 %, entreprise 50 %",
    );
  });
});

describe("tauxAcompteDe", () => {
  it("ne demande aucun acompte à qui règle hors de l'application", () => {
    const parType = lireAcomptes("association:20");
    expect(
      tauxAcompteDe(30, parType, { profilId: null, type: "association", horsAppli: true }),
    ).toBe(0);
    expect(tauxAcompteDe(30, parType, { profilId: null, type: "association" })).toBe(20);
    expect(
      tauxAcompteDe(30, parType, { profilId: null, type: "entreprise", horsAppli: false }),
    ).toBe(30);
  });
});

describe("associationSansCaution", () => {
  const versent = { salle: true, sport: false };
  it("dispense de caution les associations du secteur réglé ainsi, elles seules", () => {
    expect(associationSansCaution(versent, "sport", "association")).toBe(true);
    expect(associationSansCaution(versent, "salle", "association")).toBe(false);
    expect(associationSansCaution(versent, "sport", "entreprise")).toBe(false);
    expect(associationSansCaution(versent, "sport", null)).toBe(false);
    expect(associationSansCaution(versent, "autre", "association")).toBe(false);
  });
});

describe("typesAvecAcompte", () => {
  it("écarte le service de la collectivité, qui ne paie rien", () => {
    expect(typesAvecAcompte(["association", "service_interne", "collectivite"])).toEqual([
      "association",
      "collectivite",
    ]);
  });
});

describe("exonerationDe", () => {
  const paient = { salle: false, sport: true };

  it("exonère un service de la collectivité sur tous les secteurs, quel que soit le réglage", () => {
    expect(exonerationDe(paient, "salle", "service_interne")).toBe("service");
    expect(exonerationDe(paient, "sport", "service_interne")).toBe("service");
    expect(exonerationDe({}, "sport", "service_interne")).toBe("service");
  });

  it("laisse les associations au réglage de leur secteur, et fait payer les autres", () => {
    expect(exonerationDe(paient, "salle", "association")).toBe("association");
    expect(exonerationDe(paient, "sport", "association")).toBeNull();
    expect(exonerationDe(paient, "salle", "collectivite")).toBeNull();
    expect(exonerationDe(paient, "salle", "particulier")).toBeNull();
    expect(exonerationDe(paient, "salle", null)).toBeNull();
  });
});

describe("reglageDesAssociations", () => {
  const reglages = {
    commune: { salle: false, sport: true },
    exterieure: { salle: true, sport: true },
  };

  it("prend le réglage des associations extérieures pour leur profil, celui de la commune sinon", () => {
    expect(reglageDesAssociations(reglages, "association_exterieure")).toBe(reglages.exterieure);
    expect(reglageDesAssociations(reglages, "association_commune")).toBe(reglages.commune);
    expect(reglageDesAssociations(reglages, "autre_profil")).toBe(reglages.commune);
    expect(reglageDesAssociations(reglages, null)).toBe(reglages.commune);
  });

  it("fait payer l'association extérieure là où celle de la commune ne paie pas", () => {
    const de = (code: string) =>
      exonerationDe(reglageDesAssociations(reglages, code), "salle", "association");
    expect(de("association_commune")).toBe("association");
    expect(de("association_exterieure")).toBeNull();
  });
});

describe("associationExoneree", () => {
  const paient = { salle: false, sport: true };

  it("dispense les associations sur le secteur qui ne les fait pas payer", () => {
    expect(associationExoneree(paient, "salle", "association")).toBe(true);
    expect(associationExoneree(paient, "sport", "association")).toBe(false);
  });

  it("ne dispense ni les autres types, ni un usager de type inconnu, ni un secteur absent", () => {
    expect(associationExoneree(paient, "salle", "entreprise")).toBe(false);
    expect(associationExoneree(paient, "salle", "particulier")).toBe(false);
    expect(associationExoneree(paient, "salle", null)).toBe(false);
    expect(associationExoneree({}, "salle", "association")).toBe(false);
  });
});

describe("caution des associations extérieures", () => {
  it("se règle à part de celle des associations de la commune", () => {
    const reglages = {
      commune: { salle: false, sport: true },
      exterieure: { salle: true, sport: true },
    };
    const dispensee = (code: string) =>
      dispenseDeCaution(reglageDesAssociations(reglages, code), "salle", "association");
    expect(dispensee("association_commune")).toBe(true);
    expect(dispensee("association_exterieure")).toBe(false);
  });
});

describe("dispenseDeCaution", () => {
  const versent = { salle: true, sport: false };
  it("un service de la collectivité ne verse jamais de caution", () => {
    expect(dispenseDeCaution(versent, "salle", "service_interne")).toBe(true);
    expect(dispenseDeCaution(versent, "sport", "service_interne")).toBe(true);
  });
  it("les autres suivent le réglage des associations", () => {
    expect(dispenseDeCaution(versent, "sport", "association")).toBe(true);
    expect(dispenseDeCaution(versent, "salle", "association")).toBe(false);
    expect(dispenseDeCaution(versent, "sport", "particulier")).toBe(false);
  });
});

describe("cautionDemandee", () => {
  it("un demandeur dispensé n'en verse jamais", async () => {
    const { cautionDemandee } = await import("@/lib/acompte");
    expect(cautionDemandee(true, false, true)).toBe(false);
    expect(cautionDemandee(true, true, true)).toBe(false);
  });
  it("un créneau de campagne n'en porte que si la collectivité l'a réglé ainsi", async () => {
    const { cautionDemandee } = await import("@/lib/acompte");
    expect(cautionDemandee(false, true, false)).toBe(false);
    expect(cautionDemandee(false, true, true)).toBe(true);
    expect(cautionDemandee(false, false, false)).toBe(true);
  });
});
