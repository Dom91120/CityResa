/**
 * Petits composants partagés : pastilles de statut, avatars, frise d'avancement,
 * variation d'un indicateur, pastille d'espace.
 */
import { Icone } from "@/components/icones";
import {
  acompteAttendu,
  etapesFrise,
  FACTURE_STATUS,
  issueDossier,
  ORGANISATION_TYPE_TEINTES,
  ORGANISATION_TYPES,
  RESERVATION_STATUS,
  type ReservationStatus,
  SUBVENTION_STATUS,
  statutAgent,
  statutUsager,
} from "@/lib/constantes";
import { initiales } from "@/lib/libelles";
import { paiementsSuivis, signatureSuivie } from "@/server/features";

/** Une pastille colorée : `<Chip teinte="rose">À traiter</Chip>`. */
export function Chip({
  teinte = "slate",
  children,
  classes = "",
  dot = false,
  lg = false,
  titre,
}: {
  teinte?: string;
  children: React.ReactNode;
  classes?: string;
  dot?: boolean;
  lg?: boolean;
  titre?: string;
}) {
  return (
    <span
      className={`chip chip-${teinte}${dot ? " chip-dot" : ""}${lg ? " chip-lg" : ""}${classes ? ` ${classes}` : ""}`}
      title={titre}
    >
      {children}
    </span>
  );
}

/**
 * Le statut d'une réservation : UN mot, UNE couleur, partout dans le back-office (statutAgent :
 * « Acceptée » s'y lit « Signature attendue » quand la signature est suivie). Sur le
 * portail (`usager`), trois statuts prennent le mot de l'usager (statutUsager), même couleur.
 */
export async function StatutResa({
  status,
  lg = false,
  usager,
}: {
  status: string;
  lg?: boolean;
  usager?: { signature: boolean };
}) {
  const s = RESERVATION_STATUS[status as ReservationStatus];
  if (!s) return <Chip lg={lg}>{status}</Chip>;
  const mot = usager
    ? statutUsager(status as ReservationStatus, usager.signature)
    : statutAgent(status as ReservationStatus, await signatureSuivie());
  // Un mot long s'écrit en abrégé sur la pastille (« Compl. demandé ») ; l'infobulle le dit en entier.
  return (
    <Chip teinte={s.teinte} lg={lg} titre={mot.court ? `${mot.label}. ${mot.aide}` : mot.aide}>
      {mot.court ?? mot.label}
    </Chip>
  );
}

export function StatutFacture({ status }: { status: string }) {
  const s = FACTURE_STATUS[status];
  return <Chip teinte={s?.teinte ?? "slate"}>{s?.label ?? status}</Chip>;
}

export function StatutSubvention({ status }: { status: string }) {
  const s = SUBVENTION_STATUS[status];
  return <Chip teinte={s?.teinte ?? "slate"}>{s?.label ?? status}</Chip>;
}

/** Le type d'une organisation (Association, Entreprise…). */
export function TypeOrganisation({ type }: { type: string | null | undefined }) {
  if (!type) return <Chip teinte="amber">Particulier</Chip>;
  return (
    <Chip teinte={ORGANISATION_TYPE_TEINTES[type] ?? "slate"}>
      {ORGANISATION_TYPES[type] ?? type}
    </Chip>
  );
}

/** Un avatar à initiales. */
export function Avatar({
  nom,
  taille = "md",
  agent = false,
  titre,
}: {
  nom: string;
  taille?: "sm" | "md" | "lg";
  agent?: boolean;
  titre?: string;
}) {
  return (
    <span
      className={`avatar${taille === "sm" ? " avatar-sm" : taille === "lg" ? " avatar-lg" : ""}${agent ? " avatar-agent" : ""}`}
      title={titre ?? nom}
      aria-hidden="true"
    >
      {initiales(nom)}
    </span>
  );
}

/**
 * La frise d'avancement d'un dossier : Demande → Signature → Confirmée → Terminée, avec une
 * étape « Acompte » avant la confirmation quand le dossier en attend un (`dossier`), ou quand
 * on la demande d'office (`acompte`, pour une frise d'exemple).
 */
export async function Frise({
  status,
  grande = false,
  dossier,
  acompte = false,
}: {
  status: string;
  grande?: boolean;
  dossier?: {
    montantTtc: number;
    acompte: number;
    cancelledAt?: Date | null;
    refusalReason?: string | null;
  };
  acompte?: boolean;
}) {
  // Un dossier archivé après un refus ou une annulation garde la frise de son issue.
  const st = dossier ? issueDossier({ ...dossier, status }) : (status as ReservationStatus);
  if (["refusee", "annulee"].includes(st)) {
    return (
      <div className={`frise${grande ? " frise--grande" : ""}`}>
        <div className="frise-etape faite">
          <div className="pt" />
          Demande
        </div>
        <div className="frise-etape courante" style={{ color: "var(--danger)" }}>
          <div
            className="pt"
            style={{ background: "var(--danger)", boxShadow: "0 0 0 3px var(--danger-dim)" }}
          />
          {RESERVATION_STATUS[st].label}
        </div>
      </div>
    );
  }
  const etapes = etapesFrise(
    acompte || (dossier ? acompteAttendu(dossier, await paiementsSuivis()) : false),
  );
  const index = etapes.findIndex((e) => e.statuts.includes(st));
  return (
    <div
      className={`frise frise--parcours${etapes.length === 4 ? " frise--quatre" : ""}${grande ? " frise--grande" : ""}`}
    >
      {etapes.map((e, i) => (
        <div
          key={e.cle}
          className={`frise-etape${i < index ? " faite" : i === index ? " courante" : ""}`}
        >
          <div className="pt" />
          {e.label}
        </div>
      ))}
    </div>
  );
}

/** La variation d'un indicateur par rapport à la période précédente. */
export function Delta({ valeur }: { valeur: number | null }) {
  if (valeur === null) return <span className="delta delta-flat">—</span>;
  if (valeur === 0) return <span className="delta delta-flat">=</span>;
  return (
    <span className={`delta ${valeur > 0 ? "delta-up" : "delta-down"}`}>
      {valeur > 0 ? "+" : ""}
      {String(valeur).replace(".", ",")} %
    </span>
  );
}

/** Pastille de couleur d'un espace. */
export function PastilleEspace({ couleur }: { couleur: string }) {
  return <span className="pastille-espace" style={{ background: couleur }} aria-hidden="true" />;
}

/** Oui / non en pastille. */
export function OuiNon({ v }: { v: boolean }) {
  return v ? (
    <Chip teinte="emerald">
      <Icone nom="check" taille={12} /> Oui
    </Chip>
  ) : (
    <Chip teinte="slate">Non</Chip>
  );
}
