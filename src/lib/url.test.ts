import { describe, expect, it } from "vitest";
import { nomRetour } from "@/lib/navigation";
import { avecRetour, cheminInterne, emplacementAscii, libelleRetour } from "@/lib/url";

describe("emplacementAscii", () => {
  it("encode les accents et les espaces en UTF-8 sans toucher au reste", () => {
    expect(emplacementAscii("/portail/reserver/x?date=2026-12-12&title=Entraînement d'été")).toBe(
      "/portail/reserver/x?date=2026-12-12&title=Entra%C3%AEnement%20d'%C3%A9t%C3%A9",
    );
  });

  it("laisse intact un chemin déjà encodé", () => {
    const deja = "/connexion?next=%2Fportail%2Freserver%3Ftitle%3DEntra%C3%AEnement";
    expect(emplacementAscii(deja)).toBe(deja);
    expect(emplacementAscii("/reservations/12#documents")).toBe("/reservations/12#documents");
  });
});

describe("adresse de retour", () => {
  it("n'accepte qu'un chemin de l'application", () => {
    expect(cheminInterne("/planning?vue=mois&date=2026-12-01")).toBe(
      "/planning?vue=mois&date=2026-12-01",
    );
    expect(cheminInterne("//exemple.fr/planning")).toBeNull();
    expect(cheminInterne("https://exemple.fr/")).toBeNull();
    expect(cheminInterne("/\\exemple.fr")).toBeNull();
    expect(cheminInterne("/planning\n")).toBeNull();
    expect(cheminInterne("planning")).toBeNull();
    expect(cheminInterne("")).toBeNull();
    expect(cheminInterne(undefined)).toBeNull();
  });

  it("ajoute le retour avant l'ancre, encodé", () => {
    expect(avecRetour("/espaces/3#indisponibilites", "/planning?vue=mois&site=1")).toBe(
      "/espaces/3?retour=%2Fplanning%3Fvue%3Dmois%26site%3D1#indisponibilites",
    );
    expect(avecRetour("/reservations/7?onglet=x", "/planning")).toBe(
      "/reservations/7?onglet=x&retour=%2Fplanning",
    );
    expect(avecRetour("/reservations/7", undefined)).toBe("/reservations/7");
  });

  it("nomme l'endroit où la flèche ramène", () => {
    expect(libelleRetour("/planning?vue=mois")).toBe("Retour au planning");
    expect(libelleRetour("/planning/semaine-type?saison=2")).toBe("Retour à la semaine type");
    expect(libelleRetour("/personnel/personnes/4")).toBe("Retour à la fiche de la personne");
    expect(libelleRetour("/personnel/personnes")).toBe("Retour");
    expect(libelleRetour("/personnel?vue=jour")).toBe("Retour au planning de service");
    expect(libelleRetour("/personnel")).toBe("Retour au planning de service");
    expect(libelleRetour("/espaces")).toBe("Retour");
    expect(libelleRetour("/plannings")).toBe("Retour");
  });

  it("nomme la rubrique du fil d'Ariane", () => {
    expect(nomRetour("/reservations?statut=confirmee")).toBe("Réservations");
    expect(nomRetour("/planning/semaine-type?saison=2")).toBe("Semaine type");
    expect(nomRetour("/personnel/personnes/4")).toBe("Fiche de la personne");
    expect(nomRetour("/personnel?vue=jour")).toBe("Planning de service");
    expect(nomRetour("/portail/mes-reservations")).toBe("Mes réservations");
    expect(nomRetour("/usagers/12#documents")).toBe("Usager");
    expect(nomRetour("/reservations/4?onglet=x")).toBe("Dossier");
    expect(nomRetour("/")).toBe("Tableau de bord");
    expect(nomRetour("/recherche?q=Dupont")).toBe("Recherche");
    expect(nomRetour("/reservations/4/modifier")).toBe("Retour");
  });
});
