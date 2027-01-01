import { describe, expect, it } from "vitest";
import {
  type DossierFacture,
  dejaFacture,
  ecartFacturation,
  mentionAcompte,
  montantsFiges,
  paieDAvance,
  piecesDeDepart,
  resteAFacturer,
  soldeAEmettre,
  soldeNonFacture,
  tauxGeneralAcompte,
} from "@/lib/facturation";

const dossier = (d: Partial<DossierFacture> = {}): DossierFacture => ({
  status: "a_regler",
  montantTtc: 400,
  acompte: 120,
  caution: 300,
  cautionStatus: "attendue",
  gratuit: false,
  factures: [],
  ...d,
});
const f = (type: string, montantTtc: number, status = "a_payer") => ({ type, montantTtc, status });

describe("paiement d'avance", () => {
  it("le taux général passe à 100 %", () => {
    expect(tauxGeneralAcompte(true, 30)).toBe(100);
    expect(tauxGeneralAcompte(false, 30)).toBe(30);
  });
  it("un acompte qui couvre le total est un paiement d'avance", () => {
    expect(paieDAvance({ montantTtc: 400, acompte: 400 })).toBe(true);
    expect(paieDAvance({ montantTtc: 400, acompte: 120 })).toBe(false);
    expect(paieDAvance({ montantTtc: 0, acompte: 0 })).toBe(false);
    expect(mentionAcompte(400, 400)).toBe("payable d'avance, à la signature");
    expect(mentionAcompte(400, 120)).toBe("dont acompte à la signature");
  });
  it("sans convention à signer, l'acompte est dû à l'acceptation", () => {
    expect(mentionAcompte(400, 120, false)).toBe("dont acompte à l'acceptation");
    expect(mentionAcompte(400, 400, false)).toBe("payable d'avance, à l'acceptation");
  });
  it("ne dit pas le moment quand on ne peut pas l'affirmer", () => {
    expect(mentionAcompte(400, 120, null)).toBe("dont acompte");
    expect(mentionAcompte(400, 400, null)).toBe("payable d'avance");
  });
});

describe("piecesDeDepart", () => {
  it("acompte et caution ensemble ; la totalité si l'usager paie d'avance", () => {
    expect(piecesDeDepart(dossier())).toEqual(["acompte", "caution"]);
    expect(piecesDeDepart(dossier({ acompte: 400 }))).toEqual(["totale", "caution"]);
  });
  it("sans acompte, seule la caution part : la redevance attend le solde", () => {
    expect(piecesDeDepart(dossier({ acompte: 0 }))).toEqual(["caution"]);
    expect(piecesDeDepart(dossier({ acompte: 0, caution: 0 }))).toEqual([]);
  });
  it("rien de ce qui est déjà émis ou reçu ne repart", () => {
    expect(piecesDeDepart(dossier({ factures: [f("acompte", 120)] }))).toEqual(["caution"]);
    expect(piecesDeDepart(dossier({ factures: [f("caution", 300)] }))).toEqual(["acompte"]);
    expect(piecesDeDepart(dossier({ cautionStatus: "encaissee" }))).toEqual(["acompte"]);
    expect(piecesDeDepart(dossier({ factures: [f("acompte", 120, "annulee")] }))).toEqual([
      "acompte",
      "caution",
    ]);
  });
  it("un dossier gratuit ne facture que sa caution", () => {
    expect(piecesDeDepart(dossier({ gratuit: true, montantTtc: 0, acompte: 0 }))).toEqual([
      "caution",
    ]);
  });
});

describe("reste à facturer", () => {
  it("le total moins les pièces de redevance, avoirs déduits ; ni caution ni frais", () => {
    const r = dossier({
      factures: [f("acompte", 120), f("caution", 300), f("frais", 50), f("avoir", 20)],
    });
    expect(dejaFacture(r)).toBe(100);
    expect(resteAFacturer(r)).toBe(300);
    // Un avoir d'annulation ne se déduit pas : la facture annulée est déjà sortie du compte.
    const annule = dossier({
      factures: [
        f("acompte", 120, "annulee"),
        { ...f("avoir", 120, "imputee"), origineId: 1 },
        f("acompte", 120),
      ],
    });
    expect(dejaFacture(annule)).toBe(120);
    expect(resteAFacturer(dossier({ gratuit: true }))).toBe(0);
  });
});

describe("soldeAEmettre", () => {
  const debut = new Date("2027-03-20T14:00:00Z");
  const r = (d: Partial<DossierFacture> = {}) => ({
    ...dossier({ status: "confirmee", factures: [f("acompte", 120, "payee")], ...d }),
    startAt: debut,
  });
  const avant = { moment: "avant" as const, jours: 7 };
  it("quelques jours avant l'événement, pas plus tôt", () => {
    expect(soldeAEmettre(r(), avant, new Date("2027-03-12T10:00:00Z"))).toBe(false);
    expect(soldeAEmettre(r(), avant, new Date("2027-03-14T10:00:00Z"))).toBe(true);
  });
  it("réglé sur la clôture, il attend que le dossier soit terminé", () => {
    const fin = { moment: "terminee" as const, jours: 7 };
    expect(soldeAEmettre(r(), fin, new Date("2027-03-19T10:00:00Z"))).toBe(false);
    expect(soldeAEmettre(r({ status: "terminee" }), fin, new Date("2027-03-21T10:00:00Z"))).toBe(
      true,
    );
  });
  it("un dossier terminé sans solde le reçoit quel que soit le réglage", () => {
    expect(soldeAEmettre(r({ status: "terminee" }), avant, new Date("2027-03-21T10:00:00Z"))).toBe(
      true,
    );
  });
  it("rien si le solde ou la totalité est émis, ou s'il ne reste rien", () => {
    const now = new Date("2027-03-19T10:00:00Z");
    expect(soldeAEmettre(r({ factures: [f("acompte", 120), f("solde", 280)] }), avant, now)).toBe(
      false,
    );
    expect(soldeAEmettre(r({ factures: [f("totale", 400)] }), avant, now)).toBe(false);
    expect(soldeAEmettre(r({ gratuit: true }), avant, now)).toBe(false);
    expect(soldeAEmettre(r({ status: "a_regler" }), avant, now)).toBe(false);
  });
  it("soldeNonFacture retient l'archivage", () => {
    expect(soldeNonFacture(dossier({ factures: [f("acompte", 120)] }))).toBe(true);
    expect(soldeNonFacture(dossier({ factures: [f("acompte", 120), f("solde", 280)] }))).toBe(
      false,
    );
  });
});

describe("ecartFacturation", () => {
  const complet = [f("acompte", 120, "payee"), f("solde", 280)];
  it("aucun écart tant que tout concorde", () => {
    expect(ecartFacturation(dossier({ status: "confirmee", factures: complet }))).toBe(0);
  });
  it("une hausse après le solde appelle un complément", () => {
    expect(
      ecartFacturation(dossier({ status: "confirmee", montantTtc: 450, factures: complet })),
    ).toBe(50);
    expect(
      ecartFacturation(
        dossier({
          status: "confirmee",
          montantTtc: 450,
          factures: [...complet, f("complement", 50)],
        }),
      ),
    ).toBe(0);
  });
  it("une hausse avant le solde n'est pas un écart : le solde l'absorbe", () => {
    expect(
      ecartFacturation(
        dossier({ status: "confirmee", montantTtc: 450, factures: [f("acompte", 120)] }),
      ),
    ).toBe(0);
  });
  it("une baisse appelle un avoir, même avant le solde", () => {
    expect(
      ecartFacturation(dossier({ status: "confirmee", montantTtc: 350, factures: complet })),
    ).toBe(-50);
    expect(
      ecartFacturation(
        dossier({ status: "confirmee", montantTtc: 100, factures: [f("acompte", 120)] }),
      ),
    ).toBe(-20);
    expect(
      ecartFacturation(
        dossier({ status: "confirmee", montantTtc: 350, factures: [...complet, f("avoir", 50)] }),
      ),
    ).toBe(0);
  });
  it("rien hors d'un dossier acquis", () => {
    expect(
      ecartFacturation(dossier({ status: "annulee", montantTtc: 350, factures: complet })),
    ).toBe(0);
  });
});

describe("montantsFiges", () => {
  it("fige les montants d'un dossier refusé ou annulé seulement", () => {
    expect(montantsFiges("annulee")).toBe(true);
    expect(montantsFiges("refusee")).toBe(true);
    expect(montantsFiges("confirmee")).toBe(false);
    expect(montantsFiges("terminee")).toBe(false);
  });
});
