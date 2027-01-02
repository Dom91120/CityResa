/**
 * La séquence de facturation d'un dossier : au début (convention signée, ou confirmation sans
 * signature) partent ensemble l'acompte — ou la totalité si l'usager paie d'avance — et la caution ;
 * le solde part plus tard, quelques jours avant l'événement ou à sa clôture ; une fois tout facturé,
 * un changement de montant ne corrige aucune pièce : il appelle une facture complémentaire ou un
 * avoir. Logique PURE : testée dans facturation.test.ts.
 */
import { CAUTIONS_NON_RECUES, lireStatutCaution } from "@/lib/caution";
import { statutSocle } from "@/lib/constantes";

/** Les pièces qui facturent la redevance du dossier (ni la caution, ni les frais d'annulation). */
export const TYPES_REDEVANCE = ["acompte", "totale", "solde", "complement"];

type Piece = { type: string; status: string; montantTtc: number; origineId?: number | null };

export type DossierFacture = {
  status: string;
  montantTtc: number;
  acompte: number;
  caution: number;
  cautionStatus: string;
  gratuit: boolean;
  factures: readonly Piece[];
};

const arrondi = (n: number) => Math.round(n * 100) / 100;
const vivantes = (r: { factures: readonly Piece[] }) =>
  r.factures.filter((f) => f.status !== "annulee");

/** Le taux général d'acompte : 100 % quand les usagers paient d'avance. */
export function tauxGeneralAcompte(paiementAvance: boolean, acomptePct: number): number {
  return paiementAvance ? 100 : acomptePct;
}

/** L'usager paie-t-il ce dossier d'avance ? Son acompte couvre alors tout le montant. */
export function paieDAvance(r: { montantTtc: number; acompte: number }): boolean {
  return r.montantTtc > 0 && r.acompte + 0.005 >= r.montantTtc;
}

/**
 * Ce qui est déjà facturé de la redevance, avoirs déduits. Un avoir d'annulation ne se déduit
 * pas : la facture qu'il annule est déjà sortie du compte.
 */
export function dejaFacture(r: { factures: readonly Piece[] }): number {
  return arrondi(
    vivantes(r).reduce(
      (s, f) =>
        TYPES_REDEVANCE.includes(f.type)
          ? s + f.montantTtc
          : f.type === "avoir" && f.origineId == null
            ? s - f.montantTtc
            : s,
      0,
    ),
  );
}

/** Ce qu'il reste à facturer de la redevance (négatif : trop facturé). */
export function resteAFacturer(r: {
  montantTtc: number;
  gratuit: boolean;
  factures: readonly Piece[];
}): number {
  return arrondi((r.gratuit ? 0 : r.montantTtc) - dejaFacture(r));
}

export type PieceDeDepart = "acompte" | "totale" | "caution";

/**
 * Les pièces à émettre au début du dossier, celles déjà émises exclues : l'acompte (la totalité
 * si l'usager paie d'avance) et la caution. Sans acompte, la redevance attend le solde.
 */
export function piecesDeDepart(r: DossierFacture): PieceDeDepart[] {
  const emises = vivantes(r);
  const pieces: PieceDeDepart[] = [];
  if (
    !r.gratuit &&
    r.montantTtc > 0 &&
    r.acompte > 0 &&
    !emises.some((f) => TYPES_REDEVANCE.includes(f.type))
  )
    pieces.push(paieDAvance(r) ? "totale" : "acompte");
  if (
    r.caution > 0 &&
    !emises.some((f) => f.type === "caution") &&
    CAUTIONS_NON_RECUES.includes(lireStatutCaution(r.cautionStatus))
  )
    pieces.push("caution");
  return pieces;
}

export type MomentSolde = "avant" | "terminee";

export function lireMomentSolde(v: unknown): MomentSolde {
  return v === "terminee" ? "terminee" : "avant";
}

/** Le solde n'est-il pas encore émis (ni la totalité) alors qu'il reste de la redevance à facturer ? */
export function soldeNonFacture(r: DossierFacture): boolean {
  return (
    resteAFacturer(r) > 0.005 && !vivantes(r).some((f) => f.type === "solde" || f.type === "totale")
  );
}

/**
 * Le solde part-il maintenant ? Sur un dossier confirmé, `jours` avant le début de l'événement
 * (réglage « avant ») ; dans tous les cas dès que le dossier est terminé.
 */
export function soldeAEmettre(
  r: DossierFacture & { startAt: Date },
  regle: { moment: MomentSolde; jours: number },
  now: Date,
): boolean {
  if (!soldeNonFacture(r)) return false;
  if (statutSocle(r) === "terminee") return true;
  if (statutSocle(r) !== "confirmee" || regle.moment !== "avant") return false;
  return now.getTime() >= r.startAt.getTime() - regle.jours * 86_400_000;
}

/**
 * L'écart entre le dossier et ses factures sur un dossier acquis (0 = rien à corriger) : positif,
 * une facture complémentaire est à émettre ; négatif, un avoir. Tant que le solde n'est pas émis,
 * un montant en hausse n'est pas un écart : le solde l'absorbera.
 */
export function ecartFacturation(r: DossierFacture): number {
  if (!["a_regler", "confirmee", "terminee"].includes(statutSocle(r))) return 0;
  const reste = resteAFacturer(r);
  if (reste < -0.005) return reste;
  if (reste > 0.005 && !soldeNonFacture(r)) return reste;
  return 0;
}

/**
 * La mention du devis sous le total : celle de l'acompte, ou « payable d'avance… ». L'acompte
 * est dû à la signature de la convention ; à l'acceptation quand le parcours du dossier n'en
 * fait pas signer (`signe` faux). Avant le dépôt, quand on ne peut pas l'affirmer (`null`),
 * la mention ne dit pas le moment.
 */
export function mentionAcompte(ttc: number, acompte: number, signe: boolean | null = true): string {
  const moment = momentAcompte(signe);
  return paieDAvance({ montantTtc: ttc, acompte })
    ? `payable d'avance${moment ? `, ${moment}` : ""}`
    : `dont acompte${moment ? ` ${moment}` : ""}`;
}

/** Quand l'acompte est dû : « à la signature », « à l'acceptation », ou rien si on l'ignore. */
export function momentAcompte(signe: boolean | null): string {
  return signe === null ? "" : signe ? "à la signature" : "à l'acceptation";
}

/**
 * Un dossier refusé ou annulé n'a plus de créneau prévu : le recalculer ramènerait ses montants
 * à zéro. Ils restent ceux arrêtés à la clôture, sans comparaison au tarif du jour.
 */
export function montantsFiges(status: string): boolean {
  return status === "annulee" || status === "refusee";
}
