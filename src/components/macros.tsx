/**
 * Petits composants partagés : pastilles de statut, avatars, frise d'avancement,
 * variation d'un indicateur, pastille d'espace.
 */
import { Icone } from "@/components/icones";
import {
  acompteAttendu,
  type DossierPaye,
  etapeDe,
  etapesFrise,
  FACTURE_STATUS,
  issueDossier,
  ORGANISATION_TYPE_TEINTES,
  ORGANISATION_TYPES,
  pastilleControle,
  RESERVATION_STATUS,
  type ReservationStatus,
  SUBVENTION_STATUS,
  type Suivi,
  statutAgent,
  statutEtAttente,
  statutUsager,
} from "@/lib/constantes";
import { initiales } from "@/lib/libelles";
import { faitSigner, jalonsDe } from "@/lib/workflow";
import { complementDemandeLe, controlesAttendus } from "@/server/controles";
import { paiementsSuivis, suiviStatuts } from "@/server/features";
import { workflowDeVersion } from "@/server/parcours-circuit";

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
 * « Acceptée » s'y lit « À signer » quand la signature est suivie, « Signée » se lit « Paiement
 * attendu » quand le dossier attend un règlement). Sur le portail (`usager`), les statuts
 * prennent le mot de l'usager (statutUsager), même couleur. L'infobulle situe le dossier sur la
 * frise (« Étape Signature ») avant de dire ce qui est attendu.
 */
export async function StatutResa({
  status,
  dossier,
  dossierId,
  lg = false,
  usager,
}: {
  status: string;
  /**
   * L'identifiant de la réservation : une seconde pastille dit alors à l'agent qu'un contrôle de
   * circuit la retient (« Visa demandé », son libellé à l'infobulle). Sans lui, le statut seul.
   */
  dossierId?: number;
  /** Le montant et l'acompte du dossier : un dossier signé attend-il un règlement ? */
  dossier: DossierPaye;
  lg?: boolean;
  usager?: Suivi;
}) {
  if (!RESERVATION_STATUS[status as ReservationStatus]) return <Chip lg={lg}>{status}</Chip>;
  const suivi = usager ?? (await suiviStatuts());
  // L'agent lit un complément demandé en deux pastilles : « À traiter », puis ce qui est attendu.
  const { affiche: st, attente } = usager
    ? { affiche: status as ReservationStatus, attente: null }
    : statutEtAttente(
        status as ReservationStatus,
        status === "en_traitement" && dossierId ? await complementDemandeLe(dossierId) : undefined,
      );
  const s = RESERVATION_STATUS[st];
  const mot = usager ? statutUsager(st, suivi, dossier) : statutAgent(st, suivi, dossier);
  const controle =
    !usager && dossierId ? pastilleControle(await controlesAttendus(dossierId)) : null;
  const etape = etapeDe(st, acompteAttendu(dossier, suivi.paiements));
  // Un mot long s'écrit en abrégé sur la pastille (« Compl. à fournir ») ; l'infobulle le dit en entier.
  const titre = [etape ? `Étape ${etape}` : null, mot.court ? mot.label : null]
    .filter(Boolean)
    .map((x) => `${x}. `)
    .join("");
  const statut = (
    <Chip
      teinte={s.teinte}
      lg={lg}
      titre={`${titre}${mot.aide}`}
      // Un libellé long : une liste étroite l'écrit sur deux lignes (.liste-lignes .chip-long).
      classes={(mot.court ?? mot.label).length > 11 ? "chip-long" : ""}
    >
      {mot.court ?? mot.label}
    </Chip>
  );
  if (!attente && !controle) return statut;
  return (
    <span className="pastilles">
      {statut}
      {/* Seconde pastille : l'icône seule, à la couleur de ce qui est attendu ; le mot se lit au
          survol et par un lecteur d'écran. */}
      {attente && (
        <Chip teinte={attente.teinte} lg={lg} titre={attente.aide} classes="chip-icone">
          <Icone nom="message-circle-question" taille={12} />
          <span className="visually-hidden">{attente.label}</span>
        </Chip>
      )}
      {controle && (
        <Chip teinte="orange" lg={lg} titre={controle.aide} classes="chip-icone">
          <Icone nom={controle.icone} taille={12} />
          <span className="visually-hidden">{controle.label}</span>
        </Chip>
      )}
    </span>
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
    circuitVersionId?: number | null;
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
  // La frise se construit à partir du circuit du dossier : sans convention à signer, pas de
  // jalon « Signature » ; un statut que le circuit a créé y prend le sien, à sa place.
  const workflow = await workflowDeVersion(dossier?.circuitVersionId ?? null);
  const etapes = jalonsDe(
    workflow,
    etapesFrise(
      acompte || (dossier ? acompteAttendu(dossier, await paiementsSuivis()) : false),
      !faitSigner(workflow),
    ),
    status,
  );
  const index = etapes.findIndex((e) => e.statuts.includes(st) || e.statuts.includes(status));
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
