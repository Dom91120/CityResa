import { describe, expect, it } from "vitest";
import { parisDateTimeToInstant } from "@/lib/paris-time";
import {
  avantage,
  cumuler,
  exerciceDe,
  lignesAnnexe,
  motSansConvention,
  partExercice,
  peutEtreConventionnee,
  sansConvention,
  seuilsFranchis,
  totaux,
  valeurReference,
} from "@/lib/valorisation";

const inst = (ymd: string, hm: string) => {
  const d = parisDateTimeToInstant(ymd, hm);
  if (!d) throw new Error("date invalide");
  return d;
};
const SEUILS = { convention: 23000, certification: 153000 };
const org = (id: number, name: string, conventionnee = false) => ({
  id,
  name,
  type: "association",
  conventionnee,
});
const dossier = (id: number, o: ReturnType<typeof org>, valeur: number, redevance: number) => ({
  reservationId: id,
  numero: `RES-${id}`,
  titre: "x",
  espace: "Salle",
  heures: 10,
  valeurReference: valeur,
  redevance,
  avantage: avantage(valeur, redevance),
  organisation: o,
});

describe("exercice et part", () => {
  it("rattache un instant à son année civile de Paris", () => {
    expect(exerciceDe(inst("2026-12-31", "23:30"))).toBe(2026);
    expect(exerciceDe(new Date("2026-12-31T23:30:00Z"))).toBe(2027);
  });

  it("isole les créneaux de l'exercice et la part d'heures qu'ils représentent", () => {
    const r = partExercice(
      [
        { startAt: inst("2026-09-01", "18:00"), endAt: inst("2026-09-01", "20:00") },
        { startAt: inst("2027-01-05", "18:00"), endAt: inst("2027-01-05", "21:00") },
      ],
      2027,
    );
    expect(r.dedans).toHaveLength(1);
    expect(r.heures).toBe(3);
    expect(r.part).toBeCloseTo(0.6);
    expect(partExercice([], 2027)).toEqual({ dedans: [], heures: 0, part: 0 });
  });
});

describe("valeur et avantage", () => {
  it("préfère la valeur horaire de l'espace, sinon le devis de référence", () => {
    expect(valeurReference(10, 25, 999)).toBe(250);
    expect(valeurReference(10, null, 123.456)).toBe(123.46);
  });
  it("ne rend jamais un avantage négatif", () => {
    expect(avantage(250, 100)).toBe(150);
    expect(avantage(100, 250)).toBe(0);
  });
});

describe("cumul par organisation et seuils", () => {
  const a = org(1, "Asso A");
  const b = org(2, "Asso B", true);
  const lignes = cumuler(
    [dossier(1, a, 20000, 0), dossier(2, a, 2000, 500), dossier(3, b, 150000, 0)],
    new Map([
      [1, 2000],
      [3, 500],
    ]),
    [a, b, org(3, "Asso C")],
  );

  it("additionne dossiers, heures, valeurs et subventions, trié par total décroissant", () => {
    expect(lignes.map((l) => [l.nom, l.nbDossiers, l.avantage, l.subventions, l.total])).toEqual([
      ["Asso B", 1, 150000, 0, 150000],
      ["Asso A", 2, 21500, 2000, 23500],
      ["Asso C", 0, 0, 500, 500],
    ]);
    expect(lignes[1].heures).toBe(20);
  });

  it("repère les seuils franchis et les conventions manquantes", () => {
    const aides = (subventions: number, avantage: number, type = "association") => ({
      subventions,
      total: subventions + avantage,
      type,
    });
    expect(seuilsFranchis(aides(23000, 500), SEUILS)).toEqual({
      convention: true,
      certification: false,
    });
    expect(seuilsFranchis(aides(160000, 0), SEUILS)).toEqual({
      convention: true,
      certification: true,
    });
    expect(seuilsFranchis(aides(500, 0), SEUILS)).toEqual({
      convention: false,
      certification: false,
    });
    // La convention compte les avantages en nature, la certification non : 150 000 € de
    // subventions et 10 000 € de salles dépassent 153 000 € au total, sans obliger à certifier.
    expect(seuilsFranchis(aides(150000, 10000), SEUILS)).toEqual({
      convention: true,
      certification: false,
    });
    // À l'inverse, 20 000 € de subventions et 5 000 € de salles appellent une convention.
    expect(seuilsFranchis(aides(20000, 5000), SEUILS).convention).toBe(true);
    // Les obligations pèsent sur les organismes de droit privé : ni service, ni collectivité, ni
    // particulier, quel que soit le montant.
    for (const type of ["service_interne", "collectivite", "particulier"])
      expect(seuilsFranchis(aides(200000, 0, type), SEUILS)).toEqual({
        convention: false,
        certification: false,
      });
    // Une entreprise : convention oui, certification non (L. 612-4 ne vise que les associations).
    expect(seuilsFranchis(aides(200000, 0, "entreprise"), SEUILS)).toEqual({
      convention: true,
      certification: false,
    });
    expect(seuilsFranchis(aides(500, 0), { convention: 0, certification: 0 }).convention).toBe(
      false,
    );
    expect(sansConvention(lignes, SEUILS).map((l) => l.nom)).toEqual(["Asso A"]);
  });

  it("dit « association » tant qu'aucune entreprise n'est concernée", () => {
    expect(motSansConvention([{ type: "association" }, { type: "association" }])).toBe(
      "association",
    );
    expect(motSansConvention([{ type: "association" }, { type: "entreprise" }])).toBe(
      "organisation",
    );
    expect(motSansConvention([{ type: "entreprise" }])).toBe("organisation");
  });

  it("ne dit conventionnés que les organismes de droit privé", () => {
    expect(peutEtreConventionnee("association")).toBe(true);
    expect(peutEtreConventionnee("entreprise")).toBe(true);
    expect(peutEtreConventionnee("service_interne")).toBe(false);
    expect(peutEtreConventionnee("collectivite")).toBe(false);
    expect(peutEtreConventionnee("particulier")).toBe(false);
    expect(peutEtreConventionnee(null)).toBe(false);
  });

  it("totalise et produit l'annexe", () => {
    const t = totaux(lignes);
    expect(t.organisations).toBe(3);
    expect(t.total).toBe(174000);
    const annexe = lignesAnnexe(2026, lignes, SEUILS);
    expect(annexe[0][0]).toBe("Exercice");
    expect(annexe[1]).toEqual([
      2026,
      "Asso B",
      "association",
      "oui",
      1,
      10,
      150000,
      0,
      150000,
      0,
      150000,
      "dépassé",
      "",
    ]);
  });
});
