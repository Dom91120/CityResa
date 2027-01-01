import { describe, expect, it } from "vitest";
import { ENTRE_HEURES, parisDateTimeToInstant } from "@/lib/paris-time";
import {
  ajouterVue,
  blocageLong,
  blocagesAffiches,
  couleurEvt,
  couloirsBlocages,
  couvreJour,
  deplacementDepuisDepot,
  ecrireVuesEnregistrees,
  enJourneesEntieres,
  filtrerEvts,
  fondEvt,
  grouperEspaces,
  legende,
  lignesExport,
  lignesListe,
  lireCouleur,
  lireFiltresEvts,
  lireGroupe,
  lireSecteur,
  lireVuesEnregistrees,
  MAX_VUES,
  mentionsPeriode,
  nbFiltresEvts,
  partDuJour,
  periodeBlocage,
  qsVue,
  resumeFiltres,
  retirerVue,
  saisieDeBlocage,
  segmentBande,
  seuilArchives,
} from "@/lib/planning-vues";

const cr = (ymd: string, de: string, a: string) => ({
  startAt: parisDateTimeToInstant(ymd, de) as Date,
  endAt: parisDateTimeToInstant(ymd, a) as Date,
});

describe("couleur", () => {
  it("lit le mode et choisit la couleur du liseré", () => {
    // Sans réglage, un créneau prend la couleur du statut de son dossier.
    expect(lireCouleur(undefined)).toBe("statut");
    expect(lireCouleur("espace")).toBe("espace");
    expect(lireCouleur("usager")).toBe("usager");
    expect(lireCouleur("x")).toBe("statut");
    const e = { status: "confirmee", typeUsager: "entreprise" };
    expect(couleurEvt("espace", e, { color: "#123456" })).toBe("#123456");
    expect(couleurEvt("statut", e, { color: "#123456" })).toBe("var(--emerald-text)");
    expect(couleurEvt("usager", e, undefined)).toBe("var(--sky-text)");
    expect(couleurEvt("usager", { status: "confirmee", typeUsager: null }, undefined)).toBe(
      "var(--amber-text)",
    );
    // Le fond reprend la teinte claire du liseré ; un espace n'en a pas.
    expect(fondEvt(couleurEvt("statut", e, { color: "#123456" }))).toBe("var(--emerald-dim)");
    expect(fondEvt(couleurEvt("usager", e, undefined))).toBe("var(--sky-dim)");
    expect(fondEvt(couleurEvt("espace", e, { color: "#123456" }))).toBeUndefined();
    expect(fondEvt(undefined)).toBeUndefined();
    expect(legende("espace")).toEqual([]);
    expect(legende("statut").map(([l]) => l)).toContain("Confirmée");
    // Un dossier terminé reste au planning : sa couleur a sa ligne de légende, une seule.
    expect(legende("statut").map(([l]) => l)).toContain("Terminée");
    // Les pointillés : les deux statuts dont la décision reste à prendre, et eux seuls.
    expect(
      legende("statut")
        .filter(([, , attente]) => attente)
        .map(([l]) => l),
    ).toEqual(["À traiter", "Complément demandé"]);
    expect(legende("statut").map(([l]) => l)).not.toContain("Archivée");
    expect(legende("usager").length).toBe(6);
  });
});

describe("vues enregistrées", () => {
  it("lit, ajoute, remplace, retire et réécrit sans toucher aux autres préférences", () => {
    expect(lireVuesEnregistrees(null)).toEqual([]);
    expect(lireVuesEnregistrees("{bad")).toEqual([]);
    const v1 = ajouterVue([], "Gymnases", "?site=2&vue=mois");
    expect(v1).toEqual([{ nom: "Gymnases", qs: "site=2&vue=mois" }]);
    const v2 = ajouterVue(v1 as never, "gymnases", "site=3");
    expect(v2).toEqual([{ nom: "gymnases", qs: "site=3" }]);
    expect(ajouterVue([], "  ", "x")).toContain("nom");
    const pleines = Array.from({ length: MAX_VUES }, (_, i) => ({ nom: `v${i}`, qs: "" }));
    expect(typeof ajouterVue(pleines, "encore", "")).toBe("string");
    const json = ecrireVuesEnregistrees('{"reservations.list":50}', v2 as never);
    expect(JSON.parse(json)).toEqual({
      "reservations.list": 50,
      planning_vues: [{ nom: "gymnases", qs: "site=3" }],
    });
    expect(lireVuesEnregistrees(json)).toEqual([{ nom: "gymnases", qs: "site=3" }]);
    expect(JSON.parse(ecrireVuesEnregistrees(json, retirerVue(v2 as never, "GYMNASES")))).toEqual({
      "reservations.list": 50,
    });
  });

  it("mémorise les filtres sans la date", () => {
    expect(
      qsVue(new URLSearchParams("date=2026-11-05&au=2026-11-20&site=2&espace=4&espace=5&couleur=")),
    ).toBe("site=2&espace=4&espace=5");
  });
});

describe("dépôt d'un créneau", () => {
  const e = { ...cr("2026-11-10", "18:00", "20:00"), espaceId: 3 };

  it("garde les heures sur une case jour, prend l'heure d'une case heure", () => {
    expect(deplacementDepuisDepot(e, { jour: "2026-11-12", espaceId: 3 })).toEqual({
      date: "2026-11-12",
      heure_debut: "18:00",
      heure_fin: "20:00",
    });
    expect(deplacementDepuisDepot(e, { jour: "2026-11-10", espaceId: 3, heure: "09:00" })).toEqual({
      date: "2026-11-10",
      heure_debut: "09:00",
      heure_fin: "11:00",
    });
    expect(deplacementDepuisDepot(e, { jour: "2026-11-10", espaceId: 3, heure: "23:00" })).toEqual({
      date: "2026-11-10",
      heure_debut: "23:00",
      heure_fin: "01:00",
    });
  });

  it("refuse un autre espace, une date invalide ou un dépôt sans effet", () => {
    expect(deplacementDepuisDepot(e, { jour: "2026-11-12", espaceId: 4 })).toBeNull();
    expect(deplacementDepuisDepot(e, { jour: "demain", espaceId: 3 })).toBeNull();
    expect(deplacementDepuisDepot(e, { jour: "2026-11-10", espaceId: 3 })).toBeNull();
    expect(
      deplacementDepuisDepot(e, { jour: "2026-11-10", espaceId: 3, heure: "18:00" }),
    ).toBeNull();
  });
});

describe("vue liste", () => {
  it("fond créneaux et blocages par ordre chronologique", () => {
    const l = lignesListe(
      [
        {
          id: 1,
          reservationId: 9,
          numero: "R9",
          titre: "AG",
          status: "confirmee",
          qui: "Club",
          espaceId: 2,
          ...cr("2026-11-10", "18:00", "20:00"),
        },
        {
          id: 2,
          reservationId: 8,
          numero: "R8",
          titre: "Cours",
          status: "a_traiter",
          qui: "",
          espaceId: 1,
          ...cr("2026-11-10", "09:00", "10:00"),
        },
      ],
      [{ id: 5, espaceId: 1, motif: null, ...cr("2026-11-10", "12:00", "14:00") }],
    );
    expect(l.map((x) => [x.cle, x.titre])).toEqual([
      ["c2", "Cours"],
      ["b5", "Indisponible"],
      ["c1", "AG"],
    ]);
  });
});

describe("filtres des créneaux", () => {
  const evts = [
    {
      status: "confirmee",
      typeUsager: "association",
      qui: "Judo Club Châtillon",
      titre: "Entraînement",
      numero: "R-2026-0001",
    },
    {
      status: "a_traiter",
      typeUsager: null,
      qui: "Léa Martin",
      titre: "Anniversaire",
      numero: "R-2026-0002",
    },
    {
      status: "acceptee",
      typeUsager: "entreprise",
      qui: "Atelier Dupré",
      titre: "Séminaire",
      numero: "R-2026-0003",
    },
  ];
  const tout = { statuts: [], types: [], q: "" };

  it("lit l'URL en écartant les valeurs inconnues", () => {
    expect(lireFiltresEvts({})).toEqual(tout);
    expect(
      lireFiltresEvts({ statut: ["confirmee", "annulee", "x"], type: "association", q: " judo " }),
    ).toEqual({ statuts: ["confirmee"], types: ["association"], q: "judo" });
    expect(lireFiltresEvts({ type: ["entreprise", "martien"] }).types).toEqual(["entreprise"]);
    expect(lireSecteur("sport")).toBe("sport");
    expect(lireSecteur(["salle", "sport"])).toBe("salle");
    expect(lireSecteur("piscine")).toBe("");
    expect(lireSecteur(undefined)).toBe("");
  });

  it("filtre par service du dossier", () => {
    expect(lireFiltresEvts({ service: ["2", "x", "0", "2"] }).services).toEqual([2]);
    expect(lireFiltresEvts({ service: "x" }).services).toBeUndefined();
    const evts = [
      { status: "confirmee", typeUsager: null, qui: "A", titre: "", numero: "1", serviceId: 2 },
      { status: "confirmee", typeUsager: null, qui: "B", titre: "", numero: "2", serviceId: 3 },
      { status: "confirmee", typeUsager: null, qui: "C", titre: "", numero: "3", serviceId: null },
    ];
    expect(filtrerEvts(evts, { ...tout, services: [2] }).map((e) => e.qui)).toEqual(["A"]);
    expect(filtrerEvts(evts, { ...tout, services: [] })).toHaveLength(3);
    expect(nbFiltresEvts({ ...tout, services: [2, 3] })).toBe(1);
    expect(resumeFiltres({ ...tout, services: [2, 9] }, "", [["2", "Vie associative"]])).toBe(
      "Service : Vie associative, n° 9",
    );
  });

  it("compte les filtres actifs", () => {
    expect(nbFiltresEvts(tout)).toBe(0);
    expect(nbFiltresEvts({ statuts: ["confirmee", "a_regler"], types: ["autre"], q: "a" })).toBe(3);
  });

  it("retient par statut, par type d'usager et par recherche", () => {
    expect(filtrerEvts(evts, tout)).toHaveLength(3);
    expect(filtrerEvts(evts, { ...tout, statuts: ["confirmee", "acceptee"] })).toHaveLength(2);
    // Sans organisation : un particulier.
    expect(filtrerEvts(evts, { ...tout, types: ["particulier"] }).map((e) => e.qui)).toEqual([
      "Léa Martin",
    ]);
    // Casse et accents ignorés ; tous les mots sont exigés ; le numéro et le titre comptent.
    expect(filtrerEvts(evts, { ...tout, q: "chatillon JUDO" })).toHaveLength(1);
    expect(filtrerEvts(evts, { ...tout, q: "judo seminaire" })).toHaveLength(0);
    expect(filtrerEvts(evts, { ...tout, q: "0003" })[0]?.qui).toBe("Atelier Dupré");
    expect(filtrerEvts(evts, { statuts: ["a_traiter"], types: ["association"], q: "" })).toEqual(
      [],
    );
  });

  it("résume les filtres en clair", () => {
    expect(resumeFiltres(tout)).toBe("");
    expect(
      resumeFiltres(
        { statuts: ["confirmee"], types: ["association", "entreprise"], q: "judo" },
        "sport",
      ),
    ).toBe(
      "Secteur : Sports · Statut : Confirmée · Usagers : Association, Entreprise · Recherche : « judo »",
    );
  });
});

describe("export", () => {
  it("met les lignes de la liste en clair, avec de vraies dates", () => {
    const lignes = lignesListe(
      [
        {
          id: 1,
          reservationId: 7,
          numero: "RES-1",
          titre: "Gala",
          status: "confirmee",
          qui: "Judo Club",
          typeUsager: "association",
          espaceId: 3,
          startAt: parisDateTimeToInstant("2026-11-21", "20:00") as Date,
          endAt: parisDateTimeToInstant("2026-11-22", "01:30") as Date,
        },
        {
          id: 2,
          reservationId: 8,
          numero: "RES-2",
          titre: "Anniversaire",
          status: "a_traiter",
          qui: "Léa Martin",
          espaceId: 3,
          startAt: parisDateTimeToInstant("2026-11-22", "14:00") as Date,
          endAt: parisDateTimeToInstant("2026-11-23", "00:00") as Date,
        },
      ],
      [{ id: 5, espaceId: 9, motif: null, ...cr("2026-11-23", "08:00", "12:00") }],
    );
    const x = lignesExport(lignes, new Map([[3, { name: "Salle des fêtes", site: "Mairie" }]]));
    expect(x[0]).toMatchObject({
      debut: "20:00",
      fin: "01:30",
      site: "Mairie",
      espace: "Salle des fêtes",
      dossier: "RES-1",
      typeUsager: "Association",
      statut: "Confirmée",
    });
    expect(x[0].date.toISOString()).toBe("2026-11-21T00:00:00.000Z");
    expect(x[0].jusquau?.toISOString()).toBe("2026-11-22T00:00:00.000Z");
    // Une fin à minuit pile reste sur le jour du créneau ; sans organisation, un particulier.
    expect(x[1].jusquau).toBeNull();
    expect(x[1].fin).toBe("00:00");
    expect(x[1].typeUsager).toBe("Particulier");
    // Un blocage, sur un espace hors de la sélection.
    expect(x[2]).toMatchObject({ statut: "Bloqué", objet: "Indisponible", espace: "", usager: "" });
  });
});

describe("export d'un blocage en journées entières", () => {
  it("n'écrit pas d'heure pour un jour pris en entier", () => {
    const bloc = (startAt: string, endAt: string) => ({
      id: 1,
      espaceId: 1,
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      motif: "Fermeture annuelle",
    });
    // Du 3 au 19 mars 2027, de minuit à minuit (heure de Paris, UTC+1).
    const [entier] = lignesExport(
      lignesListe([], [bloc("2027-03-02T23:00:00Z", "2027-03-19T23:00:00Z")]),
      new Map(),
    );
    expect(entier).toMatchObject({ debut: "", fin: "" });
    expect(entier.jusquau?.toISOString()).toBe("2027-03-19T00:00:00.000Z");
    // Premier jour à 14 h, dernier jour entier.
    const [mixte] = lignesExport(
      lignesListe([], [bloc("2027-03-03T13:00:00Z", "2027-03-19T23:00:00Z")]),
      new Map(),
    );
    expect(mixte).toMatchObject({ debut: "14:00", fin: "" });
  });
});

describe("regroupement des espaces", () => {
  const e = (id: number, siteId: number, site: string, secteur: string) => ({
    id,
    siteId,
    secteur,
    site: { name: site },
  });
  const espaces = [
    e(1, 1, "Maison Blanche", "salle"),
    e(2, 1, "Maison Blanche", "salle"),
    e(3, 7, "Gymnase les Sablons", "sport"),
    e(4, 2, "Gabriel Péri", "salle"),
    e(5, 7, "Gymnase les Sablons", "sport"),
  ];

  it("lit le mode", () => {
    expect(lireGroupe(undefined)).toBe("");
    expect(lireGroupe("site")).toBe("site");
    expect(lireGroupe("secteur")).toBe("secteur");
    expect(lireGroupe("x")).toBe("");
  });

  it("sans regroupement : un seul groupe sans titre, ordre conservé", () => {
    const g = grouperEspaces(espaces, "");
    expect(g).toHaveLength(1);
    expect(g[0].titre).toBe("");
    expect(g[0].espaces.map((x) => x.id)).toEqual([1, 2, 3, 4, 5]);
    expect(grouperEspaces([], "site")).toEqual([]);
  });

  it("par site : dans l'ordre d'apparition des sites, espaces réunis", () => {
    const g = grouperEspaces(espaces, "site");
    expect(g.map((x) => x.titre)).toEqual([
      "Maison Blanche",
      "Gymnase les Sablons",
      "Gabriel Péri",
    ]);
    expect(g[1].espaces.map((x) => x.id)).toEqual([3, 5]);
  });

  it("par secteur : salles puis sports, quel que soit l'ordre reçu", () => {
    const g = grouperEspaces([espaces[2], ...espaces], "secteur");
    expect(g.map((x) => x.titre)).toEqual(["Salles", "Sports"]);
    expect(g[0].espaces.map((x) => x.id)).toEqual([1, 2, 4]);
    // Un secteur inconnu du référentiel vient à la fin, sous son code.
    const h = grouperEspaces([e(9, 3, "Ailleurs", "autre"), ...espaces], "secteur");
    expect(h.map((x) => x.titre)).toEqual(["Salles", "Sports", "autre"]);
  });
});

describe("blocages longs", () => {
  const le = (j: string, h: string) => parisDateTimeToInstant(j, h) as Date;
  const travaux = { id: 1, startAt: le("2026-12-09", "08:00"), endAt: le("2027-01-08", "18:00") };
  const semaine = [
    "2026-12-14",
    "2026-12-15",
    "2026-12-16",
    "2026-12-17",
    "2026-12-18",
    "2026-12-19",
    "2026-12-20",
  ];

  it("un blocage de 24 h ou plus est long, une soirée qui passe minuit ne l'est pas", () => {
    expect(blocageLong(travaux)).toBe(true);
    expect(
      blocageLong({ startAt: le("2026-12-14", "00:00"), endAt: le("2026-12-15", "00:00") }),
    ).toBe(true);
    expect(
      blocageLong({ startAt: le("2026-12-14", "22:00"), endAt: le("2026-12-15", "02:00") }),
    ).toBe(false);
  });

  it("la bande traverse la semaine : texte sur le lundi, ni début ni fin", () => {
    expect(segmentBande(travaux, "2026-12-14", semaine)).toEqual({
      debut: false,
      fin: false,
      etiquette: true,
      jours: 7,
    });
    expect(segmentBande(travaux, "2026-12-16", semaine)?.etiquette).toBe(false);
  });

  it("premier et dernier jour : bords, et largeur du texte bornée à la rangée", () => {
    const debut = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"];
    expect(segmentBande(travaux, "2026-12-08", debut)).toBeNull();
    expect(segmentBande(travaux, "2026-12-09", debut)).toEqual({
      debut: true,
      fin: false,
      etiquette: true,
      jours: 3,
    });
    const fin = [
      "2027-01-04",
      "2027-01-05",
      "2027-01-06",
      "2027-01-07",
      "2027-01-08",
      "2027-01-09",
    ];
    expect(segmentBande(travaux, "2027-01-04", fin)?.jours).toBe(5);
    expect(segmentBande(travaux, "2027-01-08", fin)?.fin).toBe(true);
    expect(segmentBande(travaux, "2027-01-09", fin)).toBeNull();
  });

  it("une fin à minuit pile ne déborde pas sur le lendemain", () => {
    const b = { startAt: le("2026-12-14", "00:00"), endAt: le("2026-12-16", "00:00") };
    expect(segmentBande(b, "2026-12-15", semaine)?.fin).toBe(true);
    expect(segmentBande(b, "2026-12-16", semaine)).toBeNull();
  });

  const saisie = {
    du: "2026-12-14",
    au: "2026-12-16",
    heureDebut: "08:00",
    heureFin: "18:00",
    premierJourEntier: false,
    dernierJourEntier: false,
  };

  it("période saisie aux heures : du premier jour à l'heure de début au dernier à l'heure de fin", () => {
    expect(periodeBlocage(saisie)).toEqual({
      startAt: le("2026-12-14", "08:00"),
      endAt: le("2026-12-16", "18:00"),
    });
    // Sans date de fin : le même jour ; une fin avant le début désigne le lendemain.
    expect(periodeBlocage({ ...saisie, au: "", heureDebut: "20:00", heureFin: "02:00" })).toEqual({
      startAt: le("2026-12-14", "20:00"),
      endAt: le("2026-12-15", "02:00"),
    });
  });

  it("premier et dernier jour entiers : de minuit à minuit, dernier jour inclus", () => {
    const p = periodeBlocage({ ...saisie, premierJourEntier: true, dernierJourEntier: true });
    expect(p).toEqual({ startAt: le("2026-12-14", "00:00"), endAt: le("2026-12-17", "00:00") });
    expect(p ? enJourneesEntieres(p) : false).toBe(true);
    expect(enJourneesEntieres(travaux)).toBe(false);
    // Le dernier dimanche de mars n'a que 23 heures.
    const mars = periodeBlocage({
      ...saisie,
      du: "2027-03-28",
      au: "",
      premierJourEntier: true,
      dernierJourEntier: true,
    });
    expect(((mars?.endAt.getTime() ?? 0) - (mars?.startAt.getTime() ?? 0)) / 3_600_000).toBe(23);
  });

  it("une seule extrémité entière : l'autre garde son heure", () => {
    expect(periodeBlocage({ ...saisie, premierJourEntier: true })).toEqual({
      startAt: le("2026-12-14", "00:00"),
      endAt: le("2026-12-16", "18:00"),
    });
    expect(
      periodeBlocage({ ...saisie, au: "", heureDebut: "14:00", dernierJourEntier: true }),
    ).toEqual({
      startAt: le("2026-12-14", "14:00"),
      endAt: le("2026-12-15", "00:00"),
    });
  });

  it("un blocage posé redonne sa saisie, pour le modifier", () => {
    const cas = [
      saisie,
      { ...saisie, premierJourEntier: true, dernierJourEntier: true },
      { ...saisie, premierJourEntier: true },
      { ...saisie, au: "2026-12-14", heureDebut: "14:00", dernierJourEntier: true },
    ];
    for (const s of cas) {
      const p = periodeBlocage(s);
      if (!p) throw new Error("saisie refusée");
      const relue = saisieDeBlocage(p);
      expect(periodeBlocage(relue)).toEqual(p);
      expect([relue.du, relue.au, relue.premierJourEntier, relue.dernierJourEntier]).toEqual([
        s.du,
        s.au,
        s.premierJourEntier,
        s.dernierJourEntier,
      ]);
    }
    // Une soirée qui finit le lendemain : le dernier jour est le lendemain, à son heure.
    const soir = saisieDeBlocage({
      startAt: le("2026-12-14", "20:00"),
      endAt: le("2026-12-15", "02:00"),
    });
    expect([soir.du, soir.au, soir.heureDebut, soir.heureFin]).toEqual([
      "2026-12-14",
      "2026-12-15",
      "20:00",
      "02:00",
    ]);
  });

  it("saisie refusée : date absente, dernier jour avant le premier, heure manquante", () => {
    expect(periodeBlocage({ ...saisie, du: "" })).toBeNull();
    expect(periodeBlocage({ ...saisie, au: "2026-12-13" })).toBeNull();
    expect(periodeBlocage({ ...saisie, heureFin: "" })).toBeNull();
    expect(periodeBlocage({ ...saisie, heureFin: "", dernierJourEntier: true })).not.toBeNull();
  });

  it("deux bandes qui touchent un même jour prennent deux couloirs, la suivante reprend le premier", () => {
    const c = couloirsBlocages([
      travaux,
      { id: 2, startAt: le("2026-12-20", "08:00"), endAt: le("2026-12-23", "18:00") },
      { id: 3, startAt: le("2027-01-08", "20:00"), endAt: le("2027-01-12", "18:00") },
      { id: 4, startAt: le("2027-01-09", "08:00"), endAt: le("2027-01-12", "18:00") },
    ]);
    expect([c.get(1), c.get(2), c.get(3), c.get(4)]).toEqual([0, 1, 1, 0]);
  });
});

describe("partDuJour", () => {
  const inst = (ymd: string, h: string) => parisDateTimeToInstant(ymd, h) as Date;
  const i = (d: string, hd: string, f: string, hf: string) => ({
    startAt: inst(d, hd),
    endAt: inst(f, hf),
  });

  it("dans la journée : les heures, sans débordement", () => {
    expect(partDuJour(i("2026-12-13", "09:00", "2026-12-13", "18:00"), "2026-12-13")).toEqual({
      libelle: `9h00${ENTRE_HEURES}18h00`,
      avant: false,
      apres: false,
    });
  });

  it("une seule journée entière : « Toute la journée »", () => {
    expect(partDuJour(i("2026-12-13", "00:00", "2026-12-14", "00:00"), "2026-12-13")).toEqual({
      libelle: "Toute la journée",
      avant: false,
      apres: false,
    });
  });

  it("plusieurs jours, jour entier pris : la période", () => {
    const b = i("2026-12-09", "00:00", "2027-01-09", "00:00");
    expect(partDuJour(b, "2026-12-13")).toEqual({
      libelle: "du 09/12/2026 au 08/01/2027",
      avant: true,
      apres: true,
    });
    // Le premier et le dernier jour, pris en entier : même libellé, un seul côté déborde.
    expect(partDuJour(b, "2026-12-09")).toMatchObject({ avant: false, apres: true });
    expect(partDuJour(b, "2027-01-08")).toEqual({
      libelle: "du 09/12/2026 au 08/01/2027",
      avant: true,
      apres: false,
    });
  });

  it("commence ou finit dans la journée : l'heure du jour et la date de l'autre bout", () => {
    const b = i("2026-12-13", "14:00", "2026-12-15", "12:00");
    expect(partDuJour(b, "2026-12-13")).toEqual({
      libelle: "à partir de 14h00 · jusqu'au 15/12/2026",
      avant: false,
      apres: true,
    });
    expect(partDuJour(b, "2026-12-15")).toEqual({
      libelle: "depuis le 13/12/2026 · jusqu'à 12h00",
      avant: true,
      apres: false,
    });
    expect(partDuJour(b, "2026-12-14").libelle).toBe("du 13/12/2026 au 15/12/2026");
  });
});

describe("couvreJour", () => {
  const inst = (ymd: string, h: string) => parisDateTimeToInstant(ymd, h) as Date;

  it("vrai de minuit à minuit, ou au milieu d'une période plus longue", () => {
    const jour = { startAt: inst("2026-12-13", "00:00"), endAt: inst("2026-12-14", "00:00") };
    expect(couvreJour(jour, "2026-12-13")).toBe(true);
    const long = { startAt: inst("2026-12-09", "14:00"), endAt: inst("2026-12-20", "12:00") };
    expect(couvreJour(long, "2026-12-13")).toBe(true);
    // Le premier et le dernier jour ne sont pris qu'en partie.
    expect(couvreJour(long, "2026-12-09")).toBe(false);
    expect(couvreJour(long, "2026-12-20")).toBe(false);
  });

  it("faux pour quelques heures", () => {
    const b = { startAt: inst("2026-12-13", "09:00"), endAt: inst("2026-12-13", "18:00") };
    expect(couvreJour(b, "2026-12-13")).toBe(false);
  });
});

describe("seuilArchives", () => {
  it("recule du nombre d'années réglé", () => {
    expect(seuilArchives(3, new Date("2026-12-13T10:00:00Z"))?.toISOString()).toBe(
      "2023-12-13T10:00:00.000Z",
    );
  });

  it("aucun dossier archivé quand le réglage vaut 0", () => {
    expect(seuilArchives(0, new Date("2026-12-13T10:00:00Z"))).toBeNull();
  });
});

describe("blocagesAffiches", () => {
  const b = (id: number, espaceId: number, debut: string, fin: string) => ({
    id,
    espaceId,
    startAt: new Date(debut),
    endAt: new Date(fin),
  });
  const travaux = b(1, 7, "2026-12-13T23:00:00Z", "2026-12-31T22:59:00Z");
  const maintenance = b(2, 7, "2026-12-17T08:00:00Z", "2026-12-17T17:00:00Z");
  const peinture = b(3, 5, "2026-12-17T07:00:00Z", "2026-12-17T11:00:00Z");

  it("jour bloqué en entier : les autres blocages du même espace ne s'affichent pas", () => {
    expect(
      blocagesAffiches([travaux, maintenance, peinture], "2026-12-17").map((x) => x.id),
    ).toEqual([1, 3]);
  });
  it("jour bloqué en partie seulement : tout s'affiche", () => {
    // Le 31/12, les travaux s'arrêtent à 23h59 : le jour n'est pas pris en entier.
    const soir = b(4, 7, "2026-12-31T17:00:00Z", "2026-12-31T19:00:00Z");
    expect(blocagesAffiches([travaux, soir], "2026-12-31").map((x) => x.id)).toEqual([1, 4]);
    expect(blocagesAffiches([maintenance, peinture], "2026-12-17")).toHaveLength(2);
  });
});

describe("mentions de la période", () => {
  const feries = { "2027-01-01": "Jour de l'an" };
  const vacances = {
    "2026-12-28": "Vacances de Noël",
    "2026-12-29": "Vacances de Noël",
    "2027-01-01": "Vacances de Noël",
  };

  it("cite chaque férié puis chaque période de vacances une seule fois", () => {
    expect(mentionsPeriode(["2026-12-28", "2026-12-29", "2027-01-01"], feries, vacances)).toEqual([
      "Jour de l'an",
      "Vacances de Noël",
    ]);
    expect(mentionsPeriode(["2026-12-28"], feries, vacances)).toEqual(["Vacances de Noël"]);
  });

  it("ne dit rien d'une période ordinaire", () => {
    expect(mentionsPeriode(["2027-01-12", "2027-01-13"], feries, vacances)).toEqual([]);
  });
});
