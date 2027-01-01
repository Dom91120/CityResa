import { describe, expect, it } from "vitest";
import { lireDefinition } from "@/lib/circuits";
import { TRANSITIONS } from "@/lib/constantes";
import {
  controlerParcours,
  estParcoursOrigine,
  faitSigner,
  lireParcours,
  PARCOURS_ORIGINE,
  type Parcours,
  parcoursEffectif,
  passagePermis,
  passagesDe,
  passagesOuverts,
  refusDeBascule,
  refusDePassage,
  statutDepart,
  statutEffectif,
  statutsDe,
} from "@/lib/parcours-circuit";

/** Un parcours sans complément ni signature : la demande s'accepte, se confirme, se clôt. */
const COURT: Parcours = {
  depart: "a_traiter",
  passages: {
    a_traiter: ["acceptee", "refusee", "annulee"],
    acceptee: ["confirmee", "annulee"],
    confirmee: ["terminee", "annulee"],
    terminee: ["archivee"],
    refusee: ["archivee", "a_traiter"],
    annulee: ["archivee"],
    archivee: [],
  },
};

describe("parcours d'origine", () => {
  it("reprend tous les passages que l'application sait exécuter", () => {
    for (const [de, vers] of Object.entries(TRANSITIONS))
      expect(passagesDe(PARCOURS_ORIGINE, de)).toEqual(vers);
    expect(statutsDe(PARCOURS_ORIGINE)).toHaveLength(9);
    expect(estParcoursOrigine(PARCOURS_ORIGINE)).toBe(true);
  });
  it("est cohérent", () => {
    expect(controlerParcours(PARCOURS_ORIGINE)).toEqual([]);
  });
  it("ne partage pas ses listes avec la table des transitions", () => {
    expect(PARCOURS_ORIGINE.passages.a_traiter).not.toBe(TRANSITIONS.a_traiter);
  });
});

describe("passages d'un parcours", () => {
  it("ne permet que ceux qu'il décrit", () => {
    expect(passagePermis(COURT, "a_traiter", "acceptee")).toBe(true);
    expect(passagePermis(COURT, "a_traiter", "confirmee")).toBe(false);
    expect(passagePermis(COURT, "a_traiter", "en_traitement")).toBe(false);
    expect(passagesDe(COURT, "signee")).toEqual([]);
    expect(passagesDe(COURT, "inconnu")).toEqual([]);
  });
  it("liste les statuts traversés dans l'ordre commun", () => {
    expect(statutsDe(COURT)).toEqual([
      "a_traiter",
      "acceptee",
      "confirmee",
      "terminee",
      "refusee",
      "annulee",
      "archivee",
    ]);
  });
});

describe("lireParcours", () => {
  it("rend null sans parcours, ou pour le cycle d'origine", () => {
    expect(lireParcours(null)).toBeNull();
    expect(lireParcours({})).toBeNull();
    expect(lireParcours("x")).toBeNull();
    expect(lireParcours(JSON.parse(JSON.stringify(PARCOURS_ORIGINE)))).toBeNull();
  });
  it("relit un parcours propre à l'identique", () => {
    expect(lireParcours(JSON.parse(JSON.stringify(COURT)))).toEqual(COURT);
  });
  it("écarte les statuts inconnus et les passages que l'application n'exécute pas", () => {
    const lu = lireParcours({
      depart: "terminee",
      passages: {
        ...COURT.passages,
        a_traiter: ["acceptee", "terminee", "nimporte"],
        bidon: ["x"],
      },
    });
    expect(lu?.depart).toBeUndefined();
    expect(lu?.passages.a_traiter).toEqual(["acceptee"]);
    expect(Object.keys(lu?.passages ?? {})).not.toContain("bidon");
  });
  it("garde l'ordre d'origine des passages", () => {
    const lu = lireParcours({
      ...COURT,
      passages: { ...COURT.passages, a_traiter: ["annulee", "acceptee"] },
    });
    expect(lu?.passages.a_traiter).toEqual(["acceptee", "annulee"]);
  });
});

describe("parcoursEffectif", () => {
  it("retombe sur le cycle d'origine", () => {
    expect(parcoursEffectif(null)).toBe(PARCOURS_ORIGINE);
    expect(parcoursEffectif(undefined)).toBe(PARCOURS_ORIGINE);
    expect(parcoursEffectif(COURT)).toBe(COURT);
  });
});

describe("controlerParcours", () => {
  it("accepte un parcours sans complément ni signature", () => {
    expect(controlerParcours(COURT)).toEqual([]);
  });
  it("refuse l'omission d'un statut indispensable", () => {
    const p: Parcours = {
      depart: "a_traiter",
      passages: { ...COURT.passages, a_traiter: ["acceptee", "annulee"], refusee: undefined },
    };
    delete p.passages.refusee;
    expect(controlerParcours(p)).toContain(
      "Le statut « Refusée » doit figurer dans tout parcours.",
    );
  });
  it("refuse un statut que rien n'atteint", () => {
    const p: Parcours = {
      depart: "a_traiter",
      passages: { ...COURT.passages, signee: ["confirmee"] },
    };
    expect(controlerParcours(p)).toContain(
      "Aucun passage ne mène au statut « Signée » depuis « À traiter ».",
    );
  });
  it("refuse une impasse", () => {
    const p: Parcours = { depart: "a_traiter", passages: { ...COURT.passages, terminee: [] } };
    const e = controlerParcours(p);
    expect(e).toContain("Un dossier au statut « Terminée » ne pourrait jamais être archivé.");
  });
  it("refuse un passage inconnu de l'application et un départ impossible", () => {
    const p: Parcours = {
      depart: "terminee",
      passages: { ...COURT.passages, a_traiter: ["acceptee", "refusee", "annulee", "terminee"] },
    };
    const e = controlerParcours(p);
    expect(e).toContain("Un dossier ne peut pas naître au statut « Terminée ».");
    expect(e).toContain(
      "Le passage de « À traiter » à « Terminée » n'existe pas dans l'application.",
    );
  });
});

describe("définition d'un circuit", () => {
  it("ne porte pas de parcours quand le circuit suit le cycle d'origine", () => {
    expect(lireDefinition({ etapes: [] })).not.toHaveProperty("parcours");
    expect(lireDefinition({ etapes: [], parcours: PARCOURS_ORIGINE })).not.toHaveProperty(
      "parcours",
    );
  });
  it("garde le parcours propre à un circuit", () => {
    expect(lireDefinition({ etapes: [], parcours: COURT }).parcours).toEqual(COURT);
  });
});

describe("passagesOuverts", () => {
  it("rend, pour le parcours d'origine, les transitions de toujours", () => {
    for (const s of Object.keys(TRANSITIONS) as (keyof typeof TRANSITIONS)[])
      expect(passagesOuverts(PARCOURS_ORIGINE, s, true)).toEqual(TRANSITIONS[s]);
  });
  it("retire « Signée » quand la signature n'est pas suivie", () => {
    expect(passagesOuverts(PARCOURS_ORIGINE, "acceptee", true)).toContain("signee");
    expect(passagesOuverts(PARCOURS_ORIGINE, "acceptee", false)).not.toContain("signee");
    expect(passagesOuverts(PARCOURS_ORIGINE, "acceptee", false)).toContain("confirmee");
  });
  it("suit le parcours du circuit quand il est plus étroit", () => {
    const sansSignature: Parcours = {
      depart: "a_traiter",
      passages: { ...PARCOURS_ORIGINE.passages, acceptee: ["confirmee", "annulee"] },
    };
    expect(passagesOuverts(sansSignature, "acceptee", true)).toEqual(["confirmee", "annulee"]);
  });
  it("ne rend rien pour un statut inconnu", () => {
    expect(passagesOuverts(PARCOURS_ORIGINE, "inconnu", true)).toEqual([]);
  });
});

describe("statutDepart", () => {
  const impose = (depart: "a_traiter" | "confirmee"): Parcours => ({ ...PARCOURS_ORIGINE, depart });
  it("suit la règle de l'espace quand le parcours n'impose rien", () => {
    expect(statutDepart(PARCOURS_ORIGINE, undefined, true)).toBe("a_traiter");
    expect(statutDepart(PARCOURS_ORIGINE, undefined, false)).toBe("confirmee");
  });
  it("prend le départ que le parcours impose, quel que soit l'espace", () => {
    expect(statutDepart(impose("a_traiter"), undefined, false)).toBe("a_traiter");
    expect(statutDepart(impose("confirmee"), undefined, true)).toBe("confirmee");
  });
  it("laisse le choix de la personne qui saisit l'emporter", () => {
    expect(statutDepart(impose("confirmee"), "a_traiter", false)).toBe("a_traiter");
    expect(statutDepart(impose("a_traiter"), "acceptee", true)).toBe("acceptee");
  });
});

describe("départ imposé", () => {
  it("fait d'un cycle d'origine au départ imposé un parcours propre", () => {
    const lu = lireParcours({
      ...JSON.parse(JSON.stringify(PARCOURS_ORIGINE)),
      depart: "confirmee",
    });
    expect(lu?.depart).toBe("confirmee");
  });
  it("admet qu'un dossier né « Confirmée » ne traverse pas l'instruction", () => {
    expect(controlerParcours({ ...PARCOURS_ORIGINE, depart: "confirmee" })).toEqual([]);
    expect(controlerParcours({ ...PARCOURS_ORIGINE, depart: "a_traiter" })).toEqual([]);
  });
  it("refuse toujours une impasse sur le chemin d'un dossier né « Confirmée »", () => {
    const p: Parcours = {
      depart: "confirmee",
      passages: { ...PARCOURS_ORIGINE.passages, terminee: [] },
    };
    expect(controlerParcours(p)).toContain(
      "Un dossier au statut « Terminée » ne pourrait jamais être archivé.",
    );
  });
});

describe("statutEffectif", () => {
  it("garde le cycle d'origine quand la signature est suivie", () => {
    expect(faitSigner(PARCOURS_ORIGINE)).toBe(true);
    expect(statutEffectif(PARCOURS_ORIGINE, "acceptee", true)).toBe("acceptee");
    expect(statutEffectif(PARCOURS_ORIGINE, "signee", true)).toBe("signee");
  });
  it("confirme d'emblée une acceptation quand le module de signature est éteint", () => {
    expect(statutEffectif(PARCOURS_ORIGINE, "acceptee", false)).toBe("confirmee");
  });
  it("confirme d'emblée une acceptation sur un parcours sans « Signée »", () => {
    expect(faitSigner(COURT)).toBe(false);
    expect(statutEffectif(COURT, "acceptee", true)).toBe("confirmee");
  });
  it("ne pose jamais « Signée » sur un parcours qui ne le traverse pas", () => {
    expect(statutEffectif(COURT, "signee", true)).toBe("confirmee");
  });
  it("laisse les autres statuts tels quels", () => {
    for (const s of ["a_traiter", "refusee", "annulee", "terminee", "confirmee"] as const)
      expect(statutEffectif(COURT, s, true)).toBe(s);
  });
});

describe("refusDePassage", () => {
  it("explique qu'un circuit ne prévoit pas de demande de complément", () => {
    expect(refusDePassage(COURT, "a_traiter", "en_traitement")).toContain(
      "ne prévoit pas de demande de complément",
    );
  });
  it("nomme le statut que le parcours ne traverse pas", () => {
    expect(refusDePassage(COURT, "acceptee", "signee")).toBe(
      "Le circuit de ce dossier ne prévoit pas le statut « Signée ».",
    );
  });
  it("garde le message habituel pour un passage simplement interdit", () => {
    expect(refusDePassage(PARCOURS_ORIGINE, "confirmee", "a_traiter")).toBe(
      "Passage de « Confirmée » à « À traiter » impossible.",
    );
  });
});

describe("attente de l'acompte sans signature (lot 3c bis)", () => {
  it("fait attendre le paiement dès l'acceptation sur un parcours sans « Signée »", () => {
    expect(statutEffectif(COURT, "acceptee", true, true)).toBe("signee");
    expect(statutEffectif(COURT, "acceptee", false, true)).toBe("signee");
    expect(statutEffectif(COURT, "signee", true, true)).toBe("signee");
  });
  it("confirme toujours d'emblée quand aucun acompte n'est attendu", () => {
    expect(statutEffectif(COURT, "acceptee", true, false)).toBe("confirmee");
  });
  it("ne change rien au cycle d'origine, avec ou sans module de signature", () => {
    expect(statutEffectif(PARCOURS_ORIGINE, "acceptee", true, true)).toBe("acceptee");
    expect(statutEffectif(PARCOURS_ORIGINE, "acceptee", false, true)).toBe("confirmee");
  });
  it("laisse confirmer ou annuler un dossier qui attend son paiement", () => {
    expect(passagesOuverts(COURT, "signee", true)).toEqual(["confirmee", "annulee"]);
    expect(passagesOuverts(COURT, "signee", false)).toEqual(["confirmee", "annulee"]);
  });
  it("n'ouvre pas pour autant le passage vers « Signée »", () => {
    expect(passagesOuverts(COURT, "acceptee", true)).not.toContain("signee");
  });
});

describe("refusDeBascule (lot 3d)", () => {
  it("laisse entrer un dossier dont le statut figure au parcours", () => {
    for (const s of ["a_traiter", "acceptee", "confirmee", "terminee", "archivee"])
      expect(refusDeBascule(COURT, s)).toBeNull();
    expect(refusDeBascule(PARCOURS_ORIGINE, "en_traitement")).toBeNull();
  });
  it("refuse un dossier en attente de complément sur un parcours qui n'en prévoit pas", () => {
    expect(refusDeBascule(COURT, "en_traitement")).toContain("« Complément demandé »");
    expect(refusDeBascule(COURT, "en_traitement")).toContain("remettez le dossier « À traiter »");
  });
  it("laisse entrer un dossier qui attend son paiement, même sans signature au parcours", () => {
    expect(refusDeBascule(COURT, "signee")).toBeNull();
  });
});
