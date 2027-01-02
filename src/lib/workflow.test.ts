import { describe, expect, it } from "vitest";
import { ecrireDefinition, lireDefinition, lireImportCircuit } from "@/lib/circuits";
import { etapesFrise, FAMILLES_PLANNING, statutSocle, TRANSITIONS } from "@/lib/constantes";
import * as ancien from "@/lib/parcours-circuit";
import {
  controlerParcours,
  estParcoursOrigine,
  PARCOURS_ORIGINE,
  type Parcours,
  parcoursDeReglages,
  type ReglagesParcours,
} from "@/lib/parcours-circuit";
import * as wf from "@/lib/workflow";
import {
  controlerWorkflow,
  FAMILLES,
  lireWorkflow,
  memeWorkflow,
  parcoursDeWorkflow,
  STATUTS_SOCLE,
  type Workflow,
  workflowDeParcours,
} from "@/lib/workflow";

const ORIGINE = workflowDeParcours(PARCOURS_ORIGINE);
const REGLAGES: ReglagesParcours[] = [true, false].flatMap((signature) =>
  (["espace", "a_traiter", "confirmee"] as const).map((depart) => ({ signature, depart })),
);
const copie = <T>(v: T): T => JSON.parse(JSON.stringify(v));

/** Un workflow libre : une commission de sécurité entre l'instruction et l'accord. */
function avecCommission(): Workflow {
  const w = copie(ORIGINE);
  w.statuts.push(
    {
      cle: "securite",
      label: "En commission de sécurité",
      teinte: "azur",
      aide: "La commission de sécurité examine la demande.",
      famille: "a_traiter",
    },
    {
      cle: "attente_tech",
      label: "Avis technique attendu",
      teinte: "sky",
      aide: "Le service technique doit répondre.",
      famille: "a_traiter",
      attente: { de: "securite", qui: "service" },
    },
  );
  w.passages.push(
    { de: "a_traiter", vers: "securite" },
    { de: "securite", vers: "acceptee" },
    { de: "securite", vers: "refusee" },
    { de: "securite", vers: "attente_tech" },
    { de: "attente_tech", vers: "securite" },
  );
  return w;
}

describe("statuts du socle", () => {
  it("décrit les neuf statuts de l'application, chacun dans sa famille", () => {
    expect(STATUTS_SOCLE.map((s) => s.cle)).toEqual(Object.keys(TRANSITIONS));
    for (const s of STATUTS_SOCLE)
      expect(s.famille).toBe(s.cle === "en_traitement" ? "a_traiter" : s.cle);
    expect(Object.keys(FAMILLES)).toHaveLength(8);
  });
  it("fait de « Complément demandé » une attente de l'usager, derrière « À traiter »", () => {
    const c = STATUTS_SOCLE.find((s) => s.cle === "en_traitement");
    expect(c?.attente).toEqual({ de: "a_traiter", qui: "usager" });
    expect(STATUTS_SOCLE.filter((s) => s.attente)).toHaveLength(1);
  });
});

describe("conversion d'un parcours en workflow", () => {
  it("reprend tous les statuts et tous les passages du cycle d'origine", () => {
    expect(ORIGINE.statuts.map((s) => s.cle)).toEqual(Object.keys(TRANSITIONS));
    expect(ORIGINE.passages).toHaveLength(Object.values(TRANSITIONS).flat().length);
    expect(ORIGINE.naissance).toEqual({ validation: "a_traiter", sinon: "confirmee" });
    expect(controlerWorkflow(ORIGINE)).toEqual([]);
  });
  it("se reconvertit à l'identique, pour chaque réglage de parcours", () => {
    for (const r of REGLAGES) {
      const p = parcoursDeReglages(r);
      const w = workflowDeParcours(p);
      expect(parcoursDeWorkflow(w)).toEqual(p);
      expect(controlerWorkflow(w)).toEqual(controlerParcours(p));
    }
  });
  it("retire le statut « Signée » d'un circuit qui ne fait pas signer", () => {
    const w = workflowDeParcours(parcoursDeReglages({ signature: false, depart: "espace" }));
    expect(w.statuts.map((s) => s.cle)).not.toContain("a_regler");
    expect(w.passages.some((p) => p.vers === "a_regler" || p.de === "a_regler")).toBe(false);
  });
  it("dit la naissance imposée par deux fois le même statut", () => {
    const w = workflowDeParcours(parcoursDeReglages({ signature: true, depart: "confirmee" }));
    expect(w.naissance).toEqual({ validation: "confirmee", sinon: "confirmee" });
  });
});

describe("lireWorkflow", () => {
  it("relit un workflow enregistré à l'identique", () => {
    expect(lireWorkflow(copie(ORIGINE))).toEqual(ORIGINE);
    expect(lireWorkflow(copie(avecCommission()))).toEqual(avecCommission());
  });
  it("rend null sans statuts ni naissance lisibles", () => {
    expect(lireWorkflow(null)).toBeNull();
    expect(lireWorkflow({})).toBeNull();
    expect(lireWorkflow({ statuts: [] })).toBeNull();
    expect(
      lireWorkflow({ ...copie(ORIGINE), naissance: { validation: "x", sinon: "y" } }),
    ).toBeNull();
  });
  it("écarte les statuts illisibles, les doublons et les passages qui ne mènent nulle part", () => {
    const lu = lireWorkflow({
      ...copie(ORIGINE),
      statuts: [
        ...copie(ORIGINE.statuts),
        { cle: "Mauvaise Clé", label: "X", famille: "a_traiter" },
        { cle: "sans_famille", label: "X", famille: "inconnue" },
        { cle: "sans_nom", label: " ", famille: "a_traiter" },
        { cle: "a_traiter", label: "Doublon", famille: "a_traiter" },
        { cle: "libre", label: "Libre", famille: "confirmee", teinte: "fuchsia" },
      ],
      passages: [
        ...copie(ORIGINE.passages),
        { de: "a_traiter", vers: "acceptee" },
        { de: "a_traiter", vers: "nulle_part" },
        { de: "libre", vers: "libre" },
      ],
    });
    expect(lu?.statuts.map((s) => s.cle)).toEqual([...Object.keys(TRANSITIONS), "libre"]);
    expect(lu?.statuts.at(-1)?.teinte).toBe("slate");
    expect(lu?.passages).toEqual(ORIGINE.passages);
  });
});

describe("controlerWorkflow", () => {
  it("accepte un workflow libre cohérent", () => {
    expect(controlerWorkflow(avecCommission())).toEqual([]);
  });
  it("exige un statut qui clôt le dossier", () => {
    const w = copie(ORIGINE);
    w.statuts = w.statuts.filter((s) => s.cle !== "archivee");
    w.passages = w.passages.filter((p) => p.vers !== "archivee");
    expect(controlerWorkflow(w)[0]).toMatch(/Aucun statut ne clôt le dossier/);
  });
  it("refuse une naissance hors de l'instruction et de la confirmation", () => {
    const w = copie(ORIGINE);
    w.naissance = { validation: "acceptee", sinon: "en_traitement" };
    const e = controlerWorkflow(w);
    expect(e).toHaveLength(2);
    expect(e[0]).toMatch(/ne peut pas naître au statut « Acceptée »/);
  });
  it("refuse un statut que rien n'atteint, et une impasse", () => {
    const isole = avecCommission();
    isole.passages = isole.passages.filter((p) => p.vers !== "securite" || p.de !== "a_traiter");
    expect(controlerWorkflow(isole).join(" ")).toMatch(
      /Aucun passage ne mène au statut « En commission de sécurité »/,
    );
    const impasse = avecCommission();
    impasse.passages = impasse.passages.filter(
      (p) => p.de !== "securite" || p.vers === "attente_tech",
    );
    expect(controlerWorkflow(impasse).join(" ")).toMatch(/ne pourrait jamais être archivé/);
  });
  it("tient une attente à son statut principal : même famille, aller et retour", () => {
    const orpheline = avecCommission();
    orpheline.statuts = orpheline.statuts.map((s) =>
      s.cle === "attente_tech" ? { ...s, attente: { de: "en_traitement", qui: "service" } } : s,
    );
    expect(controlerWorkflow(orpheline)[0]).toMatch(/ne se rattache à aucun statut principal/);
    const autreFamille = avecCommission();
    autreFamille.statuts = autreFamille.statuts.map((s) =>
      s.cle === "attente_tech" ? { ...s, famille: "acceptee" } : s,
    );
    expect(controlerWorkflow(autreFamille)[0]).toMatch(/n'est pas de la famille/);
    const sansRetour = avecCommission();
    sansRetour.passages = sansRetour.passages.filter((p) => p.de !== "attente_tech");
    expect(controlerWorkflow(sansRetour)[0]).toMatch(/doit se prendre depuis .* et y ramener/);
  });
  it("ne laisse partir aucun passage d'un statut archivé", () => {
    const w = copie(ORIGINE);
    w.passages.push({ de: "archivee", vers: "a_traiter" });
    expect(controlerWorkflow(w)[0]).toMatch(/clôt le dossier/);
  });
});

describe("parcoursDeWorkflow", () => {
  it("ne sait pas encore exécuter un statut hors du socle", () => {
    expect(parcoursDeWorkflow(avecCommission())).toBeNull();
  });
  it("ni un statut du socle rangé dans une autre famille, ni une naissance inédite", () => {
    const famille = copie(ORIGINE);
    famille.statuts = famille.statuts.map((s) =>
      s.cle === "acceptee" ? { ...s, famille: "confirmee" } : s,
    );
    expect(parcoursDeWorkflow(famille)).toBeNull();
    const naissance = copie(ORIGINE);
    naissance.naissance = { validation: "confirmee", sinon: "a_traiter" };
    expect(parcoursDeWorkflow(naissance)).toBeNull();
  });
  it("garde les noms et les couleurs qu'un circuit donnerait à ses statuts", () => {
    const renomme = copie(ORIGINE);
    renomme.statuts = renomme.statuts.map((s) =>
      s.cle === "a_traiter" ? { ...s, label: "Reçue", teinte: "sky" } : s,
    );
    expect(parcoursDeWorkflow(renomme)).toEqual(PARCOURS_ORIGINE);
    expect(memeWorkflow(renomme, ORIGINE)).toBe(false);
  });
});

describe("memeWorkflow", () => {
  it("ignore l'ordre des statuts et des passages", () => {
    const w = copie(ORIGINE);
    w.statuts.reverse();
    w.passages.reverse();
    expect(memeWorkflow(w, ORIGINE)).toBe(true);
  });
});

describe("définition d'un circuit enregistrée en workflow", () => {
  const def = (parcours?: Parcours) => ({
    condition: null,
    serviceId: null,
    etapes: [],
    ...(parcours ? { parcours } : {}),
  });
  it("écrit toujours le workflow d'un circuit de réservation, sans clé « parcours »", () => {
    const ecrite = ecrireDefinition(def(), "reservation");
    expect(ecrite).not.toHaveProperty("parcours");
    expect(ecrite.workflow).toEqual(ORIGINE);
    expect(ecrireDefinition(def(), "subvention")).not.toHaveProperty("workflow");
    expect(ecrireDefinition(def(), "campagne")).not.toHaveProperty("workflow");
  });
  it("se relit au même parcours, pour chaque réglage", () => {
    for (const r of REGLAGES) {
      const p = parcoursDeReglages(r);
      const relue = lireDefinition(copie(ecrireDefinition(def(p), "reservation")));
      if (estParcoursOrigine(p)) expect(relue).not.toHaveProperty("parcours");
      else expect(relue.parcours).toEqual(p);
    }
  });
  it("lit encore une définition d'avant le workflow (clé « parcours »)", () => {
    const p = parcoursDeReglages({ signature: false, depart: "a_traiter" });
    expect(lireDefinition({ etapes: [], parcours: copie(p) }).parcours).toEqual(p);
  });
  it("préfère le workflow à une ancienne clé « parcours » restée à côté", () => {
    const p = parcoursDeReglages({ signature: false, depart: "espace" });
    const brut = { ...copie(ecrireDefinition(def(p), "reservation")), parcours: PARCOURS_ORIGINE };
    expect(lireDefinition(brut).parcours).toEqual(p);
  });
  it("refuse d'importer un workflow aux statuts libres, que le moteur n'exécute pas encore", () => {
    const fichier = {
      format: "cityresa-circuit",
      version: 1,
      objet: "reservation",
      name: "Libre",
      description: null,
      definition: { condition: null, serviceId: null, etapes: [], workflow: avecCommission() },
      references: { services: {}, delegations: {} },
    };
    const ref = { services: new Map(), delegations: new Map(), roles: new Set<string>() };
    const lu = lireImportCircuit(fichier, "reservation", ref as never);
    expect("erreurs" in lu && lu.erreurs[0]).toMatch(/ne sait pas encore exécuter/);
  });
});

describe("le workflow lu par le moteur (lot 2)", () => {
  const STATUTS = Object.keys(TRANSITIONS);
  it("décide comme le parcours : passages ouverts, statut effectif, signature", () => {
    for (const r of REGLAGES) {
      const p = parcoursDeReglages(r);
      const w = workflowDeParcours(p);
      expect(wf.faitSigner(w)).toBe(ancien.faitSigner(p));
      for (const statut of STATUTS)
        for (const signature of [true, false]) {
          expect(wf.passagesOuverts(w, statut, signature)).toEqual(
            ancien.passagesOuverts(p, statut, signature),
          );
          for (const acompte of [true, false])
            expect(wf.statutEffectif(w, statut, signature, acompte)).toBe(
              ancien.statutEffectif(p, statut as never, signature, acompte),
            );
        }
    }
  });
  it("range chaque statut dans sa famille, même un statut du socle que le circuit ne décrit pas", () => {
    const sansSignature = workflowDeParcours(
      parcoursDeReglages({ signature: false, depart: "espace" }),
    );
    expect(wf.familleDe(sansSignature, "a_regler")).toBe("a_regler");
    expect(wf.familleDe(sansSignature, "en_traitement")).toBe("a_traiter");
    expect(wf.principalDe(sansSignature, "en_traitement")).toBe("a_traiter");
    expect(wf.familleDe(sansSignature, "inconnu")).toBeNull();
    expect(wf.passagesOuverts(sansSignature, "a_regler", false)).toEqual(["confirmee", "annulee"]);
  });
  it("lit un statut libre dans sa famille, et y dirige les passages d'office", () => {
    const w = avecCommission();
    expect(wf.familleDe(w, "securite")).toBe("a_traiter");
    expect(wf.principalDe(w, "attente_tech")).toBe("securite");
    expect(wf.passagesDe(w, "securite")).toEqual(["acceptee", "refusee", "attente_tech"]);
    expect(wf.statutEffectif(w, "acceptee", false)).toBe("confirmee");
    expect(wf.statutEffectif(w, "securite", false)).toBe("securite");
    // Deux statuts de la famille « Confirmée » : on prend celui où mène un passage.
    const deux = copie(w);
    deux.statuts.push({
      cle: "cles_remises",
      label: "Clés remises",
      teinte: "emerald",
      aide: "",
      famille: "confirmee",
    });
    deux.passages.push(
      { de: "confirmee", vers: "cles_remises" },
      { de: "cles_remises", vers: "terminee" },
    );
    expect(wf.statutDeFamille(deux, "confirmee")).toBe("confirmee");
    expect(wf.statutDeFamille(deux, "confirmee", "confirmee")).toBe("cles_remises");
  });
  it("dit pourquoi un passage est refusé, avec les noms du circuit", () => {
    const w = avecCommission();
    expect(wf.refusDePassage(w, "securite", "confirmee")).toBe(
      "Passage de « En commission de sécurité » à « Confirmée » impossible.",
    );
    const court = workflowDeParcours(parcoursDeReglages({ signature: false, depart: "espace" }));
    expect(wf.refusDePassage(court, "acceptee", "a_regler")).toBe(
      "Le circuit de ce dossier ne prévoit pas le statut « Signée ».",
    );
  });
  it("tient le cycle d'origine pour le workflow d'un dossier sans circuit", () => {
    expect(wf.WORKFLOW_ORIGINE).toEqual(ORIGINE);
  });
});

describe("frise construite à partir du circuit", () => {
  it("suit le chemin principal du cycle d'origine, et celui d'un circuit sans signature", () => {
    expect(wf.cheminPrincipal(ORIGINE)).toEqual([
      "a_traiter",
      "acceptee",
      "a_regler",
      "confirmee",
      "terminee",
      "archivee",
    ]);
    const court = workflowDeParcours(parcoursDeReglages({ signature: false, depart: "espace" }));
    expect(wf.cheminPrincipal(court)).toEqual([
      "a_traiter",
      "acceptee",
      "confirmee",
      "terminee",
      "archivee",
    ]);
  });
  it("rend la frise d'aujourd'hui pour tout circuit aux statuts du socle", () => {
    for (const r of REGLAGES) {
      const w = workflowDeParcours(parcoursDeReglages(r));
      for (const acompte of [true, false])
        for (const statut of Object.keys(TRANSITIONS)) {
          const socle = etapesFrise(acompte, !r.signature);
          expect(wf.jalonsDe(w, socle, statut)).toEqual(socle);
        }
    }
  });
  it("ajoute à sa place le jalon d'un statut que le circuit a créé", () => {
    const w = avecCommission();
    expect(wf.cheminPrincipal(w).slice(0, 3)).toEqual(["a_traiter", "securite", "acceptee"]);
    const jalons = wf.jalonsDe(w, etapesFrise(false));
    expect(jalons.map((j) => j.label)).toEqual([
      "Demande",
      "En commission de sécurité",
      "Signature",
      "Confirmée",
      "Terminée",
    ]);
    // L'attente se lit au jalon de son statut principal.
    expect(jalons[1].statuts).toEqual(["securite", "attente_tech"]);
    expect(jalons[0].statuts).toEqual(["a_traiter", "en_traitement"]);
  });
  it("ne montre une branche qu'au dossier qui s'y trouve", () => {
    const w = avecCommission();
    w.statuts.push({
      cle: "cles",
      label: "Clés remises",
      teinte: "emerald",
      aide: "",
      famille: "confirmee",
    });
    w.passages.push({ de: "confirmee", vers: "cles" }, { de: "cles", vers: "terminee" });
    // « Clés remises » est sur le chemin (même famille que « Confirmée », pris ensuite).
    expect(wf.jalonsDe(w, etapesFrise(false)).map((j) => j.label)).toContain("Clés remises");
    const branche = avecCommission();
    branche.statuts.push({
      cle: "expertise",
      label: "Expertise",
      teinte: "sky",
      aide: "",
      famille: "a_traiter",
    });
    branche.passages.push(
      { de: "securite", vers: "expertise" },
      { de: "expertise", vers: "refusee" },
    );
    const sans = wf.jalonsDe(branche, etapesFrise(false), "securite").map((j) => j.label);
    expect(sans).not.toContain("Expertise");
    const avec = wf.jalonsDe(branche, etapesFrise(false), "expertise").map((j) => j.label);
    expect(avec).toEqual([
      "Demande",
      "En commission de sécurité",
      "Expertise",
      "Signature",
      "Confirmée",
      "Terminée",
    ]);
  });
});

describe("boutons de la fiche", () => {
  it("ne donne de bouton à son nom qu'à un passage vers un statut créé par le circuit", () => {
    expect(wf.passagesCrees(ORIGINE, "a_traiter", true)).toEqual([]);
    const w = avecCommission();
    expect(wf.passagesCrees(w, "a_traiter", true).map((s) => s.label)).toEqual([
      "En commission de sécurité",
    ]);
    expect(wf.passagesCrees(w, "securite", true).map((s) => s.cle)).toEqual(["attente_tech"]);
    expect(wf.estDuSocle("a_regler")).toBe(true);
    expect(wf.estDuSocle("securite")).toBe(false);
  });
});

describe("statut du socle sous lequel l'application lit un dossier", () => {
  it("garde un statut du socle, et lit un statut créé par sa famille", () => {
    expect(statutSocle({ status: "en_traitement", famille: "a_traiter" })).toBe("en_traitement");
    expect(statutSocle({ status: "confirmee", famille: "confirmee" })).toBe("confirmee");
    expect(statutSocle({ status: "securite", famille: "a_traiter" })).toBe("a_traiter");
    expect(statutSocle({ status: "securite" })).toBe("securite");
    expect(FAMILLES_PLANNING).not.toContain("en_traitement");
  });
});
