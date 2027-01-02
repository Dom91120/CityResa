import { describe, expect, it } from "vitest";
import type { Definition, Etape } from "@/lib/circuits";
import { type Diagramme, diagrammeDe, questionDe } from "@/lib/diagramme-circuit";
import { parcoursDeReglages } from "@/lib/parcours-circuit";

const etape = (plus: Partial<Etape> = {}): Etape => ({
  cle: "e1",
  libelle: "Visa",
  libelleUsager: "",
  nature: "visa",
  moment: "avant_acceptation",
  intervenant: { type: "role", role: "financier" },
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
const sousCondition: Etape["condition"] = {
  mode: "tous",
  tests: [{ champ: "montant", op: "min", valeur: 1000 }] as never,
};
const titres = (d: Diagramme) =>
  d.noeuds.filter((n) => n.genre === "action" || n.genre === "controle").map((n) => n.titre);
const gardes = (d: Diagramme) => d.fleches.flatMap((f) => (f.garde ? [f.garde.texte] : []));
const nb = (d: Diagramme, genre: string) => d.noeuds.filter((n) => n.genre === genre).length;

const questions = (d: Diagramme) =>
  d.noeuds.filter((n) => n.genre === "decision").map((n) => n.titre);
const notes = (d: Diagramme) => d.noeuds.filter((n) => n.genre === "note").map((n) => n.texte);
const reglables = (d: Diagramme) =>
  d.noeuds.filter((n) => n.reglage && n.genre !== "note").map((n) => n.titre);
const noeud = (d: Diagramme, titre: string) => {
  const n = d.noeuds.find((x) => x.titre === titre);
  if (!n) throw new Error(`pas de case « ${titre} »`);
  return n;
};
const axe = (d: Diagramme, titre: string) => noeud(d, titre).x + noeud(d, titre).l / 2;

/** Aucune case ne doit en recouvrir une autre, ni sortir du dessin. */
function sain(d: Diagramme) {
  for (const a of d.noeuds) {
    expect(a.x).toBeGreaterThanOrEqual(0);
    expect(a.x + a.l).toBeLessThanOrEqual(d.largeur);
    expect(a.y + a.h).toBeLessThanOrEqual(d.hauteur);
    for (const b of d.noeuds) {
      if (a === b) continue;
      const libre = a.x + a.l <= b.x || b.x + b.l <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      expect(
        libre,
        `${a.id} (${a.titre ?? a.genre}) recouvre ${b.id} (${b.titre ?? b.genre})`,
      ).toBe(true);
    }
  }
  for (const f of d.fleches)
    for (const [x, y] of f.points) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(d.largeur);
      expect(y).toBeLessThanOrEqual(d.hauteur);
    }
}

describe("questionDe", () => {
  it("ne pose pas de question avant un contrôle qui vaut pour tous les dossiers", () => {
    expect(questionDe(etape())).toBeNull();
    expect(questionDe(etape({ moment: "avant_vote" }))).toBeNull();
  });
  it("demande ce qui déclenche le contrôle, ou si sa condition est remplie", () => {
    expect(questionDe(etape({ moment: "avant_facture" }))).toBe("Facture à émettre ?");
    expect(questionDe(etape({ moment: "avant_retenue" }))).toBe("Retenue sur caution ?");
    expect(questionDe(etape({ moment: "avant_facture", condition: sousCondition }))).toBe(
      "Facture à émettre ?",
    );
    expect(questionDe(etape({ condition: sousCondition }))).toBe("Condition remplie ?");
  });
});

describe("diagrammeDe : une réservation", () => {
  it("dessine le cycle complet, du début à la fin", () => {
    const d = diagrammeDe("reservation", def());
    expect(titres(d)).toEqual([
      "Déposer la demande",
      "Instruire la demande",
      "Compléter la demande",
      "Accepter la demande",
      "Signer la convention",
      "Régler l'acompte",
      "Confirmer la réservation",
      "Clôturer après l'événement",
    ]);
    expect(questions(d)).toEqual([
      "L'espace demande une validation ?",
      "Demande complète ?",
      "Demande acceptée ?",
      "Acompte dû ?",
    ]);
    // Chaque losange a ses deux sorties.
    expect(gardes(d).filter((g) => g === "oui")).toHaveLength(4);
    expect(gardes(d).filter((g) => g === "non")).toHaveLength(4);
    expect(nb(d, "debut")).toBe(1);
    // Deux fins : le refus, et la clôture.
    expect(d.noeuds.filter((n) => n.genre === "fin").map((n) => n.titre)).toEqual([
      "Refusée",
      "Fin",
    ]);
    sain(d);
  });

  it("écrit chaque réglage du parcours là où il agit", () => {
    const d = diagrammeDe("reservation", def());
    // Le cycle complet n'a besoin d'aucune note : chaque réglage a sa forme, qui porte le crayon.
    expect(notes(d)).toEqual([]);
    expect(reglables(d)).toEqual(["L'espace demande une validation ?", "Signer la convention"]);
    // La boucle du complément revient à l'instruction.
    const instruction = noeud(d, "Instruire la demande");
    const retour = d.fleches.find((f) => {
      const [x, y] = f.points[f.points.length - 1];
      return x === instruction.x + instruction.l && y === instruction.y + instruction.h / 2;
    });
    expect(retour).toBeDefined();
    expect(noeud(d, "Compléter la demande").acteur).toBe("demandeur");
  });

  it("dit qui fait chaque action", () => {
    const d = diagrammeDe("reservation", def());
    expect(noeud(d, "Déposer la demande").acteur).toBe("demandeur");
    expect(noeud(d, "Signer la convention").acteur).toBe("demandeur");
    expect(noeud(d, "Régler l'acompte").acteur).toBe("demandeur");
    expect(noeud(d, "Instruire la demande").acteur).toBe("service");
    expect(noeud(d, "Confirmer la réservation").acteur).toBe("service");
  });

  it("tient en une colonne, ce qui ne vaut que dans un cas à sa droite", () => {
    const d = diagrammeDe("reservation", def());
    const colonne = axe(d, "Déposer la demande");
    for (const titre of [
      "Début",
      "Instruire la demande",
      "Acompte dû ?",
      "Signer la convention",
      "Fin",
    ])
      expect(axe(d, titre)).toBe(colonne);
    expect(axe(d, "Régler l'acompte")).toBeGreaterThan(colonne);
    expect(noeud(d, "Refusée").x).toBeGreaterThan(colonne);
  });

  it("suit un parcours sans convention à signer", () => {
    const d = diagrammeDe(
      "reservation",
      def({
        parcours: parcoursDeReglages({ signature: false, depart: "espace" }),
      }),
    );
    expect(titres(d)).not.toContain("Signer la convention");
    expect(noeud(d, "Instruire la demande").statuts?.map((s) => s.label)).toEqual(["À traiter"]);
    expect(noeud(d, "Accepter la demande").texte).toMatch(/sans signature/);
    // Le complément ne se règle plus : la boucle est de tout parcours.
    expect(titres(d)).toContain("Compléter la demande");
    expect(notes(d)).toEqual([]);
    expect(reglables(d)).toEqual(["L'espace demande une validation ?", "Accepter la demande"]);
    sain(d);
  });

  it("ne pose pas la question de la validation quand la naissance est imposée", () => {
    const de = (depart: "a_traiter" | "confirmee") =>
      diagrammeDe(
        "reservation",
        def({ parcours: parcoursDeReglages({ signature: true, depart }) }),
      );
    expect(questions(de("a_traiter"))).toEqual([
      "Demande complète ?",
      "Demande acceptée ?",
      "Acompte dû ?",
    ]);
    expect(notes(de("a_traiter"))).toEqual(["Toute demande est instruite, quel que soit l'espace"]);
    expect(notes(de("confirmee"))).toEqual([
      "Toute demande est confirmée d'office, sans instruction",
    ]);
    const confirmee = de("confirmee");
    expect(questions(confirmee)).toEqual([]);
    expect(titres(confirmee)).toEqual([
      "Déposer la demande",
      "Confirmer la réservation",
      "Clôturer après l'événement",
    ]);
    expect(confirmee.note).toMatch(/naissent confirmées/);
    sain(de("a_traiter"));
    sain(confirmee);
  });

  it("insère chaque contrôle à son moment : dans la colonne, ou après une question", () => {
    const d = diagrammeDe(
      "reservation",
      def({
        etapes: [
          etape({ cle: "a", libelle: "Relecture", moment: "avant_acceptation" }),
          etape({ cle: "r", libelle: "Visa refus", moment: "avant_refus" }),
          etape({ cle: "c", libelle: "Visa retenue", moment: "avant_retenue" }),
          etape({
            cle: "f",
            libelle: "Visa facturation",
            moment: "avant_facture",
            condition: sousCondition,
          }),
        ],
      }),
    );
    expect(d.noeuds.filter((n) => n.genre === "controle").map((n) => n.titre)).toEqual([
      "Relecture",
      "Visa refus",
      "Visa retenue",
      "Visa facturation",
    ]);
    const colonne = axe(d, "Déposer la demande");
    expect(axe(d, "Relecture")).toBe(colonne);
    for (const titre of ["Visa refus", "Visa retenue", "Visa facturation"])
      expect(axe(d, titre)).toBeGreaterThan(colonne);
    const y = (titre: string) => noeud(d, titre).y;
    expect(y("Relecture")).toBeLessThan(y("Accepter la demande"));
    expect(y("Visa retenue")).toBeGreaterThan(y("Accepter la demande"));
    expect(y("Visa facturation")).toBeLessThan(y("Confirmer la réservation"));
    expect(questions(d)).toEqual(
      expect.arrayContaining(["Retenue sur caution ?", "Facture à émettre ?"]),
    );
    sain(d);
  });

  it("enchaîne plusieurs contrôles avant un refus sans les superposer", () => {
    const d = diagrammeDe(
      "reservation",
      def({
        etapes: [
          etape({ cle: "r1", libelle: "Avis", moment: "avant_refus" }),
          etape({ cle: "r2", libelle: "Visa refus", moment: "avant_refus" }),
        ],
      }),
    );
    expect(noeud(d, "Refusée").y).toBeGreaterThan(noeud(d, "Visa refus").y);
    sain(d);
  });
});

describe("diagrammeDe : les points d'ajout d'un contrôle", () => {
  const ajouts = (d: Diagramme) => d.noeuds.filter((n) => n.genre === "ajout").map((n) => n.moment);
  it("n'en dessine aucun quand le dessin ne se règle pas", () => {
    expect(ajouts(diagrammeDe("reservation", def()))).toEqual([]);
  });
  it("en pose un avant la décision, un avant le refus, un après la décision", () => {
    const d = diagrammeDe("reservation", def(), { ajouts: true });
    expect(ajouts(d)).toEqual(["avant_acceptation", "avant_refus", "avant_annulation"]);
    const point = (moment: string) => {
      const n = d.noeuds.find((x) => x.genre === "ajout" && x.moment === moment);
      if (!n) throw new Error(moment);
      return n;
    };
    expect(point("avant_acceptation").y).toBeGreaterThan(noeud(d, "Demande complète ?").y);
    expect(point("avant_acceptation").y).toBeLessThan(noeud(d, "Demande acceptée ?").y);
    expect(point("avant_refus").x).toBeLessThan(noeud(d, "Refusée").x);
    expect(point("avant_annulation").y).toBeGreaterThan(noeud(d, "Accepter la demande").y);
    expect(point("avant_annulation").y).toBeLessThan(noeud(d, "Signer la convention").y);
    sain(d);
  });
  it("les place après les contrôles déjà là, et reste lisible", () => {
    const d = diagrammeDe(
      "reservation",
      def({
        etapes: [
          etape({ cle: "a", libelle: "Relecture" }),
          etape({ cle: "r", libelle: "Visa refus", moment: "avant_refus" }),
          etape({ cle: "c", libelle: "Visa retenue", moment: "avant_retenue" }),
        ],
      }),
      { ajouts: true },
    );
    const y = (moment: string) =>
      d.noeuds.find((x) => x.genre === "ajout" && x.moment === moment)?.y ?? 0;
    expect(y("avant_acceptation")).toBeGreaterThan(noeud(d, "Relecture").y);
    expect(y("avant_refus")).toBeGreaterThan(noeud(d, "Visa refus").y);
    expect(y("avant_refus")).toBeLessThan(noeud(d, "Refusée").y);
    expect(y("avant_annulation")).toBeGreaterThan(noeud(d, "Visa retenue").y);
    sain(d);
  });
  it("vaut aussi pour une subvention, une campagne, une naissance confirmée", () => {
    const subvention = diagrammeDe("subvention", def(), { ajouts: true });
    expect(ajouts(subvention)).toEqual(["avant_vote", "avant_versement"]);
    const campagne = diagrammeDe("campagne", def(), { ajouts: true });
    expect(ajouts(campagne)).toHaveLength(1);
    const confirmee = diagrammeDe(
      "reservation",
      def({
        parcours: parcoursDeReglages({ signature: true, depart: "confirmee" }),
      }),
      { ajouts: true },
    );
    expect(ajouts(confirmee)).toEqual(["avant_annulation"]);
    sain(subvention);
    sain(campagne);
    sain(confirmee);
  });
});

describe("diagrammeDe : subvention et campagne", () => {
  it("dessine une subvention, avec ou sans commission", () => {
    const avec = diagrammeDe("subvention", def());
    expect(titres(avec)).toContain("Reporter l'avis de la commission");
    expect(questions(avec)).toEqual(["Subvention votée ?"]);
    const sans = diagrammeDe("subvention", def({ commission: false }));
    expect(titres(sans)).not.toContain("Reporter l'avis de la commission");
    expect(reglables(avec)).toEqual(["Reporter l'avis de la commission"]);
    expect(notes(sans)).toEqual(["Sans passage en commission"]);
    sain(avec);
    sain(sans);
  });

  it("place les contrôles d'une subvention avant le vote et avant le versement", () => {
    const d = diagrammeDe(
      "subvention",
      def({
        etapes: [
          etape({ cle: "v", libelle: "Relecture", moment: "avant_vote" }),
          etape({ cle: "w", libelle: "Visa régie", moment: "avant_versement" }),
        ],
      }),
    );
    const y = (titre: string) => noeud(d, titre).y;
    expect(y("Relecture")).toBeLessThan(y("Enregistrer le vote du conseil"));
    expect(y("Visa régie")).toBeGreaterThan(y("Enregistrer le vote du conseil"));
    expect(y("Visa régie")).toBeLessThan(y("Verser la subvention"));
    sain(d);
  });

  it("dessine une campagne et son contrôle avant l'envoi des décisions", () => {
    const d = diagrammeDe(
      "campagne",
      def({ etapes: [etape({ libelle: "Visa attribution", moment: "avant_notification" })] }),
    );
    expect(titres(d)).toEqual([
      "Déposer les vœux",
      "Arbitrer les vœux",
      "Visa attribution",
      "Prévenir les demandeurs",
      "Clôturer la campagne",
    ]);
    sain(d);
  });
});
