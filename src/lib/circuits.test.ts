import { describe, expect, it } from "vitest";
import {
  aiguiller,
  type CircuitPublie,
  type Condition,
  CYCLES,
  casesDe,
  circuitsPossibles,
  cleEtape,
  comparer,
  conditionPossible,
  conditionVraie,
  controler,
  criteresDe,
  cycleDe,
  type Definition,
  decrireCondition,
  deplacerEtape,
  type Etape,
  echeanceDe,
  emplacementDe,
  etapesApplicables,
  etapesRetenant,
  etatEtape,
  exporterCircuit,
  type Faits,
  FORMAT_EXPORT,
  INSERTION,
  issueReunion,
  lireAEcheance,
  lireCondition,
  lireDefinition,
  lireImportCircuit,
  lireMoment,
  lireObjet,
  lireReunion,
  momentsDe,
  passeEnCommission,
  type Referentiel,
  repartirEtapes,
  restantARepondre,
  STATUTS_DU_MOMENT,
  signaturePrevue,
  type Test,
  voisinDe,
} from "@/lib/circuits";
import { PARCOURS_ORIGINE, parcoursDeReglages } from "@/lib/parcours-circuit";

const asso: Faits = {
  secteur: "salle",
  type_demandeur: "association",
  sportive: false,
  public: true,
  montant: 0,
  participants: 80,
};

const ref: Referentiel = {
  services: new Map([
    [1, { name: "Vie associative", personnes: 2, responsable: true }],
    [2, { name: "Communication", personnes: 0, responsable: false }],
  ]),
  delegations: new Map([
    [1, { label: "Vie associative", personnes: 1 }],
    [2, { label: "Sports", personnes: 0 }],
  ]),
  roles: new Map([["gestionnaire", { label: "Gestionnaire", personnes: 1 }]]),
};

const etape = (plus: Partial<Etape> = {}): Etape => ({
  cle: "visa-elu",
  libelle: "Visa de l'élu",
  libelleUsager: "",
  nature: "visa",
  moment: "avant_acceptation",
  intervenant: { type: "delegation", id: 1 },
  condition: null,
  delaiJours: 0,
  reunion: "un",
  aEcheance: "relance",
  ...plus,
});

const def = (plus: Partial<Definition> = {}): Definition => ({
  condition: null,
  serviceId: null,
  etapes: [],
  ...plus,
});

describe("conditions", () => {
  it("une condition vide est toujours vraie", () => {
    expect(conditionVraie(null, asso)).toBe(true);
    expect(conditionVraie({ mode: "tous", tests: [] }, asso)).toBe(true);
  });

  it("réunit les tests par « et » ou par « ou »", () => {
    const tests: Test[] = [
      { champ: "type_demandeur", op: "parmi", valeur: ["association"] },
      { champ: "secteur", op: "parmi", valeur: ["sport"] },
    ];
    expect(conditionVraie({ mode: "tous", tests: [...tests] }, asso)).toBe(false);
    expect(conditionVraie({ mode: "un", tests: [...tests] }, asso)).toBe(true);
  });

  it("compare booléens et nombres", () => {
    expect(
      conditionVraie({ mode: "tous", tests: [{ champ: "public", op: "est", valeur: true }] }, asso),
    ).toBe(true);
    expect(
      conditionVraie(
        { mode: "tous", tests: [{ champ: "sportive", op: "est", valeur: true }] },
        asso,
      ),
    ).toBe(false);
    expect(
      conditionVraie(
        { mode: "tous", tests: [{ champ: "participants", op: "min", valeur: 50 }] },
        asso,
      ),
    ).toBe(true);
    expect(
      conditionVraie(
        { mode: "tous", tests: [{ champ: "participants", op: "max", valeur: 50 }] },
        asso,
      ),
    ).toBe(false);
  });

  it("un fait inconnu ne vérifie aucun test", () => {
    expect(
      conditionVraie(
        { mode: "tous", tests: [{ champ: "profil", op: "parmi", valeur: ["3"] }] },
        {
          profil: null,
        },
      ),
    ).toBe(false);
  });

  it("écarte à la lecture les critères inconnus et les valeurs mal typées", () => {
    expect(
      lireCondition({
        mode: "un",
        tests: [
          { champ: "inconnu", op: "est", valeur: true },
          { champ: "public", op: "est", valeur: "oui" },
          { champ: "secteur", op: "parmi", valeur: ["salle", "salle", ""] },
          { champ: "montant", op: "min", valeur: "500" },
        ],
      }),
    ).toEqual({
      mode: "un",
      tests: [
        { champ: "secteur", op: "parmi", valeur: ["salle"] },
        { champ: "montant", op: "min", valeur: 500 },
      ],
    });
    expect(lireCondition({ tests: [] })).toBeNull();
    expect(lireCondition(null)).toBeNull();
  });

  it("se décrit en clair", () => {
    expect(
      decrireCondition(
        {
          mode: "tous",
          tests: [
            { champ: "type_demandeur", op: "parmi", valeur: ["particulier", "entreprise"] },
            { champ: "espace", op: "parmi", valeur: ["5"] },
            { champ: "montant", op: "min", valeur: 1000 },
            { champ: "sportive", op: "est", valeur: false },
          ],
        },
        { espace: { "5": "Salle Gabriel Péri" } },
      ),
    ).toBe(
      "Type de demandeur : Particulier ou Entreprise et Espace : Salle Gabriel Péri et Montant TTC ≥ 1000 € et Association sportive : non",
    );
    expect(decrireCondition(null)).toBe("Toujours");
  });
});

describe("définition", () => {
  it("écarte les contrôles illisibles et les doublons de clé", () => {
    const d = lireDefinition({
      serviceId: "3",
      etapes: [
        { ...etape(), delaiJours: "10" },
        { ...etape(), libelle: "Doublon" },
        { ...etape({ cle: "x" }), nature: "inconnue" },
        { ...etape({ cle: "y" }), intervenant: { type: "service" } },
        { ...etape({ cle: "Clé invalide" }) },
      ],
    });
    expect(d.serviceId).toBe(3);
    expect(d.etapes.map((e) => e.cle)).toEqual(["visa-elu"]);
    expect(d.etapes[0].delaiJours).toBe(10);
  });

  it("fabrique des clés de contrôle uniques", () => {
    expect(cleEtape("Visa de l'élu")).toBe("visa-de-l-elu");
    expect(cleEtape("Relecture", ["relecture", "relecture-2"])).toBe("relecture-3");
    expect(cleEtape("…")).toBe("etape");
  });

  it("ne retient que les contrôles dont la condition est vraie", () => {
    const d = def({
      etapes: [
        etape({
          cle: "visa",
          condition: {
            mode: "tous",
            tests: [{ champ: "derogation_delai", op: "est", valeur: true }],
          },
        }),
        etape({ cle: "relecture", nature: "relecture" }),
      ],
    });
    expect(etapesApplicables(d, asso).map((e) => e.cle)).toEqual(["relecture"]);
    expect(etapesApplicables(d, { ...asso, derogation_delai: true }).map((e) => e.cle)).toEqual([
      "visa",
      "relecture",
    ]);
  });
});

describe("types de dossier", () => {
  it("propose à chaque type de dossier ses critères", () => {
    const resa = criteresDe("reservation").map((c) => c.cle);
    const subv = criteresDe("subvention").map((c) => c.cle);
    expect(resa).toContain("secteur");
    expect(resa).not.toContain("montant_demande");
    expect(subv).toEqual([
      "sportive",
      "conventionnee",
      "type_subvention",
      "nature_demande",
      "secteur_instruction",
      "montant_demande",
    ]);
  });

  it("un moment inconnu retombe sur le premier", () => {
    const d = lireDefinition({
      etapes: [{ ...etape({ cle: "c", nature: "visa" }), moment: "inconnu" }],
    });
    expect(d.etapes.map((e) => [e.cle, e.moment])).toEqual([["c", "avant_acceptation"]]);
  });

  it("l'ancien moment « avis des élus » n'existe plus", () => {
    const d = lireDefinition({
      etapes: [{ ...etape({ cle: "a", nature: "avis" }), moment: "avis_elus" }],
    });
    expect(d.etapes.map((e) => e.moment)).toEqual(["avant_acceptation"]);
    expect(lireMoment("avis_elus", "subvention")).toBe("avant_vote");
  });

  it("un circuit de subvention dit s'il passe par la commission", () => {
    expect(passeEnCommission(lireDefinition({}))).toBe(true);
    expect(passeEnCommission(lireDefinition({ commission: true }))).toBe(true);
    const sans = lireDefinition({ commission: false });
    expect(sans.commission).toBe(false);
    expect(passeEnCommission(sans)).toBe(false);
    expect(passeEnCommission(null)).toBe(true);
    expect(cycleDe("subvention", null, false).depart.texte).toMatch(/pas de passage en commission/);
    expect(cycleDe("subvention").depart.titre).toMatch(/Avis de la commission/);
  });

  it("une réservation admet quatre moments, que la lecture conserve", () => {
    expect(INSERTION.reservation.moments).toEqual([
      "avant_acceptation",
      "avant_refus",
      "avant_annulation",
      "avant_requisition",
      "avant_retenue",
      "avant_facture",
    ]);
    expect(STATUTS_DU_MOMENT.avant_facture).toContain("acceptee");
    expect(STATUTS_DU_MOMENT.avant_facture).not.toContain("a_traiter");
    expect(STATUTS_DU_MOMENT.avant_retenue).toEqual(["confirmee", "terminee"]);
    const d = lireDefinition({
      etapes: [
        { ...etape({ cle: "a" }), moment: "avant_refus" },
        { ...etape({ cle: "b" }), moment: "avant_requisition" },
      ],
    });
    expect(d.etapes.map((e) => e.moment)).toEqual(["avant_refus", "avant_requisition"]);
    expect(etapesApplicables(d, asso, "avant_refus").map((e) => e.cle)).toEqual(["a"]);
    expect(lireMoment("avant_annulation")).toBe("avant_annulation");
    expect(lireMoment("n'importe quoi", "subvention")).toBe("avant_vote");
  });

  it("un visa de refus ne s'attend plus sur un dossier accepté", () => {
    expect(STATUTS_DU_MOMENT.avant_refus).not.toContain("acceptee");
    expect(STATUTS_DU_MOMENT.avant_requisition).toEqual(["acceptee", "a_regler", "confirmee"]);
    expect(STATUTS_DU_MOMENT.avant_annulation).toContain("a_traiter");
  });

  it("une subvention admet des contrôles avant le vote et avant le versement", () => {
    expect(INSERTION.subvention.moments).toEqual(["avant_vote", "avant_versement"]);
    expect(STATUTS_DU_MOMENT.avant_versement).toEqual(["votee"]);
    expect(lireMoment("avant_versement", "subvention")).toBe("avant_versement");
    expect(lireMoment("avant_versement")).toBe("avant_acceptation");
    const d = lireDefinition({
      etapes: [
        { ...etape({ cle: "b", nature: "relecture" }), moment: "avant_vote" },
        { ...etape({ cle: "c", nature: "visa" }), moment: "avant_versement" },
      ],
    });
    expect(d.etapes.map((e) => [e.cle, e.moment])).toEqual([
      ["b", "avant_vote"],
      ["c", "avant_versement"],
    ]);
    expect(STATUTS_DU_MOMENT.avant_vote).toEqual(["deposee", "instruction", "avis"]);
    expect(lireMoment("avant_vote", "subvention")).toBe("avant_vote");
    expect(lireMoment("avant_vote")).toBe("avant_acceptation");
  });

  it("une campagne n'admet que des contrôles avant de prévenir les demandeurs", () => {
    expect(lireObjet("campagne")).toBe("campagne");
    expect(lireObjet("autre")).toBe("reservation");
    expect(INSERTION.campagne.moments).toEqual(["avant_notification"]);
    expect(STATUTS_DU_MOMENT.avant_notification).toEqual(["instruction"]);
    expect(lireMoment("avant_acceptation", "campagne")).toBe("avant_notification");
    expect(criteresDe("campagne").map((c) => c.cle)).toEqual(["secteur"]);
    // L'aide du secteur ne parle de campagne que sur un circuit de campagne.
    expect(criteresDe("campagne")[0].aide).toMatch(/campagne/);
    expect(criteresDe("reservation").find((c) => c.cle === "secteur")?.aide).toBeUndefined();
    const d = lireDefinition({
      etapes: [{ ...etape({ cle: "v", nature: "visa" }), moment: "avant_notification" }],
    });
    expect(
      etapesApplicables(d, { secteur: "sport" }, "avant_notification").map((e) => e.cle),
    ).toEqual(["v"]);
    expect(etapesApplicables(d, { secteur: "sport" }, "avant_acceptation")).toEqual([]);
    expect(Object.keys(CYCLES)).toEqual(Object.keys(INSERTION));
  });

  it("aiguille une subvention sur ses propres critères", () => {
    const sportives: CircuitPublie = {
      id: 1,
      versionId: 1,
      name: "Sportives",
      position: 1,
      parDefaut: false,
      definition: def({
        condition: { mode: "tous", tests: [{ champ: "sportive", op: "est", valeur: true }] },
      }),
    };
    const autres: CircuitPublie = { ...sportives, id: 2, parDefaut: true, definition: def() };
    expect(aiguiller([autres, sportives], { sportive: true }).retenu?.id).toBe(1);
    expect(aiguiller([autres, sportives], { sportive: false }).retenu?.id).toBe(2);
  });
});

describe("règle de réunion", () => {
  const oui = (userId: string) => ({ userId, accord: true });
  const non = (userId: string) => ({ userId, accord: false });
  const trois = ["a", "b", "c"];

  it("se lit, et vaut « une réponse suffit » par défaut", () => {
    expect(lireReunion("tous")).toBe("tous");
    expect(lireReunion("majorite")).toBe("majorite");
    expect(lireReunion(undefined)).toBe("un");
    expect(lireDefinition({ etapes: [etape()] }).etapes[0].reunion).toBe("un");
    expect(lireDefinition({ etapes: [{ ...etape(), reunion: "tous" }] }).etapes[0].reunion).toBe(
      "tous",
    );
  });

  it("une réponse suffit : la première décide", () => {
    expect(issueReunion("un", trois, [])).toBeNull();
    expect(issueReunion("un", trois, [oui("b")])).toBe("validee");
    expect(issueReunion("un", trois, [non("b")])).toBe("refusee");
  });

  it("tous : chacun doit accorder, un refus suffit à refuser", () => {
    expect(issueReunion("tous", trois, [oui("a"), oui("b")])).toBeNull();
    expect(issueReunion("tous", trois, [oui("a"), oui("b"), oui("c")])).toBe("validee");
    expect(issueReunion("tous", trois, [oui("a"), non("b")])).toBe("refusee");
    // Une personne qui a quitté le service depuis ne remplace pas celle qui manque.
    expect(issueReunion("tous", trois, [oui("a"), oui("b"), oui("z")])).toBeNull();
  });

  it("majorité : plus de la moitié, refus dès qu'elle n'est plus atteignable", () => {
    expect(issueReunion("majorite", trois, [oui("a")])).toBeNull();
    expect(issueReunion("majorite", trois, [oui("a"), oui("b")])).toBe("validee");
    expect(issueReunion("majorite", trois, [non("a"), oui("b")])).toBeNull();
    expect(issueReunion("majorite", trois, [non("a"), non("b")])).toBe("refusee");
    // À deux, l'égalité n'est pas une majorité.
    expect(issueReunion("majorite", ["a", "b"], [oui("a")])).toBeNull();
    expect(issueReunion("majorite", ["a", "b"], [non("a")])).toBe("refusee");
    expect(issueReunion("majorite", ["a"], [oui("a")])).toBe("validee");
  });

  it("lit ce qui se passe à l'échéance, la relance par défaut", () => {
    expect(lireAEcheance("accord")).toBe("accord");
    expect(lireAEcheance(undefined)).toBe("relance");
    expect(lireDefinition({ etapes: [etape()] }).etapes[0].aEcheance).toBe("relance");
    expect(
      lireDefinition({ etapes: [{ ...etape(), aEcheance: "accord" }] }).etapes[0].aEcheance,
    ).toBe("accord");
  });

  it("date l'échéance d'un contrôle, sauf sans délai", () => {
    const d = new Date("2026-11-01T10:00:00Z");
    expect(echeanceDe(d, 15)?.toISOString()).toBe("2026-11-16T10:00:00.000Z");
    expect(echeanceDe(d, 0)).toBeNull();
  });

  it("sait qui n'a pas encore répondu", () => {
    const gens = trois.map((id) => ({ id }));
    expect(restantARepondre(gens, [oui("b")]).map((g) => g.id)).toEqual(["a", "c"]);
  });
});

describe("aiguillage", () => {
  const circuit = (
    id: number,
    position: number,
    condition: Definition["condition"],
    parDefaut = false,
  ): CircuitPublie => ({
    id,
    versionId: id * 10,
    name: `Circuit ${id}`,
    position,
    parDefaut,
    definition: def({ condition }),
  });
  const assos = circuit(1, 2, {
    mode: "tous",
    tests: [{ champ: "type_demandeur", op: "parmi", valeur: ["association"] }],
  });
  const sports = circuit(2, 1, {
    mode: "tous",
    tests: [{ champ: "secteur", op: "parmi", valeur: ["sport"] }],
  });
  const defaut = circuit(3, 0, null, true);

  it("retient le premier circuit dont la règle est vraie, dans l'ordre des positions", () => {
    const a = aiguiller([defaut, assos, sports], { ...asso, secteur: "sport" });
    expect(a.retenu?.id).toBe(2);
    expect(a.examen.map((e) => [e.circuit.id, e.retenu])).toEqual([
      [2, true],
      [1, false],
      [3, false],
    ]);
  });

  it("explique pourquoi une règle ne s'applique pas", () => {
    const a = aiguiller([defaut, assos, sports], asso);
    expect(a.retenu?.id).toBe(1);
    expect(a.examen[0].raison).toBe("Règle non vérifiée : Secteur de l'espace : Sports");
  });

  it("retombe sur le circuit par défaut, examiné en dernier", () => {
    const a = aiguiller([defaut, assos, sports], { ...asso, type_demandeur: "particulier" });
    expect(a.retenu?.id).toBe(3);
  });

  it("ne retient rien sans circuit par défaut", () => {
    expect(aiguiller([sports], asso).retenu).toBeNull();
  });

  it("ignore un circuit sans règle qui n'est pas le circuit par défaut", () => {
    const a = aiguiller([circuit(4, 0, null), defaut], asso);
    expect(a.retenu?.id).toBe(3);
    expect(a.examen[0].raison).toBe("Aucune règle d'aiguillage.");
  });
});

describe("contrôles avant publication", () => {
  it("un parcours incohérent empêche la publication, un parcours cohérent non", () => {
    const erreurs = controler(
      { name: "A", parDefaut: true },
      def({ parcours: { passages: { a_traiter: ["acceptee"] } } }),
      ref,
    );
    expect(erreurs.length).toBeGreaterThan(0);
    expect(erreurs.every((e) => e.startsWith("Parcours : "))).toBe(true);
    expect(
      controler({ name: "A", parDefaut: true }, def({ parcours: PARCOURS_ORIGINE }), ref),
    ).toEqual([]);
  });
  it("un circuit sans règle ne se publie que s'il est le circuit par défaut", () => {
    expect(controler({ name: "A", parDefaut: false }, def(), ref)).toHaveLength(1);
    expect(controler({ name: "A", parDefaut: true }, def(), ref)).toEqual([]);
  });

  it("refuse deux circuits par défaut et une règle sur le circuit par défaut", () => {
    const erreurs = controler(
      { name: "A", parDefaut: true },
      def({ condition: { mode: "tous", tests: [{ champ: "public", op: "est", valeur: true }] } }),
      ref,
      [{ name: "Standard", parDefaut: true }],
    );
    expect(erreurs).toHaveLength(2);
    expect(erreurs[1]).toContain("Standard");
  });

  it("refuse un contrôle sans libellé ou sans personne pour y répondre", () => {
    const erreurs = controler(
      { name: "A", parDefaut: true },
      def({
        etapes: [
          etape({ cle: "a", libelle: " " }),
          etape({ cle: "b", intervenant: { type: "service", id: 2 } }),
          etape({ cle: "c", intervenant: { type: "delegation", id: 2 } }),
          etape({ cle: "d", intervenant: { type: "service", id: 99 } }),
          etape({ cle: "e", intervenant: { type: "role", role: "elu" } }),
        ],
      }),
      ref,
    );
    expect(erreurs).toHaveLength(5);
    expect(erreurs[1]).toContain("Communication");
  });

  it("exige un service quand un contrôle s'adresse au service du dossier", () => {
    const d = def({ etapes: [etape({ intervenant: { type: "responsable_dossier" } })] });
    expect(controler({ name: "A", parDefaut: true }, d, ref)[0]).toContain("désignez le service");
    expect(controler({ name: "A", parDefaut: true }, { ...d, serviceId: 1 }, ref)).toEqual([]);
    expect(controler({ name: "A", parDefaut: true }, { ...d, serviceId: 2 }, ref)[0]).toContain(
      "pas de responsable",
    );
  });
});

describe("contrôle tenu pour accordé à l'échéance", () => {
  const ref: Referentiel = {
    services: new Map(),
    delegations: new Map([[1, { label: "Sports", personnes: 1 }]]),
    roles: new Map(),
  };
  const circuit = { parDefaut: true, name: "C" };

  it("exige un délai", () => {
    const sansDelai = def({ etapes: [etape({ aEcheance: "accord", delaiJours: 0 })] });
    expect(controler(circuit, sansDelai, ref).join(" ")).toMatch(/donnez-lui un délai/);
    const avecDelai = def({ etapes: [etape({ aEcheance: "accord", delaiJours: 5 })] });
    expect(controler(circuit, avecDelai, ref).join(" ")).not.toMatch(/délai/);
  });
});

describe("état des contrôles", () => {
  it("lit l'état d'après la dernière ouverture", () => {
    expect(etatEtape(null)).toBe("a_demander");
    expect(etatEtape({ status: "annulee" })).toBe("a_demander");
    expect(etatEtape({ status: "ouverte" })).toBe("ouverte");
    expect(etatEtape({ status: "validee" })).toBe("validee");
    expect(etatEtape({ status: "refusee" })).toBe("refusee");
  });

  it("un avis ne retient jamais la décision", () => {
    const retenues = etapesRetenant([
      { cle: "avis", nature: "avis" as const, etat: "ouverte" as const },
      { cle: "visa", nature: "visa" as const, etat: "ouverte" as const },
      { cle: "relecture", nature: "relecture" as const, etat: "validee" as const },
      { cle: "visa2", nature: "visa" as const, etat: "refusee" as const },
    ]);
    expect(retenues.map((e) => e.cle)).toEqual(["visa", "visa2"]);
  });
});

describe("bascule d'un dossier sur une autre version", () => {
  it("reporte les contrôles conservés et annule les contrôles ouverts disparus", () => {
    const nouvelle = lireDefinition({ etapes: [etape({ cle: "a" }), etape({ cle: "c" })] });
    expect(
      repartirEtapes(
        [
          { id: 1, cle: "a", status: "validee" },
          { id: 2, cle: "a", status: "annulee" },
          { id: 3, cle: "b", status: "ouverte" },
          { id: 4, cle: "b", status: "validee" },
        ],
        nouvelle,
      ),
    ).toEqual({ reportees: [1, 2], annulees: [3] });
  });
});

describe("comparaison de versions", () => {
  it("dit ce qui a changé", () => {
    const avant = def({
      etapes: [etape({ cle: "a", libelle: "A" }), etape({ cle: "b", libelle: "B" })],
    });
    const apres = def({
      serviceId: 1,
      etapes: [etape({ cle: "a", libelle: "A", delaiJours: 5 }), etape({ cle: "c", libelle: "C" })],
    });
    expect(comparer(avant, apres, ref)).toEqual([
      "Service du circuit modifié.",
      "Contrôle modifié : A.",
      "Contrôle ajouté : C (Élu · Vie associative).",
      "Contrôle retiré : B.",
    ]);
  });

  it("signale un parcours modifié, et seulement lui", () => {
    const reduit = parcoursDeReglages({ signature: false, complement: true, depart: "espace" });
    expect(comparer(def(), def({ parcours: reduit }), ref)).toEqual([
      "Parcours modifié (sans convention à signer).",
    ]);
    expect(comparer(def({ parcours: reduit }), def(), ref)).toEqual([
      "Parcours modifié (cycle complet).",
    ]);
    expect(comparer(def({ parcours: reduit }), def({ parcours: reduit }), ref)).toEqual([]);
    expect(comparer(def(), def({ parcours: PARCOURS_ORIGINE }), ref)).toEqual([]);
  });
  it("signale un simple changement d'ordre", () => {
    const a = etape({ cle: "a" });
    const b = etape({ cle: "b" });
    expect(comparer(def({ etapes: [a, b] }), def({ etapes: [b, a] }), ref)).toEqual([
      "Ordre des contrôles modifié.",
    ]);
  });
});

describe("export et import d'un circuit", () => {
  const ici: Referentiel = {
    services: new Map([[7, { name: "Vie associative", personnes: 2, responsable: true }]]),
    delegations: new Map([[3, { label: "Sports", personnes: 1 }]]),
    roles: new Map([["financier", { label: "Financier", personnes: 1 }]]),
  };
  const ailleurs: Referentiel = {
    services: new Map([[42, { name: "Vie associative", personnes: 1, responsable: false }]]),
    delegations: new Map([[9, { label: "Sports", personnes: 1 }]]),
    roles: new Map([["financier", { label: "Financier", personnes: 1 }]]),
  };
  const definition = lireDefinition({
    serviceId: 7,
    etapes: [
      { ...etape({ cle: "a" }), intervenant: { type: "delegation", id: 3 } },
      { ...etape({ cle: "b" }), intervenant: { type: "service", id: 7 } },
      { ...etape({ cle: "c" }), intervenant: { type: "role", role: "financier" } },
    ],
  });
  const fichier = exporterCircuit(
    { objet: "reservation", name: "Salles", description: null },
    definition,
    ici,
  );

  it("exporte la définition avec le nom de ce qu'elle cite", () => {
    expect(fichier.format).toBe(FORMAT_EXPORT);
    expect(fichier.references).toEqual({
      services: { "7": "Vie associative" },
      delegations: { "3": "Sports" },
    });
  });

  it("réimporte à l'identique dans la même base", () => {
    const r = lireImportCircuit(JSON.parse(JSON.stringify(fichier)), "reservation", ici);
    expect(r).toEqual({ definition, avertissements: [] });
  });

  it("lit la consigne et le document joint, absents par défaut", () => {
    const d = lireDefinition({
      etapes: [
        { ...etape({ cle: "a" }), consigne: "  Vérifier le plan de sécurité.  ", joindre: true },
        { ...etape({ cle: "b" }), consigne: "   ", joindre: "oui" },
      ],
    });
    expect(d.etapes[0].consigne).toBe("Vérifier le plan de sécurité.");
    expect(d.etapes[0].joindre).toBe(true);
    expect(d.etapes[1].consigne).toBeUndefined();
    expect(d.etapes[1].joindre).toBeUndefined();
    expect(
      lireDefinition({ etapes: [{ ...etape(), consigne: "x".repeat(900) }] }).etapes[0].consigne,
    ).toHaveLength(600);
  });

  it("lit, exporte et réimporte la mise en copie", () => {
    const avecCopie = lireDefinition({
      etapes: [
        {
          ...etape({ cle: "a" }),
          intervenant: { type: "delegation", id: 3 },
          copie: { type: "service", id: 7 },
        },
      ],
    });
    expect(avecCopie.etapes[0].copie).toEqual({ type: "service", id: 7 });
    expect(
      lireDefinition({ etapes: [{ ...etape({ cle: "a" }), copie: "x" }] }).etapes[0].copie,
    ).toBeNull();
    const f = exporterCircuit(
      { objet: "reservation", name: "C", description: null },
      avecCopie,
      ici,
    );
    expect(f.references.services).toEqual({ "7": "Vie associative" });
    const r = lireImportCircuit(f, "reservation", ailleurs);
    if ("erreurs" in r) throw new Error(r.erreurs.join(" "));
    expect(r.definition.etapes[0].copie).toEqual({ type: "service", id: 42 });
  });

  it("retrouve services et délégations par leur nom dans une autre base", () => {
    const r = lireImportCircuit(fichier, "reservation", ailleurs);
    if ("erreurs" in r) throw new Error(r.erreurs.join(" "));
    expect(r.definition.serviceId).toBe(42);
    expect(r.definition.etapes.map((e) => e.intervenant)).toEqual([
      { type: "delegation", id: 9 },
      { type: "service", id: 42 },
      { type: "role", role: "financier" },
    ]);
  });

  it("refuse un fichier étranger, un autre type, un service ou un rôle absent", () => {
    expect(lireImportCircuit({ definition }, "reservation", ici)).toEqual({
      erreurs: ["Ce fichier n'est pas l'export d'un circuit CityRésa."],
    });
    const autreType = lireImportCircuit(fichier, "subvention", ici);
    expect("erreurs" in autreType && autreType.erreurs[0]).toMatch(/Réservations/);
    const vide: Referentiel = { services: new Map(), delegations: new Map(), roles: new Map() };
    const r = lireImportCircuit(fichier, "reservation", vide);
    expect("erreurs" in r && r.erreurs).toEqual([
      "Le service « Vie associative » n'existe pas ici : à créer d'abord, sous le même nom.",
      "La délégation « Sports » n'existe pas ici : à créer d'abord, sous le même nom.",
      "Le rôle « financier » n'existe pas ici.",
    ]);
  });

  it("écarte, en le disant, un contrôle dont le moment ne convient pas au type", () => {
    const regie = { type: "role", role: "financier" };
    const campagne = exporterCircuit(
      { objet: "campagne", name: "C", description: null },
      lireDefinition({
        etapes: [
          { ...etape({ cle: "v" }), moment: "avant_notification", intervenant: regie },
          { ...etape({ cle: "x" }), moment: "avant_refus", intervenant: regie },
        ],
      }),
      ici,
    );
    const r = lireImportCircuit(campagne, "campagne", ici);
    if ("erreurs" in r) throw new Error(r.erreurs.join(" "));
    expect(r.definition.etapes.map((e) => e.cle)).toEqual(["v"]);
    expect(r.avertissements).toHaveLength(1);
  });
});

describe("cycleDe (lot 5c)", () => {
  it("rend le cycle de fond d'un circuit au cycle complet, ou d'un autre type de dossier", () => {
    expect(cycleDe("reservation", null).fin).toEqual(CYCLES.reservation.fin);
    expect(cycleDe("reservation", PARCOURS_ORIGINE).depart).toEqual(CYCLES.reservation.depart);
    expect(cycleDe("subvention", null).fin).toEqual(CYCLES.subvention.fin);
  });
  it("suit le parcours réduit d'un circuit de réservation", () => {
    const c = cycleDe(
      "reservation",
      parcoursDeReglages({ signature: false, complement: false, depart: "espace" }),
    );
    expect(c.depart.titre).toBe("Demande reçue · À traiter");
    expect(c.depart.texte).toMatch(/sans demande de complément/);
    expect(c.decision.texte).toMatch(/sans signature/);
    expect(c.fin.titre).toBe("Confirmée · Terminée");
  });
  it("nomme la naissance imposée", () => {
    const de = (depart: "a_traiter" | "confirmee") =>
      cycleDe("reservation", parcoursDeReglages({ signature: true, complement: true, depart }))
        .depart.titre;
    expect(de("a_traiter")).toBe("Demande reçue · toujours À traiter");
    expect(de("confirmee")).toBe("Demande reçue · Confirmée d'emblée");
  });
});

describe("casesDe : le parcours déplié", () => {
  const cles = (l: ReturnType<typeof casesDe>) => l.map((c) => c.cle).join(" ");
  const mots = (c: { statuts: { label: string }[] } | undefined) =>
    c?.statuts.map((s) => s.label).join(", ");

  it("déplie le cycle complet d'une réservation, étape par étape", () => {
    const l = casesDe("reservation", null);
    expect(cles(l)).toBe("demande signature acompte confirmation terminee");
    expect(mots(l[0])).toBe("À traiter, Complément demandé");
    expect(l[0].sorties.map((s) => s.label)).toEqual(["Refusée", "Annulée"]);
    expect(mots(l[1])).toBe("Acceptée");
    expect(mots(l[2])).toBe("Signée");
    expect(mots(l[4])).toBe("Terminée, Archivée");
    expect(l[4].sorties).toEqual([]);
  });

  it("accroche les contrôles sous la demande et sous la décision", () => {
    const l = casesDe("reservation", null);
    expect(l.filter((c) => c.suivi).map((c) => [c.cle, c.suivi])).toEqual([
      ["demande", "avant"],
      ["signature", "apres"],
    ]);
  });

  it("suit un parcours réduit : ni signature, ni complément", () => {
    const l = casesDe(
      "reservation",
      parcoursDeReglages({ signature: false, complement: false, depart: "espace" }),
    );
    expect(cles(l)).toBe("demande acceptation acompte confirmation terminee");
    expect(mots(l[0])).toBe("À traiter");
    expect(l[0].texte).toMatch(/sans demande de complément/);
    expect(l[1].statuts).toEqual([]);
    expect(l[1].suivi).toBe("apres");
    expect(mots(l[2])).toBe("Paiement attendu");
  });

  it("dit la naissance imposée dans la case de la demande", () => {
    const de = (depart: "a_traiter" | "confirmee") =>
      casesDe("reservation", parcoursDeReglages({ signature: true, complement: true, depart }))[0]
        .texte;
    expect(de("a_traiter")).toMatch(/toute demande naît « À traiter »/);
    expect(de("confirmee")).toMatch(/naissent confirmées/);
  });

  it("déplie une subvention, avec ou sans commission", () => {
    const avec = casesDe("subvention");
    expect(cles(avec)).toBe("deposee instruction avis votee versee");
    expect(avec.find((c) => c.suivi === "avant")?.cle).toBe("avis");
    expect(avec.find((c) => c.suivi === "apres")?.cle).toBe("votee");
    expect(avec[3].sorties.map((s) => s.label)).toEqual(["Refusée"]);
    const sans = casesDe("subvention", null, false);
    expect(cles(sans)).toBe("deposee instruction votee versee");
    expect(sans.find((c) => c.suivi === "avant")?.cle).toBe("instruction");
  });

  it("garde les trois temps d'une campagne", () => {
    const l = casesDe("campagne");
    expect(l.map((c) => c.titre)).toEqual([
      CYCLES.campagne.depart.titre,
      CYCLES.campagne.decision.titre,
      CYCLES.campagne.fin.titre,
    ]);
    expect(l[0].suivi).toBe("avant");
    expect(l.some((c) => c.suivi === "apres")).toBe(false);
  });
});

describe("avant que le dossier existe (lot 5d)", () => {
  const regle = (mode: "tous" | "un", ...tests: Condition["tests"]): Condition => ({ mode, tests });
  const espace = (v: string): Condition["tests"][number] => ({
    champ: "espace",
    op: "parmi",
    valeur: [v],
  });
  const publicOui: Condition["tests"][number] = { champ: "public", op: "est", valeur: true };
  const sans = parcoursDeReglages({ signature: false, complement: true, depart: "espace" });
  const circuit = (
    id: number,
    condition: Condition | null,
    parcours?: typeof sans,
    parDefaut = false,
  ): CircuitPublie => ({
    id,
    versionId: id,
    name: `C${id}`,
    position: id,
    parDefaut,
    definition: def({ condition, parcours }),
  });

  it("un critère absent est inconnu ; un fait connu et vide rend le test faux", () => {
    expect(conditionPossible(regle("tous", espace("9")), {})).toBe("incertain");
    expect(conditionPossible(regle("tous", espace("9")), { espace: null })).toBe("faux");
    expect(conditionPossible(regle("tous", espace("9")), { espace: "9" })).toBe("vrai");
    expect(conditionPossible(null, {})).toBe("vrai");
  });
  it("« tous » : un test faux suffit à écarter, même avec un inconnu", () => {
    expect(conditionPossible(regle("tous", espace("9"), publicOui), { espace: "3" })).toBe("faux");
    expect(conditionPossible(regle("tous", espace("9"), publicOui), { espace: "9" })).toBe(
      "incertain",
    );
  });
  it("« un » : un test vrai suffit à retenir, même avec un inconnu", () => {
    expect(conditionPossible(regle("un", espace("9"), publicOui), { espace: "9" })).toBe("vrai");
    expect(conditionPossible(regle("un", espace("9"), publicOui), { espace: "3" })).toBe(
      "incertain",
    );
    expect(
      conditionPossible(regle("un", espace("9"), publicOui), { espace: "3", public: false }),
    ).toBe("faux");
  });

  const circuits = [
    circuit(1, null, undefined, true),
    circuit(2, regle("tous", espace("9")), sans),
    circuit(3, regle("tous", publicOui)),
  ];
  it("s'arrête au premier circuit acquis", () => {
    expect(circuitsPossibles(circuits, { espace: "9" }).map((c) => c.id)).toEqual([2]);
    expect(signaturePrevue(circuits, { espace: "9" })).toBe(false);
  });
  it("garde les circuits suspendus à un inconnu, et le circuit par défaut", () => {
    expect(circuitsPossibles(circuits, { espace: "3" }).map((c) => c.id)).toEqual([3, 1]);
    expect(signaturePrevue(circuits, { espace: "3" })).toBe(true);
  });
  it("ne tranche pas quand les circuits possibles divergent", () => {
    expect(circuitsPossibles(circuits, {}).map((c) => c.id)).toEqual([2, 3, 1]);
    expect(signaturePrevue(circuits, {})).toBeNull();
  });
  it("donne la même réponse que l'aiguillage quand tous les faits sont connus", () => {
    const faits = { espace: "9", public: true };
    expect(circuitsPossibles(circuits, faits)).toEqual([aiguiller(circuits, faits).retenu]);
  });
  it("sans circuit possible, le cycle d'origine fait signer", () => {
    expect(signaturePrevue([], {})).toBe(true);
    expect(signaturePrevue([circuit(2, regle("tous", espace("9")), sans)], { espace: "3" })).toBe(
      true,
    );
  });
});

describe("emplacement des contrôles sur le parcours", () => {
  const suite = [
    etape({ cle: "a", moment: "avant_acceptation" }),
    etape({ cle: "f", moment: "avant_facture" }),
    etape({ cle: "r", moment: "avant_refus" }),
    etape({ cle: "q", moment: "avant_requisition" }),
  ];
  const cles = (l: Etape[]) => l.map((e) => e.cle).join("");

  it("place les contrôles avant ou après la décision", () => {
    expect(emplacementDe("avant_acceptation")).toBe("avant");
    expect(emplacementDe("avant_vote")).toBe("avant");
    expect(emplacementDe("avant_facture")).toBe("apres");
    expect(emplacementDe("avant_versement")).toBe("apres");
  });

  it("donne les moments qu'un type de dossier admet à chaque emplacement", () => {
    expect(momentsDe("reservation", "avant")).toEqual(["avant_acceptation", "avant_refus"]);
    expect(momentsDe("subvention", "avant")).toEqual(["avant_vote"]);
    expect(momentsDe("subvention", "apres")).toEqual(["avant_versement"]);
    expect(momentsDe("campagne", "apres")).toEqual([]);
  });

  it("déplace un contrôle parmi ceux de son emplacement, en sautant les autres", () => {
    expect(cles(deplacerEtape(suite, "r", "monter"))).toBe("rfaq");
    expect(cles(deplacerEtape(suite, "f", "descendre"))).toBe("aqrf");
  });

  it("laisse en place un contrôle au bout de son emplacement, ou inconnu", () => {
    expect(voisinDe(suite, "a", "monter")).toBe(-1);
    expect(voisinDe(suite, "q", "descendre")).toBe(-1);
    expect(cles(deplacerEtape(suite, "a", "monter"))).toBe("afrq");
    expect(cles(deplacerEtape(suite, "x", "monter"))).toBe("afrq");
  });
});
