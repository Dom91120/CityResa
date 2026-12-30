import { describe, expect, it } from "vitest";
import {
  aidePiece,
  type ContextePieces,
  PIECES,
  piecesManquantes,
  piecesRequises,
  rangerPieces,
  rappelCommissaire,
} from "@/lib/pieces-subvention";

const base: ContextePieces = {
  nature: "renouvellement",
  commissaireAuxComptes: false,
  mandataire: false,
  changement: false,
  actions: false,
};

describe("pièces du dossier", () => {
  it("renouvellement simple : PV d'AG, comptes, RIB et compte rendu des actions", () => {
    expect(piecesRequises(base).map((p) => p.kind)).toEqual([
      "pv_ag",
      "comptes",
      "rib",
      "compte_rendu",
    ]);
  });

  it("première demande : statuts et composition du conseil, pas de compte rendu", () => {
    expect(piecesRequises({ ...base, nature: "premiere" }).map((p) => p.kind)).toEqual([
      "pv_ag",
      "comptes",
      "rib",
      "statuts",
      "composition_ca",
    ]);
  });

  it("ajoute le rapport du commissaire, le pouvoir du mandataire, le projet d'action et les statuts modifiés", () => {
    const kinds = piecesRequises({
      ...base,
      commissaireAuxComptes: true,
      mandataire: true,
      changement: true,
      actions: true,
    }).map((p) => p.kind);
    expect(kinds).toEqual([
      "pv_ag",
      "comptes",
      "rib",
      "compte_rendu",
      "rapport_cac",
      "statuts",
      "composition_ca",
      "pouvoir",
      "projet_action",
    ]);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it("liste ce qui manque d'après les pièces fournies", () => {
    expect(piecesManquantes(base, ["pv_ag", "rib", "autre"]).map((p) => p.kind)).toEqual([
      "comptes",
      "compte_rendu",
    ]);
  });
});

describe("rangerPieces", () => {
  const piece = (kind: string) => ({ kind, libelle: kind, condition: "toutes" as const });
  const etats = [
    { piece: piece("pv_ag"), fournie: true },
    { piece: piece("rib"), fournie: false },
  ];

  it("range chaque fichier sous la pièce attendue de même nature", () => {
    const docs = [
      { id: 1, kind: "pv_ag" },
      { id: 2, kind: "pv_ag" },
    ];
    const r = rangerPieces(etats, docs);
    expect(r.attendues.map((a) => [a.piece.kind, a.fournie, a.documents.map((d) => d.id)])).toEqual(
      [
        ["pv_ag", true, [1, 2]],
        ["rib", false, []],
      ],
    );
    expect(r.autres).toEqual([]);
  });

  it("garde à part les fichiers que le dossier n'exigeait pas", () => {
    const r = rangerPieces(etats, [
      { id: 3, kind: "piece" },
      { id: 4, kind: "pv_ag" },
    ]);
    expect(r.autres.map((d) => d.id)).toEqual([3]);
    expect(r.attendues[0].documents.map((d) => d.id)).toEqual([4]);
  });
});

describe("rappel du commissaire aux comptes", () => {
  const rapport = PIECES.find((p) => p.kind === "rapport_cac");
  const rib = PIECES.find((p) => p.kind === "rib");

  it("cite le seuil réglé, pas un montant figé", () => {
    expect(rappelCommissaire(153000)).toBe(
      "Obligatoire au-delà de 153 000 € de dons ou de subventions par an.",
    );
    expect(rappelCommissaire(200000)).toContain("200 000 €");
    expect(rappelCommissaire(0)).toBe(
      "Obligatoire au-delà du seuil légal de dons ou de subventions par an.",
    );
  });

  it("ne remplace que l'aide du rapport du commissaire aux comptes", () => {
    if (!rapport || !rib) throw new Error("pièces attendues");
    expect(aidePiece(rapport, 200000)).toContain("200 000 €");
    expect(aidePiece(rib, 200000)).toBe(rib.aide);
  });
});
