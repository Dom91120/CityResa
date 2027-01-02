import { describe, expect, it } from "vitest";
import {
  acompteAttendu,
  ETAPES,
  etapeDe,
  etapesFrise,
  issueDossier,
  paiementAttendu,
  pastilleControle,
  RESERVATION_STATUS,
  SANS_SUIVI,
  type Suivi,
  statutAgent,
  statutEtAttente,
  statutPlanning,
  statutUsager,
} from "@/lib/constantes";

const SIGN: Suivi = { signature: true, paiements: false };
const TOUT: Suivi = { signature: true, paiements: true };
const PAYANT = { montantTtc: 300, acompte: 90 };
const GRATUIT = { montantTtc: 0, acompte: 0 };

describe("statutUsager", () => {
  it("dit « À l'étude » là où l'agent lit « À traiter »", () => {
    expect(statutUsager("a_traiter", SIGN).label).toBe("À l'étude");
    expect(statutUsager("a_traiter", SANS_SUIVI).label).toBe("À l'étude");
  });

  it("dit « À signer » pour un dossier accepté, si la signature est suivie", () => {
    expect(statutUsager("acceptee", SIGN).label).toBe("À signer");
    expect(statutUsager("acceptee", SANS_SUIVI).label).toBe("Acceptée");
  });

  it("dit « Complément à fournir » là où l'agent lit « Complément demandé »", () => {
    expect(RESERVATION_STATUS.en_traitement.label).toBe("Complément demandé");
    expect(statutUsager("en_traitement", SIGN).label).toBe("Complément à fournir");
    expect(statutUsager("en_traitement", SANS_SUIVI).label).toBe("Complément à fournir");
  });

  it("dit « À régler » pour un dossier signé qui attend un règlement", () => {
    expect(statutUsager("a_regler", TOUT, PAYANT).label).toBe("À régler");
    expect(statutUsager("a_regler", TOUT, GRATUIT)).toBe(RESERVATION_STATUS.a_regler);
    expect(statutUsager("a_regler", SIGN, PAYANT)).toBe(RESERVATION_STATUS.a_regler);
  });

  it("garde le mot du statut pour les autres", () => {
    for (const s of ["confirmee", "terminee", "refusee"] as const)
      expect(statutUsager(s, TOUT, PAYANT)).toBe(RESERVATION_STATUS[s]);
  });
});

describe("statutAgent", () => {
  it("dit « À signer », comme le portail, pour un dossier accepté, si la signature est suivie", () => {
    const s = statutAgent("acceptee", SIGN);
    expect(s.label).toBe("À signer");
    expect(s.label).toBe(statutUsager("acceptee", SIGN).label);
    expect(s.teinte).toBe(RESERVATION_STATUS.acceptee.teinte);
  });

  it("garde « Acceptée » sans module de signature, et le mot des autres statuts", () => {
    expect(statutAgent("acceptee", SANS_SUIVI)).toBe(RESERVATION_STATUS.acceptee);
    for (const s of ["a_traiter", "en_traitement", "confirmee"] as const)
      expect(statutAgent(s, TOUT, PAYANT)).toBe(RESERVATION_STATUS[s]);
  });

  it("dit « Paiement attendu » pour un dossier signé qui attend son acompte ou la totalité", () => {
    const s = statutAgent("a_regler", TOUT, PAYANT);
    expect(s.label).toBe("Paiement attendu");
    expect(s.teinte).toBe(RESERVATION_STATUS.a_regler.teinte);
    expect(statutAgent("a_regler", TOUT, { montantTtc: 300, acompte: 300 }).label).toBe(
      "Paiement attendu",
    );
  });

  it("garde « Signée » quand rien n'est attendu : dossier gratuit, sans acompte, paiements non suivis", () => {
    expect(statutAgent("a_regler", TOUT, GRATUIT)).toBe(RESERVATION_STATUS.a_regler);
    expect(statutAgent("a_regler", TOUT, { montantTtc: 300, acompte: 0 })).toBe(
      RESERVATION_STATUS.a_regler,
    );
    expect(statutAgent("a_regler", SIGN, PAYANT)).toBe(RESERVATION_STATUS.a_regler);
  });

  it("sans dossier sous la main (filtre, légende), s'en remet au module Paiements", () => {
    expect(statutAgent("a_regler", TOUT).label).toBe("Paiement attendu");
    expect(statutAgent("a_regler", SIGN).label).toBe("Signée");
    expect(paiementAttendu(TOUT)).toBe(true);
    expect(paiementAttendu(TOUT, GRATUIT)).toBe(false);
  });

  it("ne touche pas au mot de la décision", () => {
    expect(RESERVATION_STATUS.acceptee.label).toBe("Acceptée");
  });
});

describe("etapesFrise", () => {
  it("garde les quatre étapes sans acompte", () => {
    expect(etapesFrise(false)).toBe(ETAPES);
  });

  it("intercale « Acompte » avant la confirmation quand un acompte est attendu", () => {
    const e = etapesFrise(true);
    expect(e.map((x) => x.label)).toEqual([
      "Demande",
      "Signature",
      "Acompte",
      "Confirmée",
      "Terminée",
    ]);
    expect(e.find((x) => x.statuts.includes("a_regler"))?.cle).toBe("acompte");
    expect(e.find((x) => x.statuts.includes("confirmee"))?.cle).toBe("confirmation");
  });

  it("place chaque statut du parcours sur une seule étape", () => {
    for (const acompte of [false, true]) {
      const statuts = etapesFrise(acompte).flatMap((x) => x.statuts);
      expect(new Set(statuts).size).toBe(statuts.length);
      expect(statuts).toContain("a_regler");
    }
  });
});

describe("acompteAttendu", () => {
  it("demande le module Paiements, un dossier payant et un acompte", () => {
    expect(acompteAttendu({ montantTtc: 200, acompte: 60 }, true)).toBe(true);
    expect(acompteAttendu({ montantTtc: 200, acompte: 60 }, false)).toBe(false);
    expect(acompteAttendu({ montantTtc: 200, acompte: 0 }, true)).toBe(false);
    expect(acompteAttendu({ montantTtc: 0, acompte: 60 }, true)).toBe(false);
  });
});

describe("issueDossier", () => {
  it("rend le statut d'un dossier vivant", () => {
    expect(issueDossier({ status: "confirmee", refusalReason: "x" })).toBe("confirmee");
  });
  it("retrouve l'issue d'un dossier archivé", () => {
    expect(issueDossier({ status: "archivee", cancelledAt: new Date() })).toBe("annulee");
    expect(issueDossier({ status: "archivee", refusalReason: "Salle indisponible" })).toBe(
      "refusee",
    );
    expect(issueDossier({ status: "archivee" })).toBe("archivee");
  });
});

describe("statutPlanning", () => {
  it("garde les dossiers en cours et terminés, sous leur statut", () => {
    expect(statutPlanning("a_traiter")).toBe("a_traiter");
    expect(statutPlanning("confirmee")).toBe("confirmee");
    expect(statutPlanning("terminee")).toBe("terminee");
  });

  it("lit un dossier archivé comme terminé et écarte les refusés et annulés", () => {
    expect(statutPlanning("archivee")).toBe("terminee");
    expect(statutPlanning("refusee")).toBeNull();
    expect(statutPlanning("annulee")).toBeNull();
  });
});

describe("etapeDe", () => {
  it("situe chaque statut sur la frise", () => {
    expect(etapeDe("a_traiter", false)).toBe("Demande");
    expect(etapeDe("en_traitement", false)).toBe("Demande");
    expect(etapeDe("acceptee", false)).toBe("Signature");
    expect(etapeDe("confirmee", true)).toBe("Confirmée");
    expect(etapeDe("terminee", false)).toBe("Terminée");
  });

  it("met un dossier signé à l'étape Acompte s'il en attend un, sinon à Confirmée", () => {
    expect(etapeDe("a_regler", true)).toBe("Acompte");
    expect(etapeDe("a_regler", false)).toBe("Confirmée");
  });

  it("ne dit rien hors parcours ni pour un dossier archivé", () => {
    expect(etapeDe("refusee", false)).toBeNull();
    expect(etapeDe("annulee", false)).toBeNull();
    expect(etapeDe("archivee", false)).toBeNull();
  });
});

describe("suiteUnite", () => {
  it("écrit l'unité à la suite d'un prix, en forme courte", async () => {
    const { suiteUnite } = await import("./constantes");
    expect(`35 €${suiteUnite("heure")}`).toBe("35 € · /heure");
    expect(`3 €${suiteUnite("unite")}`).toBe("3 € · /unité");
    expect(`40 €${suiteUnite("jour")}`).toBe("40 € · /unité /jour");
  });
  it("garde le forfait à part, et une unité inconnue telle quelle", async () => {
    const { suiteUnite } = await import("./constantes");
    expect(`80 €${suiteUnite("forfait")}`).toBe("80 € · Forfait");
    expect(suiteUnite("autre")).toBe(" · autre");
  });
});

describe("statutEtAttente", () => {
  it("lit un complément demandé en « À traiter » suivi de l'attente, en bleu", () => {
    expect(statutEtAttente("en_traitement")).toEqual({
      affiche: "a_traiter",
      attente: {
        label: "Complément",
        aide: "Complément demandé à l'usager.",
        teinte: "azur",
      },
    });
  });
  it("date la demande quand le jour est connu", () => {
    expect(statutEtAttente("en_traitement", "28/12/2026").attente?.aide).toBe(
      "Complément demandé à l'usager le 28/12/2026.",
    );
  });
  it("laisse les autres statuts tels quels", () => {
    for (const s of ["a_traiter", "acceptee", "confirmee", "refusee"] as const)
      expect(statutEtAttente(s)).toEqual({ affiche: s, attente: null });
  });
});

describe("pastilleControle", () => {
  it("ne pose rien sans contrôle en attente", () => {
    expect(pastilleControle([])).toBeNull();
  });
  it("dit la nature du contrôle, son libellé restant à l'infobulle", () => {
    expect(pastilleControle([{ libelle: "Visa refus", nature: "visa" }])).toEqual({
      label: "Visa",
      icone: "stamp",
      aide: "Visa refus demandé.",
    });
    expect(
      pastilleControle([
        {
          libelle: "Visa refus",
          nature: "visa",
          intervenant: "Élu · Sports",
          le: "30/12/2026",
        },
      ])?.aide,
    ).toBe("Visa refus demandé le 30/12/2026 à : Élu · Sports.");
  });
  it("accorde une relecture et compte les autres contrôles", () => {
    const s = pastilleControle([
      { libelle: "Relecture de la Communication", nature: "relecture" },
      { libelle: "Avis du service", nature: "avis" },
    ]);
    expect(s?.label).toBe("Relecture (+1)");
    expect(s?.icone).toBe("eye");
    expect(s?.aide).toBe("Relecture de la Communication demandée. Avis du service demandé.");
  });
});

describe("dossier qui attend son paiement sans convention signée (lot 3c bis)", () => {
  const suivi = { signature: true, paiements: true };
  const paye = { montantTtc: 100, acompte: 30 };
  it("retire l'étape « Signature » d'un parcours qui ne fait pas signer", () => {
    expect(etapesFrise(true, true).map((e) => e.label)).toEqual([
      "Demande",
      "Acompte",
      "Confirmée",
      "Terminée",
    ]);
    expect(etapesFrise(false, true).map((e) => e.label)).toEqual([
      "Demande",
      "Confirmée",
      "Terminée",
    ]);
  });
  it("ne parle pas de convention signée à l'agent", () => {
    const s = statutAgent("a_regler", suivi, { ...paye, signedAt: null });
    expect(s.label).toBe("Paiement attendu");
    expect(s.aide).toMatch(/^Demande acceptée/);
    expect(statutAgent("a_regler", suivi, { ...paye, signedAt: new Date() }).aide).toMatch(
      /^Convention signée/,
    );
    expect(statutAgent("a_regler", suivi, paye).aide).toMatch(/^Convention signée/);
  });
  it("ni à l'usager", () => {
    const s = statutUsager("a_regler", suivi, { ...paye, signedAt: null });
    expect(s.label).toBe("À régler");
    expect(s.aide).toMatch(/^Demande acceptée/);
  });
});
