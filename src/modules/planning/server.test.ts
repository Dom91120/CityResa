import { describe, expect, it } from "vitest";
import {
  duJour,
  estWeekend,
  fenetre,
  fenetreDemandee,
  fenetreListe,
  lireDate,
  lireEtendue,
  lireEtendueJours,
  lireVue,
  MAX_JOURS_LISTE,
} from "@/modules/planning/server";

describe("fenetre du planning", () => {
  it("semaine : du lundi au dimanche autour de la date, navigation de 7 jours", () => {
    const f = fenetre("semaine", "2026-11-10"); // un mardi
    expect(f.jours).toHaveLength(7);
    expect(f.jours[0]).toBe("2026-11-09");
    expect(f.jours[6]).toBe("2026-11-15");
    expect(f.precedent).toBe("2026-11-02");
    expect(f.suivant).toBe("2026-11-16");
    expect(f.label).toBe("Semaine du 9/11 au 15/11/2026");
  });

  it("mois : des semaines entières qui couvrent le mois, navigation au 1er", () => {
    const f = fenetre("mois", "2026-11-10");
    expect(f.jours.length % 7).toBe(0);
    expect(f.jours[0]).toBe("2026-10-26"); // lundi avant le 1er novembre (dimanche)
    expect(f.jours.at(-1)).toBe("2026-12-06");
    expect(f.precedent).toBe("2026-10-01");
    expect(f.suivant).toBe("2026-12-01");
    expect(f.mois).toBe("2026-11");
    expect(f.label).toBe("Novembre 2026");
  });

  it("mois : décembre → janvier de l'année suivante ; mars (changement d'heure) reste cohérent", () => {
    expect(fenetre("mois", "2026-12-03").suivant).toBe("2027-01-01");
    expect(fenetre("mois", "2026-01-03").precedent).toBe("2025-12-01");
    const mars = fenetre("mois", "2026-03-15");
    expect(mars.jours[0]).toBe("2026-02-23");
    expect(new Set(mars.jours).size).toBe(mars.jours.length);
  });

  it("jour : un seul jour, navigation d'un jour", () => {
    const f = fenetre("jour", "2026-11-10");
    expect(f.jours).toEqual(["2026-11-10"]);
    expect(f.precedent).toBe("2026-11-09");
    expect(f.suivant).toBe("2026-11-11");
  });

  it("lecture des paramètres : vue et date par défaut", () => {
    expect(lireVue(undefined)).toBe("semaine");
    expect(lireVue("mois")).toBe("mois");
    expect(lireVue("x")).toBe("semaine");
    expect(lireDate("2026-11-10")).toBe("2026-11-10");
    expect(lireDate("n'importe quoi")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("duJour : un créneau qui passe minuit apparaît les deux jours, pas le troisième", () => {
    const ev = {
      startAt: new Date("2026-11-10T22:00:00Z"),
      endAt: new Date("2026-11-11T01:00:00Z"),
    };
    expect(duJour([ev], "2026-11-10")).toHaveLength(1);
    expect(duJour([ev], "2026-11-11")).toHaveLength(1);
    expect(duJour([ev], "2026-11-12")).toHaveLength(0);
  });

  it("estWeekend", () => {
    expect(estWeekend("2026-11-14")).toBe(true);
    expect(estWeekend("2026-11-15")).toBe(true);
    expect(estWeekend("2026-11-10")).toBe(false);
  });
});

describe("fenetre de la vue liste", () => {
  it("sans étendue : la semaine de la date", () => {
    const f = fenetreListe("2026-11-10", "");
    expect(f.vue).toBe("liste");
    expect(f.jours[0]).toBe("2026-11-09");
    expect(f.jours).toHaveLength(7);
    expect(lireEtendue("2sem")).toBe("2sem");
    expect(lireEtendue("15j")).toBe("");
    expect(lireEtendue("x")).toBe("");
    expect(lireEtendue(undefined)).toBe("");
  });

  it("deux semaines à partir du lundi de la date, navigation d'une période", () => {
    const f = fenetreListe("2026-11-21", "2sem");
    expect(f.jours).toHaveLength(14);
    expect(f.jours[0]).toBe("2026-11-16");
    expect(f.jours.at(-1)).toBe("2026-11-29");
    expect(f.precedent).toBe("2026-11-02");
    expect(f.suivant).toBe("2026-11-30");
    expect(f.label).toBe("Du 16/11 au 29/11/2026");
    // « 7 jours » n'existe plus : un ancien lien retombe sur la semaine civile de la date.
    expect(fenetreDemandee({ vue: "liste", date: "2026-11-21", etendue: "7j" }).jours[0]).toBe(
      "2026-11-16",
    );
    // Le changement d'heure du 29 mars ne décale ni ne double un jour.
    const mars = fenetreListe("2026-03-18", "2sem");
    expect(mars.jours).toHaveLength(14);
    expect(new Set(mars.jours).size).toBe(14);
    expect(mars.jours[0]).toBe("2026-03-16");
    expect(mars.jours.at(-1)).toBe("2026-03-29");
  });

  it("trimestre : le trimestre civil de la date, navigation d'un trimestre", () => {
    const t = fenetreListe("2026-11-21", "trimestre");
    expect(t.jours[0]).toBe("2026-10-01");
    expect(t.jours.at(-1)).toBe("2026-12-31");
    expect(t.jours).toHaveLength(92);
    expect(t.label).toBe("4e trimestre 2026");
    expect(t.precedent).toBe("2026-07-01");
    expect(t.suivant).toBe("2027-01-01");
    const premier = fenetreListe("2027-02-10", "trimestre");
    expect(premier.label).toBe("1er trimestre 2027");
    expect(premier.precedent).toBe("2026-10-01");
    expect(premier.jours).toHaveLength(90);
  });

  it("année : l'année civile de la date, navigation d'une année", () => {
    const a = fenetreListe("2026-11-21", "annee");
    expect(a.jours[0]).toBe("2026-01-01");
    expect(a.jours.at(-1)).toBe("2026-12-31");
    expect(a.jours).toHaveLength(365);
    expect(new Set(a.jours).size).toBe(365);
    expect(a.label).toBe("Année 2026");
    expect(a.precedent).toBe("2025-01-01");
    expect(a.suivant).toBe("2027-01-01");
    expect(fenetreListe("2028-02-29", "annee").jours).toHaveLength(366);
  });

  it("N jours à partir de la date : le planning du matériel", () => {
    expect(lireEtendueJours("7j")).toBe("7j");
    expect(lireEtendueJours("2sem")).toBeNull();
    const f = fenetreListe("2026-11-21", "15j");
    expect(f.jours).toHaveLength(15);
    expect(f.jours[0]).toBe("2026-11-21");
    expect(f.precedent).toBe("2026-11-06");
    expect(fenetreListe("2026-11-21", "7j").jours).toHaveLength(7);
    expect(fenetreListe("2026-03-15", "30j").jours.at(-1)).toBe("2026-04-13");
  });

  it("mois : le mois calendaire, sans les jours des mois voisins", () => {
    const f = fenetreListe("2026-11-10", "mois");
    expect(f.vue).toBe("liste");
    expect(f.jours[0]).toBe("2026-11-01");
    expect(f.jours.at(-1)).toBe("2026-11-30");
    expect(f.suivant).toBe("2026-12-01");
    expect(f.label).toBe("Novembre 2026");
  });

  it("dates libres : de date à au inclus, bornées, une semaine par défaut", () => {
    const f = fenetreListe("2026-11-21", "libre", "2026-11-30");
    expect(f.jours).toHaveLength(10);
    expect(f.au).toBe("2026-11-30");
    expect(f.precedent).toBe("2026-11-11");
    expect(f.precedentAu).toBe("2026-11-20");
    expect(f.suivant).toBe("2026-12-01");
    expect(f.suivantAu).toBe("2026-12-10");
    expect(fenetreListe("2026-11-21", "libre").au).toBe("2026-11-27");
    expect(fenetreListe("2026-11-21", "libre", "2026-11-01").au).toBe("2026-11-27");
    expect(fenetreListe("2026-11-21", "libre", "n'importe").jours).toHaveLength(7);
    expect(fenetreListe("2026-11-21", "libre", "2026-11-21").jours).toEqual(["2026-11-21"]);
    expect(fenetreListe("2026-01-01", "libre", "2027-01-01").jours).toHaveLength(MAX_JOURS_LISTE);
  });

  it("l'URL donne la fenêtre : l'étendue ne vaut que pour la liste", () => {
    expect(
      fenetreDemandee({ vue: "liste", date: "2026-11-21", etendue: "2sem" }).jours,
    ).toHaveLength(14);
    expect(fenetreDemandee({ vue: "mois", date: "2026-11-21", etendue: "2sem" }).vue).toBe("mois");
    expect(fenetreDemandee({ date: "2026-11-10", etendue: "2sem" }).jours[0]).toBe("2026-11-09");
  });
});
