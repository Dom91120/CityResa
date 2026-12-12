import { describe, expect, it } from "vitest";
import {
  avancer,
  avecOnglet,
  cleParcours,
  ecrireParcours,
  estSaisie,
  lireParcours,
  suitLeParcours,
} from "@/lib/parcours";

/** Rejoue une suite d'arrivées [page, origine] et rend le dernier état. */
function suivre(etapes: [string, string | null][]) {
  let etat = { parcours: [] as string[], retour: null as string | null };
  for (const [page, origine] of etapes) etat = avancer(etat.parcours, page, origine);
  return etat;
}

describe("avancer", () => {
  it("ramène à la liste avec ses filtres", () => {
    const e = suivre([
      ["/reservations", null],
      ["/reservations?statut=a_traiter&page=2", "/reservations"],
      ["/reservations/4", "/reservations?statut=a_traiter&page=2"],
    ]);
    expect(e.retour).toBe("/reservations?statut=a_traiter&page=2");
  });

  it("garde l'origine après une action qui recharge la fiche", () => {
    const e = suivre([
      ["/planning?vue=jour&date=2026-12-05", null],
      ["/reservations/4", "/planning?vue=jour&date=2026-12-05"],
      // POST /reservations/4/accepter puis redirection : le référent est la fiche elle-même.
      ["/reservations/4", "/reservations/4"],
    ]);
    expect(e.retour).toBe("/planning?vue=jour&date=2026-12-05");
  });

  it("revient de la modification à la fiche, puis de la fiche à la liste", () => {
    const etapes: [string, string | null][] = [
      ["/sites?etat=actifs", null],
      ["/sites/1", "/sites?etat=actifs"],
      ["/sites/1/modifier", "/sites/1"],
    ];
    expect(suivre(etapes).retour).toBe("/sites/1");
    const apres = suivre([...etapes, ["/sites/1", "/sites/1/modifier"]]);
    expect(apres.retour).toBe("/sites?etat=actifs");
    expect(apres.parcours).toEqual(["/sites?etat=actifs", "/sites/1"]);
  });

  it("ne ramène jamais à un formulaire : la fiche créée ramène à la liste", () => {
    const e = suivre([
      ["/sites", null],
      ["/sites/nouveau", "/sites"],
      ["/sites/14", "/sites/nouveau"],
    ]);
    expect(e.retour).toBe("/sites");
    expect(e.parcours).toEqual(["/sites", "/sites/14"]);
  });

  it("suit un chemin transverse : dossier, usager, autre dossier", () => {
    const e = suivre([
      ["/reservations", null],
      ["/reservations/4", "/reservations"],
      ["/usagers/44", "/reservations/4"],
    ]);
    expect(e.retour).toBe("/reservations/4");
    expect(avancer(e.parcours, "/reservations/25", "/usagers/44").retour).toBe("/usagers/44");
  });

  it("repart de l'origine quand elle n'est pas dans le parcours (autre onglet, lien direct)", () => {
    const e = avancer(["/sites", "/sites/1"], "/paiements/8", "/paiements?statut=a_payer");
    expect(e.parcours).toEqual(["/paiements?statut=a_payer", "/paiements/8"]);
    expect(e.retour).toBe("/paiements?statut=a_payer");
  });

  it("sans origine connue, laisse la destination par défaut", () => {
    expect(avancer(["/sites", "/sites/1"], "/paiements/8", null)).toEqual({
      parcours: ["/paiements/8"],
      retour: null,
    });
  });

  it("raccourcit le parcours quand on revient en arrière puis repart ailleurs", () => {
    const e = suivre([
      ["/usagers", null],
      ["/usagers/11", "/usagers"],
      ["/reservations/2", "/usagers/11"],
      // Bouton Précédent du navigateur jusqu'à l'usager, puis une facture.
      ["/paiements/8", "/usagers/11"],
    ]);
    expect(e.parcours).toEqual(["/usagers", "/usagers/11", "/paiements/8"]);
  });

  it("tient les fiches d'un dossier de subvention pour un seul écran", () => {
    const e = suivre([
      ["/subventions/5", null],
      ["/subventions/5/dossier/budget", "/subventions/5"],
      ["/subventions/5/dossier/pieces", "/subventions/5/dossier/budget"],
    ]);
    expect(e.retour).toBe("/subventions/5");
  });

  it("écarte une adresse qui sort du site", () => {
    expect(avancer([], "/sites/1", "//ailleurs.example/x").retour).toBeNull();
  });

  it("oublie les écrans les plus anciens", () => {
    const etapes: [string, string | null][] = [];
    for (let i = 1; i <= 14; i++)
      etapes.push([`/usagers/${i}`, i > 1 ? `/usagers/${i - 1}` : null]);
    const e = suivre(etapes);
    expect(e.parcours).toHaveLength(10);
    expect(e.retour).toBe("/usagers/13");
  });
});

describe("cleParcours, estSaisie, suitLeParcours", () => {
  it("ignore la requête et la barre finale", () => {
    expect(cleParcours("/reservations/?statut=x#haut")).toBe("/reservations");
    expect(cleParcours("/")).toBe("/");
  });

  it("reconnaît les écrans de saisie", () => {
    expect(estSaisie("/reservations/nouvelle?espace=7")).toBe(true);
    expect(estSaisie("/reservations/4/creneaux/49/modifier")).toBe(true);
    expect(estSaisie("/reservations/4")).toBe(false);
  });

  it("laisse de côté les fichiers, les envois et les écrans d'accès", () => {
    expect(suitLeParcours("/documents/14/thumb")).toBe(false);
    expect(suitLeParcours("/api/auth/session")).toBe(false);
    expect(suitLeParcours("/connexion")).toBe(false);
    expect(suitLeParcours("/portail/mes-reservations/4")).toBe(true);
    expect(suitLeParcours("/")).toBe(true);
  });
});

describe("lireParcours, ecrireParcours", () => {
  it("fait l'aller-retour", () => {
    const pile = ["/reservations?statut=a_traiter&q=d%C3%A9part", "/reservations/17"];
    expect(lireParcours(ecrireParcours(pile))).toEqual(pile);
  });

  it("ne reprend que des adresses internes", () => {
    expect(lireParcours("/sites //ailleurs.example https://x.example /sites/1")).toEqual([
      "/sites",
      "/sites/1",
    ]);
    expect(lireParcours(undefined)).toEqual([]);
  });

  it("laisse tomber les plus anciens écrans d'un cookie trop long", () => {
    const longue = (n: number) => `/reservations?q=${"a".repeat(590)}${n}`;
    const ecrit = ecrireParcours([1, 2, 3, 4, 5, 6, 7].map(longue));
    expect(encodeURIComponent(ecrit).length).toBeLessThanOrEqual(3000);
    expect(ecrit.endsWith(longue(7))).toBe(true);
  });
});

describe("avecOnglet", () => {
  it("ajoute l'onglet noté par la fiche que l'on quitte", () => {
    expect(avecOnglet("/espaces/7", "/espaces/7#indisponibilites")).toBe(
      "/espaces/7#indisponibilites",
    );
    expect(avecOnglet("/espaces/7?x=1", "/espaces/7#tarifs")).toBe("/espaces/7?x=1#tarifs");
  });

  it("ignore l'onglet d'un autre écran, une ancre douteuse ou une origine qui en porte déjà une", () => {
    expect(avecOnglet("/espaces/8", "/espaces/7#tarifs")).toBe("/espaces/8");
    expect(avecOnglet("/espaces/7", "/espaces/7#a b")).toBe("/espaces/7");
    expect(avecOnglet("/espaces/7", "/espaces/7")).toBe("/espaces/7");
    expect(avecOnglet("/espaces/7#photos", "/espaces/7#tarifs")).toBe("/espaces/7#photos");
    expect(avecOnglet(null, "/espaces/7#tarifs")).toBeNull();
  });

  it("le retour d'un écran ouvert depuis un onglet y ramène", () => {
    const origine = avecOnglet("/espaces/7", "/espaces/7#indisponibilites");
    const e = avancer(["/espaces", "/espaces/7"], "/planning/blocage/3", origine);
    expect(e.retour).toBe("/espaces/7#indisponibilites");
  });
});
