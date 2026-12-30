/**
 * Les pièces à joindre au dossier de demande de subvention (fiche « Pièces à joindre » du
 * dossier de la Ville), avec la condition de chacune. Logique PURE : testée dans
 * pieces-subvention.test.ts.
 */

import { montant } from "@/lib/libelles";

export type ConditionPiece =
  | "toutes"
  | "renouvellement"
  | "premiere"
  | "changement"
  | "commissaire"
  | "mandataire"
  | "action";

export type Piece = {
  /** Le `kind` du document (DOCUMENT_KINDS). */
  kind: string;
  libelle: string;
  condition: ConditionPiece;
  aide?: string;
};

export const PIECES: Piece[] = [
  {
    kind: "pv_ag",
    libelle: "Dernier procès-verbal d'assemblée générale",
    condition: "toutes",
    aide: "Avec le rapport moral, le rapport d'activité et le rapport financier, documents comptables inclus.",
  },
  {
    kind: "comptes",
    libelle: "Comptes approuvés du dernier exercice clos",
    condition: "toutes",
  },
  {
    kind: "rib",
    libelle: "Relevé d'identité bancaire ou postal de l'association",
    condition: "toutes",
    aide: "Récent, à l'adresse à jour du siège.",
  },
  {
    kind: "compte_rendu",
    libelle: "Compte rendu financier et qualitatif des actions subventionnées l'an dernier",
    condition: "renouvellement",
    aide: "Arrêté du 24 mai 2005 : pour chaque action spécifique subventionnée.",
  },
  {
    kind: "rapport_cac",
    libelle: "Rapport du commissaire aux comptes",
    condition: "commissaire",
    // L'aide cite le seuil réglé dans Paramètres : voir aidePiece().
  },
  {
    kind: "statuts",
    libelle: "Statuts déclarés et récépissé de déclaration en préfecture",
    condition: "premiere",
  },
  {
    kind: "composition_ca",
    libelle: "Liste des membres élus (conseil d'administration ou bureau)",
    condition: "premiere",
  },
  {
    kind: "statuts",
    libelle: "Statuts modifiés depuis la dernière demande",
    condition: "changement",
  },
  {
    kind: "composition_ca",
    libelle: "Nouvelle composition du conseil d'administration",
    condition: "changement",
  },
  {
    kind: "pouvoir",
    libelle: "Pouvoir du représentant légal au signataire",
    condition: "mandataire",
    aide: "Portant les deux signatures.",
  },
  {
    kind: "projet_action",
    libelle: "Projet financier des actions spécifiques",
    condition: "action",
    aide: "Pour une demande de subvention d'action.",
  },
];

/**
 * Le rappel de l'obligation de commissaire aux comptes (Code de commerce, art. L. 612-4). Le montant
 * est celui du réglage « seuil de certification des comptes » : il suit le seuil légal le jour où
 * celui-ci change, sans retoucher les textes. À 0 (seuil désactivé), la phrase ne cite pas de montant.
 */
export function rappelCommissaire(seuilCertification: number): string {
  const seuil = seuilCertification > 0 ? `de ${montant(seuilCertification)}` : "du seuil légal";
  return `Obligatoire au-delà ${seuil} de dons ou de subventions par an.`;
}

/** L'aide affichée sous une pièce : fixe, sauf celle du rapport du commissaire aux comptes. */
export function aidePiece(piece: Piece, seuilCertification: number): string | undefined {
  return piece.kind === "rapport_cac" ? rappelCommissaire(seuilCertification) : piece.aide;
}

export type ContextePieces = {
  nature: "premiere" | "renouvellement";
  commissaireAuxComptes: boolean;
  mandataire: boolean;
  /** Statuts ou conseil d'administration modifiés depuis la dernière demande. */
  changement: boolean;
  /** Le dossier décrit au moins une action spécifique. */
  actions: boolean;
};

function sapplique(c: ConditionPiece, ctx: ContextePieces): boolean {
  switch (c) {
    case "toutes":
      return true;
    case "renouvellement":
      return ctx.nature === "renouvellement";
    case "premiere":
      return ctx.nature === "premiere";
    case "changement":
      return ctx.nature === "renouvellement" && ctx.changement;
    case "commissaire":
      return ctx.commissaireAuxComptes;
    case "mandataire":
      return ctx.mandataire;
    case "action":
      return ctx.actions;
  }
}

/** Les pièces attendues dans ce cas, sans doublon de `kind`. */
export function piecesRequises(ctx: ContextePieces): Piece[] {
  const vues = new Set<string>();
  const out: Piece[] = [];
  for (const piece of PIECES) {
    if (!sapplique(piece.condition, ctx) || vues.has(piece.kind)) continue;
    vues.add(piece.kind);
    out.push(piece);
  }
  return out;
}

/** Les pièces attendues dont aucun document du `kind` n'est fourni. */
export function piecesManquantes(ctx: ContextePieces, kindsFournis: readonly string[]): Piece[] {
  const fournis = new Set(kindsFournis);
  return piecesRequises(ctx).filter((p) => !fournis.has(p.kind));
}

/** Une pièce attendue, son état et les fichiers déposés qui la satisfont. */
export type PieceRangee<D> = { piece: Piece; fournie: boolean; documents: D[] };

/**
 * Range les fichiers déposés sous la pièce attendue de même nature, pour n'afficher qu'une seule
 * liste : une ligne par pièce attendue (fournie ou manquante) avec ses fichiers, puis les fichiers
 * déposés en plus, que le dossier n'exigeait pas.
 */
export function rangerPieces<D extends { kind: string }>(
  etats: readonly { piece: Piece; fournie: boolean }[],
  documents: readonly D[],
): { attendues: PieceRangee<D>[]; autres: D[] } {
  const attendus = new Set(etats.map((e) => e.piece.kind));
  return {
    attendues: etats.map((e) => ({
      piece: e.piece,
      fournie: e.fournie,
      documents: documents.filter((d) => d.kind === e.piece.kind),
    })),
    autres: documents.filter((d) => !attendus.has(d.kind)),
  };
}
