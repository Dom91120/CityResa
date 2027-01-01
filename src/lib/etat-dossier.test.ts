import { describe, expect, it } from "vitest";
import { ACTIONS_ETAT_HISTORISEES, type DossierDate, etatDepuis } from "@/lib/etat-dossier";
import { parisDateTimeToInstant } from "@/lib/paris-time";

const t = (jour: string, hm = "10:00") => parisDateTimeToInstant(jour, hm) as Date;
const maintenant = t("2026-12-12", "15:00");

const dossier = (d: Partial<DossierDate>): DossierDate => ({
  status: "a_traiter",
  createdAt: t("2026-11-01"),
  decisionAt: null,
  signedAt: null,
  cancelledAt: null,
  ...d,
});

describe("etatDepuis", () => {
  it("date une demande à traiter de sa réception", () => {
    expect(etatDepuis(dossier({ createdAt: t("2026-12-10") }), maintenant)).toBe(
      "demande reçue il y a 2 j",
    );
    expect(etatDepuis(dossier({}), maintenant)).toBe("demande reçue le 01/11/2026");
  });

  it("date un complément demandé de sa dernière demande, lue dans l'historique", () => {
    const r = dossier({
      status: "en_traitement",
      histories: [
        { action: "Complément demandé", performedAt: t("2026-11-20") },
        { action: "Complément demandé", performedAt: t("2026-12-05") },
        { action: "Demande déposée", performedAt: t("2026-12-11") },
      ],
    });
    expect(etatDepuis(r, maintenant)).toBe("complément demandé le 05/12/2026");
  });

  it("date une acceptation ou un refus de la décision", () => {
    const decisionAt = t("2026-11-14");
    expect(etatDepuis(dossier({ status: "acceptee", decisionAt }), maintenant)).toBe(
      "acceptée le 14/11/2026",
    );
    expect(etatDepuis(dossier({ status: "refusee", decisionAt }), maintenant)).toBe(
      "refusée le 14/11/2026",
    );
  });

  it("date un dossier signé de la signature, à défaut de l'historique", () => {
    const histories = [{ action: "Signée", performedAt: t("2026-11-18") }];
    expect(
      etatDepuis(dossier({ status: "a_regler", signedAt: t("2026-11-16"), histories }), maintenant),
    ).toBe("signée le 16/11/2026");
    expect(etatDepuis(dossier({ status: "a_regler", histories }), maintenant)).toBe(
      "signée le 18/11/2026",
    );
  });

  it("date un dossier confirmé de sa confirmation, pas de son acceptation", () => {
    const r = dossier({
      status: "confirmee",
      decisionAt: t("2026-11-14"),
      histories: [{ action: "Confirmée", performedAt: t("2026-11-25") }],
    });
    expect(etatDepuis(r, maintenant)).toBe("confirmée le 25/11/2026");
    // Confirmée d'emblée (sans signature) : la décision vaut confirmation.
    expect(etatDepuis({ ...r, histories: [] }, maintenant)).toBe("confirmée le 14/11/2026");
  });

  it("date une annulation", () => {
    expect(
      etatDepuis(dossier({ status: "annulee", cancelledAt: t("2026-12-11", "09:00") }), maintenant),
    ).toBe("annulée hier");
  });

  it("retombe sur la réception quand la date de l'état manque", () => {
    expect(etatDepuis(dossier({ status: "en_traitement" }), maintenant)).toBe(
      "demande reçue le 01/11/2026",
    );
    expect(etatDepuis(dossier({ status: "annulee" }), maintenant)).toBe(
      "demande reçue le 01/11/2026",
    );
  });

  it("ne dit rien d'un dossier terminé ou archivé", () => {
    expect(etatDepuis(dossier({ status: "terminee" }), maintenant)).toBeNull();
    expect(etatDepuis(dossier({ status: "archivee" }), maintenant)).toBeNull();
  });
});

describe("ACTIONS_ETAT_HISTORISEES", () => {
  it("nomme les états dont la date vient de l'historique", () => {
    expect(ACTIONS_ETAT_HISTORISEES).toEqual(["Complément demandé", "Signée", "Confirmée"]);
  });
});

describe("attente du paiement sans signature (lot 3c bis)", () => {
  it("date de son acceptation un dossier qui attend son paiement sans convention signée", () => {
    expect(
      etatDepuis(
        dossier({ status: "a_regler", decisionAt: t("2026-12-10"), signedAt: null }),
        maintenant,
      ),
    ).toBe("acceptée il y a 2 j");
  });
});
