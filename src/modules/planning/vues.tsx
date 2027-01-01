/**
 * Les trois vues du planning : semaine (espaces × jours), mois (grille d'un espace ou
 * compteurs), jour (frise horaire : espaces × heures). Les cellules cliquables ouvrent la saisie d'une
 * réservation préremplie (planning.js lit data-creer).
 */
import type { ReactNode } from "react";
import {
  AGENDA_HEURE,
  type ElementFrise,
  EnteteFrise,
  PisteFrise,
  styleFrise,
} from "@/components/frise";
import { Icone } from "@/components/icones";
import { StatutResa } from "@/components/macros";
import { libellePlages, type PlageMinutes, soustraire } from "@/lib/affectation";
import { cautionAttendue } from "@/lib/caution";
import {
  JOURS_ISO,
  type ReservationStatus,
  SANS_SUIVI,
  type Suivi,
  statutAgent,
} from "@/lib/constantes";
import { ymdUtc } from "@/lib/date-utc";
import {
  bornesFrise,
  empiler,
  graduations,
  libelleHeure,
  minutesDuJour,
  ouvertureDuJour,
  positionFrise,
} from "@/lib/frise";
import { dateCourte, periode as libellePeriode, nomCourt } from "@/lib/libelles";
import { hm, parisMidnight, parisParts, toParisWall } from "@/lib/paris-time";
import {
  blocageLong,
  blocagesAffiches,
  COULEUR_PAR_DEFAUT,
  type Couleur,
  couleurEvt,
  couloirsBlocages,
  couvreJour,
  fondEvt,
  type Groupe,
  grouperEspaces,
  joursTouches,
  legende,
  partDuJour,
  STATUTS_ATTENTE,
  segmentBande,
} from "@/lib/planning-vues";
import { avecRetour } from "@/lib/url";
import {
  type Blocage,
  duJour,
  type EspacePlanning,
  type EvtResa,
  estWeekend,
  type Fenetre,
} from "@/modules/planning/server";

const ATTENTE = STATUTS_ATTENTE;

function urlCreer(espaceId: number, jour: string, heureDebut?: string): string {
  return `/reservations/nouvelle?espace=${espaceId}&date=${jour}${heureDebut ? `&heure_debut=${heureDebut}` : ""}`;
}

/** Les heures d'un élément dans le jour affiché, ou sa période s'il s'étend sur plusieurs jours. */
function heuresDuJour(i: { startAt: Date; endAt: Date }, jour: string): string {
  return partDuJour(i, jour).libelle;
}

/** Le bord de la vignette reste droit du côté où l'élément continue, la veille ou le lendemain. */
function classeSuite(i: { startAt: Date; endAt: Date }, jour: string): string {
  const p = partDuJour(i, jour);
  return `${p.avant ? " evt--suite-avant" : ""}${p.apres ? " evt--suite-apres" : ""}`;
}

export function Evt({
  e,
  espace,
  jour,
  compact = false,
  couleur = COULEUR_PAR_DEFAUT,
  deplacable = false,
  sansEspace = false,
  retour,
  suivi = SANS_SUIVI,
}: {
  /** Signature et paiements suivis : le mot du statut annoncé aux lecteurs d'écran. */
  suivi?: Suivi;
  e: EvtResa;
  espace?: EspacePlanning;
  jour: string;
  /** La page du planning affichée : la fiche du dossier y ramène par sa flèche de retour. */
  retour?: string;
  compact?: boolean;
  couleur?: Couleur;
  /** Glissable vers une autre case du même espace (planning.js). */
  deplacable?: boolean;
  /** Sans le nom de l'espace : la ligne de la frise le dit déjà. */
  sansEspace?: boolean;
}) {
  const liseré = couleurEvt(couleur, e, espace);
  const fond = fondEvt(liseré);
  const debut = toParisWall(e.startAt);
  const caution = cautionAttendue(e);
  const resume = `${e.numero} · ${e.titre}${e.qui ? ` · ${e.qui}` : ""}${espace ? ` · ${nomCourt(espace)}` : ""}`;
  return (
    <a
      href={avecRetour(`/reservations/${e.reservationId}`, retour)}
      className={`evt${fond ? " evt--teinte" : ""}${ATTENTE.includes(e.status) ? " evt--attente" : ""}${e.status === "terminee" ? " evt--terminee" : ""}${deplacable ? " evt--deplacable" : ""}${classeSuite(e, jour)}`}
      style={liseré ? { borderLeftColor: liseré, background: fond } : undefined}
      // L'infobulle est la bulle ci-dessous (planning.js) ; le titre vide écarte celle de la case.
      title=""
      aria-label={`${resume} · ${statutAgent(e.status as ReservationStatus, suivi, e).label}${caution ? " · Caution à encaisser" : ""}`}
      data-creneau-id={deplacable ? e.id : undefined}
      data-reservation-id={deplacable ? e.reservationId : undefined}
      data-espace-id={deplacable ? e.espaceId : undefined}
      data-jour={deplacable ? parisParts(e.startAt).dateKey : undefined}
      data-debut-min={deplacable ? debut.min : undefined}
      data-duree-min={
        deplacable ? Math.round((e.endAt.getTime() - e.startAt.getTime()) / 60_000) : undefined
      }
      data-titre={deplacable ? e.titre : undefined}
    >
      {/* Au survol : le dossier, puis son statut tel que les listes l'écrivent. */}
      <span className="evt-bulle" hidden>
        <span className="evt-bulle-ligne">
          {resume}
          {deplacable ? " · glisser pour déplacer" : ""}
        </span>
        <span className="evt-bulle-ligne">
          <StatutResa status={e.status} dossier={e} dossierId={e.reservationId} />
          {caution ? <span className="chip chip-amber ms-1">Caution à encaisser</span> : null}
        </span>
        {e.continu ? (
          <span className="evt-bulle-ligne">
            Occupation continue : l'espace reste réservé{" "}
            {libellePeriode(e.continu.startAt, e.continu.endAt)}
          </span>
        ) : null}
      </span>
      <span className="evt-titre">{e.titre}</span>
      <span className="evt-heure">
        {heuresDuJour(e, jour)}
        {/* Par statut, la couleur le dit déjà ; dans les autres modes, le mot reste. */}
        {couleur !== "statut" && ATTENTE.includes(e.status) ? " · à traiter" : ""}
        {couleur !== "statut" && e.status === "terminee" ? " · terminé" : ""}
      </span>
      {!compact ? (
        <span className="evt-qui">
          {espace && !compact && !sansEspace ? `${nomCourt(espace)}${e.qui ? " · " : ""}` : ""}
          {e.qui}
        </span>
      ) : null}
    </a>
  );
}

/** La journée de minuit à minuit : la largeur d'une case des vues Semaine et Mois. */
const JOUR_ENTIER: PlageMinutes = { debutMin: 0, finMin: 1440 };

/**
 * Les blocages d'un jour dessinés dans le fond de la case : chacun hachure la part de la largeur
 * qui correspond à ses heures (la case va de minuit à minuit). Une couche de fond par blocage,
 * sans élément ajouté : le texte des bandes continue de déborder d'une case sur l'autre. Ceux qui
 * prennent le jour entier hachurent toute la case par sa classe « jour-bloque », pas ici.
 */
/**
 * Les zones hachurées d'une case, pour planning.js : un clic dans l'une d'elles ouvre son blocage
 * au lieu de réserver. Chaque zone : [gauche %, largeur %, id du blocage, texte], la case allant
 * de minuit à minuit ; un blocage qui prend le jour entier couvre toute la case et passe en tête.
 * Le texte (motif et période) sert d'infobulle quand la case ne l'affiche pas en entier.
 */
function zonesBloquees(blocages: Blocage[], jour: string): string | undefined {
  const zones = blocages
    .flatMap((b): [number, number, number, string][] => {
      const texte = `${b.motif || "Indisponible"} · ${blocageLong(b) ? libellePeriode(b.startAt, b.endAt) : heuresDuJour(b, jour)}`;
      if (couvreJour(b, jour)) return [[0, 100, b.id, texte]];
      const m = minutesDuJour(b, jour);
      if (!m) return [];
      const p = positionFrise(m, JOUR_ENTIER);
      return [[Math.round(p.gauche * 100) / 100, Math.round(p.largeur * 100) / 100, b.id, texte]];
    })
    .sort((a, b) => b[1] - a[1]);
  return zones.length ? JSON.stringify(zones) : undefined;
}

function fondsBloques(blocages: Blocage[], jour: string): React.CSSProperties | undefined {
  const parts = blocages.flatMap((b) => {
    const m = couvreJour(b, jour) ? null : minutesDuJour(b, jour);
    return m ? [positionFrise(m, JOUR_ENTIER)] : [];
  });
  if (!parts.length) return undefined;
  return {
    // Chaque couche ne couvre que ses heures : ses rayures partent de son bord gauche, à
    // « gauche » % de la largeur de la case (--lc, posée par planning.js avec le décalage --ph
    // de la case). On reporte cet écart sur leur décalage pour qu'elles restent raccordées.
    backgroundImage: parts
      .map((p) => {
        const ph = `calc(var(--ph, 0px) - var(--lc, 0px) * ${Math.round((p.gauche / 100) * Math.SQRT1_2 * 100000) / 100000})`;
        return `repeating-linear-gradient(135deg, var(--jaune-blocage) ${ph}, var(--jaune-blocage) calc(${ph} + 8px), var(--gris-blocage) calc(${ph} + 8px), var(--gris-blocage) calc(${ph} + 16px))`;
      })
      .join(", "),
    backgroundRepeat: "no-repeat",
    backgroundSize: parts.map((p) => `${p.largeur}% 100%`).join(", "),
    // Une position en % se compte sur l'espace laissé libre par l'image.
    backgroundPosition: parts
      .map(
        (p) =>
          `${p.largeur >= 100 ? 0 : Math.round((p.gauche / (100 - p.largeur)) * 10000) / 100}% 0`,
      )
      .join(", "),
  };
}

/**
 * Un blocage de quelques heures dans une case. `texte` : le fond de la case le dessine déjà
 * (FondsBloques), il n'en reste que le motif et les heures, sans vignette.
 */
export function Bloc({ b, jour, texte = false }: { b: Blocage; jour: string; texte?: boolean }) {
  // Le texte reste dans la zone hachurée de ses heures (la case va de minuit à minuit) : il en
  // prend la place exacte et ce qui n'y tient pas ne s'affiche pas. Une zone de quelques heures
  // n'en montre souvent que l'icône ; le survol donne le motif et les heures.
  const m = texte ? minutesDuJour(b, jour) : null;
  const pos = m ? positionFrise(m, JOUR_ENTIER) : null;
  // La case déborde de 6 px à gauche et 7 px à droite de son contenu : les % se comptent sur elle.
  const cale = pos
    ? {
        marginLeft: `calc(-6px + (100% + 13px) * ${pos.gauche / 100})`,
        width: `calc((100% + 13px) * ${pos.largeur / 100})`,
      }
    : undefined;
  return (
    <a
      href={`/planning/blocage/${b.id}`}
      className={`evt evt--bloque${texte ? " evt--texte" : ""}${classeSuite(b, jour)}`}
      style={cale}
      title={`${b.motif || "Indisponible"} · ${heuresDuJour(b, jour)}`}
    >
      {texte ? (
        // Écrit comme une bande : motif et heures sur une ligne.
        <span className="evt-titre">
          <Icone nom="ban" taille={10} /> {b.motif || "Indisponible"} · {heuresDuJour(b, jour)}
        </span>
      ) : (
        <>
          <span className="evt-titre">
            <Icone nom="ban" taille={10} /> {b.motif || "Indisponible"}
          </span>
          <span className="evt-heure">{heuresDuJour(b, jour)}</span>
        </>
      )}
    </a>
  );
}

/** Les blocages longs qui touchent une rangée de jours, et le couloir de chacun. */
function bandesDe(blocages: Blocage[], rangee: readonly string[], tous = false) {
  // `tous` : les blocages de quelques heures ont aussi leur bande, d'un seul jour (vue Mois de
  // plusieurs espaces, où le fond de la case ne peut pas les dessiner).
  const longs = blocages.filter(
    (b) => (tous || blocageLong(b)) && rangee.some((j) => segmentBande(b, j, rangee)),
  );
  const couloirs = couloirsBlocages(longs);
  return { longs, couloirs, nb: longs.length ? Math.max(...couloirs.values()) + 1 : 0 };
}

/**
 * Ce qui s'affiche au survol d'un blocage, à la place d'une infobulle : l'icône et le texte d'une
 * bande (espace, motif, période), lisibles même quand la bande est trop étroite pour son texte.
 * `aDroite` : dans les dernières colonnes, la bulle s'aligne à droite pour rester dans la grille.
 */
function BulleBlocage({ texte, aDroite }: { texte: string; aDroite: boolean }) {
  return (
    <span className={`bulle-blocage${aDroite ? " bulle-blocage--droite" : ""}`} aria-hidden="true">
      <Icone nom="ban" taille={10} /> {texte}
    </span>
  );
}

/**
 * Les bandes des blocages longs dans une case : une par couloir, un vide gardant l'alignement
 * avec les cases voisines. Le texte n'est écrit qu'une fois par rangée et court sur la bande.
 */
function Bandes({
  bandes,
  jour,
  rangee,
  max,
  parEspace,
}: {
  bandes: ReturnType<typeof bandesDe>;
  jour: string;
  rangee: readonly string[];
  /** Au-delà, les couloirs ne sont pas dessinés (vue Mois de plusieurs espaces). */
  max?: number;
  /** Pour nommer l'espace dans le texte, quand la grille en mêle plusieurs. */
  parEspace?: Map<number, EspacePlanning>;
}) {
  const nb = Math.min(bandes.nb, max ?? bandes.nb);
  return Array.from({ length: nb }, (_, k) => {
    const b = bandes.longs.find(
      (x) => bandes.couloirs.get(x.id) === k && segmentBande(x, jour, rangee),
    );
    const seg = b ? segmentBande(b, jour, rangee) : null;
    if (!b || !seg) return <span key={k} className="bande bande--vide" aria-hidden="true" />;
    const espace = parEspace?.get(b.espaceId);
    const { premier, dernier } = joursTouches(b);
    // Sur un seul jour : ses heures ; sur plusieurs : sa période.
    const periode =
      premier === dernier
        ? heuresDuJour(b, premier)
        : `du ${dateCourte(parisMidnight(premier))} au ${dateCourte(parisMidnight(dernier))}`;
    const texte = [espace ? nomCourt(espace) : null, b.motif || "Indisponible", periode]
      .filter(Boolean)
      .join(" · ");
    // Un jour pris en partie : la bande, texte compris, n'occupe que la part de la case qui
    // correspond aux heures (la case va de minuit à minuit). Même quand le fond de la case porte
    // déjà les hachures, pour que le texte commence avec elles et n'en dépasse pas.
    const complet = [
      espace ? nomCourt(espace) : null,
      b.motif || "Indisponible",
      libellePeriode(b.startAt, b.endAt),
    ]
      .filter(Boolean)
      .join(" · ");
    const m = couvreJour(b, jour) ? null : minutesDuJour(b, jour);
    const pos = m ? positionFrise(m, JOUR_ENTIER) : null;
    // La case déborde de 6 px à gauche et 7 px à droite de son contenu : les % se comptent sur elle.
    const partiel = pos
      ? {
          marginLeft: `calc(-6px + (100% + 13px) * ${pos.gauche / 100})`,
          marginRight: 0,
          width: `calc((100% + 13px) * ${pos.largeur / 100})`,
        }
      : undefined;
    // Le texte court sur les jours suivants de la rangée, ou reste dans la bande si elle s'arrête
    // ce jour-là. Ses % se comptent sur la bande, rétrécie : on les ramène à la largeur d'une case.
    const largeurTexte = pos
      ? seg.jours > 1 && pos.largeur > 0
        ? `calc(${Math.round((seg.jours - pos.gauche / 100) * (100 / pos.largeur) * 10000) / 100}% - 20px)`
        : "calc(100% - 5px)"
      : `calc(${seg.jours * 100}% - 20px)`;
    return (
      <a
        key={k}
        href={`/planning/blocage/${b.id}`}
        className={`bande${seg.debut ? " bande--debut" : ""}${seg.fin ? " bande--fin" : ""}${partiel ? " bande--partielle" : ""}`}
        style={partiel}
        // Une seule étape au clavier par rangée : la case qui porte le texte.
        tabIndex={seg.etiquette ? undefined : -1}
        aria-label={`Blocage : ${texte}`}
      >
        {seg.etiquette ? (
          <span
            className="bande-texte"
            // La plaque jaune s'arrête à son texte, dans la limite de la bande.
            style={{ width: "fit-content", maxWidth: largeurTexte }}
          >
            {/* Le texte complet (jours et heures) quand la bande est assez large pour lui ;
                sinon le texte court. planning.js mesure et choisit (bande-texte--long). */}
            <Icone nom="ban" taille={10} /> <span className="bande-court">{texte}</span>
            <span className="bande-long">{complet}</span>
          </span>
        ) : null}
        <BulleBlocage texte={complet} aDroite={rangee.indexOf(jour) >= 4} />
      </a>
    );
  });
}

/** L'adresse du planning affiché (`retour`), réduit à ce seul espace. */
function urlEspaceSeul(retour: string, espaceId: number): string {
  const [chemin, requete = ""] = retour.split("?");
  const p = new URLSearchParams(requete);
  p.delete("espace");
  p.set("espace", String(espaceId));
  return `${chemin}?${p.toString()}`;
}

/**
 * La cellule d'un espace dans une grille : nom et site ; nom complet et capacité en infobulle.
 * Pas de photo : à cette taille elle ne distingue rien, et sa place sert à lire le nom.
 * Le nom ouvre la fiche de l'espace ; avec `seul` (une ligne parmi d'autres), il réduit le
 * planning à cet espace, dont l'en-tête mène ensuite à la fiche.
 */
export function EspaceCell({
  e,
  retour,
  seul = false,
}: {
  e: EspacePlanning;
  retour?: string;
  seul?: boolean;
}) {
  const cap = e.capacitySeated ?? e.capacityStanding;
  const infobulle = `${e.name} · ${e.site.name}${cap ? ` · ${cap} pers.` : ""}`;
  const filtrer = seul && retour;
  return (
    <div className="espace-cell" title={infobulle}>
      <span className="cell2">
        <a
          href={filtrer ? urlEspaceSeul(retour, e.id) : avecRetour(`/espaces/${e.id}`, retour)}
          className="nom"
          title={filtrer ? `${infobulle} — n'afficher que cet espace` : infobulle}
        >
          {nomCourt(e)}
        </a>
        <small title={infobulle}>{e.site.name}</small>
      </span>
    </div>
  );
}

type VueProps = {
  fen: Fenetre;
  espaces: EspacePlanning[];
  creneaux: EvtResa[];
  blocages: Blocage[];
  peutEditer: boolean;
  aujourdhui: string;
  /** Le nom des jours fériés de la période, par jour « YYYY-MM-DD ». */
  feries?: Record<string, string>;
  /** Le nom des vacances scolaires de chaque jour de vacances de la période affichée. */
  vacances?: Record<string, string>;
  retour: string;
  /** Mode de couleur des créneaux : statut du dossier (défaut), espace ou type d'usager. */
  couleur?: Couleur;
  /** Signature et paiements suivis : le mot du statut d'un créneau. */
  suivi?: Suivi;
  /** Regroupement des espaces : aucun (défaut), par site ou par secteur. */
  groupe?: Groupe;
};

/** Le bandeau qui ouvre un groupe d'espaces (rien sans regroupement). */
function LigneGroupe({ titre, nb, colonnes }: { titre: string; nb: number; colonnes: number }) {
  if (!titre) return null;
  return (
    <tr className="groupe">
      <th scope="colgroup" colSpan={colonnes}>
        {titre}{" "}
        <span className="fw-normal">
          · {nb} espace{nb > 1 ? "s" : ""}
        </span>
      </th>
    </tr>
  );
}

function enteteJour(jour: string): string {
  const d = parisMidnight(jour);
  const p = parisParts(d);
  const w = toParisWall(d);
  return `${JOURS_ISO[p.weekday - 1].court} ${String(w.da).padStart(2, "0")}/${String(w.mo).padStart(2, "0")}`;
}

/** L'en-tête d'un jour de la semaine : la date, puis « aujourd'hui », le férié ou les vacances. */
function ThJour({
  j,
  aujourdhui,
  feries,
  vacances,
}: {
  j: string;
  aujourdhui: string;
  feries: Record<string, string>;
  vacances: Record<string, string>;
}) {
  return (
    <th
      className={
        [j === aujourdhui ? "aujourdhui" : "", vacances[j] ? "vacances" : ""]
          .filter(Boolean)
          .join(" ") || undefined
      }
    >
      {enteteJour(j)}
      {j === aujourdhui ? <span className="d-block small fw-normal">aujourd'hui</span> : null}
      {feries[j] ? (
        <span className="d-block small fw-normal entete-ferie" title={`Jour férié : ${feries[j]}`}>
          {feries[j]}
        </span>
      ) : null}
      {vacances[j] && !feries[j] ? (
        <span className="d-block small fw-normal entete-vacances" title={vacances[j]}>
          vacances
        </span>
      ) : null}
    </th>
  );
}

/**
 * La semaine d'un seul espace : ses jours en colonnes, les heures en ordonnée, comme l'agenda
 * d'une personne au planning de service. Les créneaux se posent à leurs heures (deux créneaux
 * simultanés se partagent la largeur du jour), les heures de fermeture sont grisées, un blocage
 * de quelques heures hachure ses heures et un blocage du jour entier toute la colonne. Cliquer
 * une heure libre y ouvre une réservation ; un créneau se glisse sur un autre jour, à la même
 * heure. Le placement vient de `lib/frise.ts`.
 */
function AgendaEspace({
  e,
  fen,
  creneaux,
  blocages,
  peutEditer,
  aujourdhui,
  feries,
  vacances,
  retour,
  couleur,
  suivi,
}: {
  e: EspacePlanning;
  fen: Fenetre;
  creneaux: EvtResa[];
  blocages: Blocage[];
  peutEditer: boolean;
  aujourdhui: string;
  feries: Record<string, string>;
  vacances: Record<string, string>;
  retour: string;
  couleur: Couleur;
  suivi: Suivi;
}) {
  const editable = peutEditer && !e.lectureSeule;
  const duEspace = blocages.filter((b) => b.espaceId === e.id);
  const periodes = e.horairesSaisons.map((h) => ({
    debut: ymdUtc(h.saison.startDate),
    fin: ymdUtc(h.saison.endDate),
    openHours: h.openHours,
  }));
  const colonnes = fen.jours.map((j) => {
    const bloque = duEspace.filter((b) => couvreJour(b, j));
    return {
      jour: j,
      bloque,
      ouverture: ouvertureDuJour(e.openHours, periodes, j),
      // Sur un jour bloqué en entier, les autres blocages ne se dessinent pas.
      blocs: bloque.length
        ? []
        : blocagesAffiches(duJour(duEspace, j), j).flatMap((b) => {
            const m = minutesDuJour(b, j);
            return m ? [{ b, m }] : [];
          }),
      elements: duJour(
        creneaux.filter((c) => c.espaceId === e.id),
        j,
      ).flatMap((ev): ElementFrise[] => {
        const m = minutesDuJour(ev, j);
        return m
          ? [
              {
                ...m,
                cle: `c${ev.id}`,
                rendu: (
                  <Evt
                    retour={retour}
                    e={ev}
                    espace={e}
                    jour={j}
                    couleur={couleur}
                    suivi={suivi}
                    sansEspace
                    deplacable={editable && STATUTS_DEPLACABLES.includes(ev.status)}
                  />
                ),
              },
            ]
          : [];
      }),
    };
  });
  // Les mêmes heures pour tous les jours ; seuls les créneaux élargissent l'échelle.
  const bornes = bornesFrise(colonnes.flatMap((c) => c.elements));
  const heures = graduations(bornes);
  const hauteur = (heures.length - 1) * AGENDA_HEURE;
  // La ligne du haut n'a de sens que si l'espace déclare des horaires ou porte un blocage.
  const avecResume = colonnes.some((c) => c.ouverture || c.bloque.length);
  return (
    <div className="planning planning-agenda planning-agenda--espace">
      <table style={{ "--agenda-heure": `${AGENDA_HEURE}px` } as React.CSSProperties}>
        <thead>
          <tr>
            {/* Un seul espace : sa fiche de ligne tient la place du mot « Espace ». */}
            <th className="col-espace">
              <EspaceCell e={e} retour={retour} />
            </th>
            {fen.jours.map((j) => (
              <ThJour key={j} j={j} aujourdhui={aujourdhui} feries={feries} vacances={vacances} />
            ))}
          </tr>
        </thead>
        <tbody>
          {avecResume ? (
            <tr className="agenda-resume">
              <td className="col-espace">
                <span className="agenda-libelle">Ouverture</span>
              </td>
              {colonnes.map((c) => (
                <td key={c.jour} className={c.bloque.length ? "jour-bloque" : undefined}>
                  {c.bloque.length ? (
                    c.bloque.map((b) => (
                      <a
                        key={b.id}
                        href={`/planning/blocage/${b.id}`}
                        className="agenda-mention agenda-mention--blocage"
                        title={`${b.motif || "Indisponible"} · ${heuresDuJour(b, c.jour)}`}
                      >
                        <Icone nom="ban" taille={10} /> {b.motif || "Indisponible"}
                      </a>
                    ))
                  ) : c.ouverture ? (
                    <span
                      className="agenda-mention"
                      title={c.ouverture.length ? libellePlages(c.ouverture) : undefined}
                    >
                      {/* Deux plages : heures abrégées, pour tenir dans la colonne. */}
                      {c.ouverture.length > 1
                        ? c.ouverture
                            .map((p) => `${libelleHeure(p.debutMin)}-${libelleHeure(p.finMin)}`)
                            .join(" · ")
                        : c.ouverture.length
                          ? libellePlages(c.ouverture)
                          : "Fermé"}
                    </span>
                  ) : null}
                </td>
              ))}
            </tr>
          ) : null}
          <tr className="agenda-heures">
            <td className="col-espace">
              <div className="agenda-echelle" style={{ height: hauteur }} aria-hidden="true">
                {heures.slice(1, -1).map((m) => (
                  <span
                    key={m}
                    style={{ top: `${positionFrise({ debutMin: m, finMin: m }, bornes).gauche}%` }}
                  >
                    {libelleHeure(m)}
                  </span>
                ))}
              </div>
            </td>
            {colonnes.map((c) => {
              const { places, niveaux } = empiler(c.elements);
              // On ne réserve pas (et on ne dépose rien) un jour bloqué en entier.
              const reservable = editable && !c.bloque.length;
              return (
                <td
                  key={c.jour}
                  className={
                    `${reservable ? "jour-cellule" : ""}${c.bloque.length ? " jour-bloque" : ""}`.trim() ||
                    undefined
                  }
                  data-jour={reservable ? c.jour : undefined}
                  data-espace-id={reservable ? e.id : undefined}
                >
                  <div className="agenda-jour" style={{ height: hauteur }}>
                    {(c.ouverture && !c.bloque.length
                      ? soustraire([JOURNEE], c.ouverture)
                      : []
                    ).map((pl) => {
                      const pos = positionFrise(pl, bornes);
                      return pos.largeur > 0 ? (
                        <span
                          key={pl.debutMin}
                          className="agenda-plage agenda-plage--ferme"
                          style={{ top: `${pos.gauche}%`, height: `${pos.largeur}%` }}
                          title={`Fermé : ${libellePlages([pl])}`}
                        />
                      ) : null;
                    })}
                    {reservable
                      ? heures.slice(0, -1).map((m) => (
                          <div
                            key={m}
                            className="agenda-case jour-cellule"
                            style={{
                              top: `${positionFrise({ debutMin: m, finMin: m }, bornes).gauche}%`,
                              height: AGENDA_HEURE,
                            }}
                            data-creer={urlCreer(e.id, c.jour, hm(m))}
                            data-libelle={libelleHeure(m)}
                            title={`Cliquer pour réserver à ${libelleHeure(m)}`}
                          />
                        ))
                      : null}
                    {c.blocs.map(({ b, m }) => {
                      const pos = positionFrise(m, bornes);
                      return (
                        <a
                          key={b.id}
                          href={`/planning/blocage/${b.id}`}
                          className="agenda-bloque"
                          style={{ top: `${pos.gauche}%`, height: `${pos.largeur}%` }}
                          title={`${b.motif || "Indisponible"} · ${heuresDuJour(b, c.jour)}`}
                        >
                          <span className="agenda-bloque-texte">
                            <Icone nom="ban" taille={10} /> {b.motif || "Indisponible"}
                          </span>
                        </a>
                      );
                    })}
                    {places.map(({ element, niveau }) => {
                      const pos = positionFrise(element, bornes);
                      return (
                        <div
                          key={element.cle}
                          className="agenda-item"
                          style={{
                            top: `${pos.gauche}%`,
                            height: `${pos.largeur}%`,
                            left: `${(niveau / niveaux) * 100}%`,
                            width: `${100 / niveaux}%`,
                          }}
                        >
                          {element.rendu}
                        </div>
                      );
                    })}
                  </div>
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function VueSemaine({
  fen,
  espaces,
  creneaux,
  blocages,
  peutEditer,
  aujourdhui,
  feries = {},
  vacances = {},
  retour,
  couleur = COULEUR_PAR_DEFAUT,
  suivi = SANS_SUIVI,
  groupe = "",
}: VueProps) {
  // Un seul espace : ses jours en colonnes, les heures en ordonnée.
  if (espaces.length === 1)
    return (
      <AgendaEspace
        e={espaces[0]}
        fen={fen}
        creneaux={creneaux}
        blocages={blocages}
        peutEditer={peutEditer}
        aujourdhui={aujourdhui}
        feries={feries}
        vacances={vacances}
        retour={retour}
        couleur={couleur}
        suivi={suivi}
      />
    );
  return (
    <div className="planning">
      <table>
        <thead>
          <tr>
            <th className="col-espace">Espace</th>
            {fen.jours.map((j) => (
              <ThJour key={j} j={j} aujourdhui={aujourdhui} feries={feries} vacances={vacances} />
            ))}
          </tr>
        </thead>
        <tbody>
          {grouperEspaces(espaces, groupe).flatMap((g) => [
            <LigneGroupe
              key={`g-${g.cle}`}
              titre={g.titre}
              nb={g.espaces.length}
              colonnes={fen.jours.length + 1}
            />,
            ...g.espaces.map((e) => {
              const duEspace = blocages.filter((b) => b.espaceId === e.id);
              const bandes = bandesDe(duEspace, fen.jours);
              const courts = duEspace.filter((b) => !blocageLong(b));
              return (
                <tr key={e.id} className={bandes.nb ? "a-bandes" : undefined}>
                  <td className="col-espace">
                    <EspaceCell e={e} retour={retour} seul={espaces.length > 1} />
                  </td>
                  {fen.jours.map((j) => {
                    // Un espace seulement consulté ne se réserve ni ne se modifie d'ici.
                    const editable = peutEditer && !e.lectureSeule;
                    const evts = duJour(
                      creneaux.filter((c) => c.espaceId === e.id),
                      j,
                    );
                    // Rien d'autre qu'un blocage long un jour bloqué en entier.
                    const blocs = blocagesAffiches(duJour(duEspace, j), j).filter((b) =>
                      courts.includes(b),
                    );
                    // Bloqué tout le jour : la case entière est hachurée, la bande n'y garde
                    // que son texte.
                    const bloque = duEspace.some((b) => couvreJour(b, j));
                    // On ne propose pas de réserver (ni d'y déposer un créneau) un jour bloqué en
                    // entier : le serveur refuserait. Bloqué en partie, le reste du jour se réserve.
                    const reservable = editable && !bloque;
                    return (
                      <td
                        key={j}
                        className={`${reservable ? "jour-cellule" : ""}${estWeekend(j) || feries[j] ? " weekend" : ""}${bloque ? " jour-bloque" : ""}${duEspace.length ? " fonds-bloques" : ""}`}
                        style={bloque ? undefined : fondsBloques(duEspace, j)}
                        data-blocages={zonesBloquees(duEspace, j)}
                        data-creer={reservable ? urlCreer(e.id, j) : undefined}
                        data-jour={reservable ? j : undefined}
                        data-espace-id={reservable ? e.id : undefined}
                        title={reservable ? "Cliquer pour réserver ce jour" : undefined}
                      >
                        <Bandes bandes={bandes} jour={j} rangee={fen.jours} />
                        {blocs.map((b) => (
                          <Bloc key={`b${b.id}`} b={b} jour={j} texte />
                        ))}
                        {evts.map((ev) => (
                          <Evt
                            retour={retour}
                            key={ev.id}
                            e={ev}
                            espace={e}
                            jour={j}
                            compact
                            couleur={couleur}
                            suivi={suivi}
                            deplacable={editable && STATUTS_DEPLACABLES.includes(ev.status)}
                          />
                        ))}
                      </td>
                    );
                  })}
                </tr>
              );
            }),
          ])}
        </tbody>
      </table>
    </div>
  );
}

/** La journée entière, dont on retire les heures d'ouverture pour griser les heures de fermeture. */
const JOURNEE: PlageMinutes = { debutMin: 0, finMin: 1440 };

/** Les dossiers dont un créneau se déplace par glisser-déposer (règle du serveur : dossier occupant). */
const STATUTS_DEPLACABLES = ["a_traiter", "en_traitement", "acceptee", "a_regler", "confirmee"];

/** Le détail d'un blocage en une ligne : « Travaux · 9h00 - 12h00 · Salle Gabriel Péri ». */
function libelleBlocage(b: Blocage, jour: string, parEspace: Map<number, EspacePlanning>): string {
  const espace = parEspace.get(b.espaceId);
  return [b.motif || "Indisponible", heuresDuJour(b, jour), espace ? nomCourt(espace) : null]
    .filter(Boolean)
    .join(" · ");
}

/** Menu positionné par rapport à la fenêtre : la grille du mois (overflow masqué) ne le rogne pas. */
const POPPER_FIXE = '{"strategy":"fixed"}';

export function VueMois({
  fen,
  espaces,
  creneaux,
  blocages,
  peutEditer,
  aujourdhui,
  feries = {},
  vacances = {},
  retour,
  urlJour,
  couleur = COULEUR_PAR_DEFAUT,
  suivi = SANS_SUIVI,
}: VueProps & { urlJour: (jour: string) => string }) {
  const unSeul = espaces.length === 1 ? espaces[0] : null;
  const parEspace = new Map(espaces.map((e) => [e.id, e]));
  return (
    <div className="mois-grille">
      {JOURS_ISO.map((j) => (
        <div key={j.iso} className="mois-entete">
          {j.long}
        </div>
      ))}
      {fen.jours.map((j, rang) => {
        const hors = j.slice(0, 7) !== fen.mois;
        const evts = duJour(creneaux, j);
        // Les blocages longs se dessinent en bandes continues sur la semaine ; plusieurs espaces
        // mêlés : deux couloirs au plus, le reste compte dans la pastille.
        const semaine = fen.jours.slice(rang - (rang % 7), rang - (rang % 7) + 7);
        const bandes = bandesDe(blocages, semaine, !unSeul);
        const maxBandes = unSeul ? bandes.nb : 2;
        const enBande = new Set(
          bandes.longs.filter((b) => (bandes.couloirs.get(b.id) ?? 0) < maxBandes).map((b) => b.id),
        );
        const blocs = blocagesAffiches(duJour(blocages, j), j).filter((b) => !enBande.has(b.id));
        // La pastille ne compte que ce qui déborde des bandes dessinées ce jour-là.
        const enPlus = bandes.longs.some((b) => enBande.has(b.id) && segmentBande(b, j, semaine))
          ? "+ "
          : "";
        const num = Number(j.slice(8, 10));
        // Un seul espace affiché : le fond du jour dit ses blocages (jour entier ou part de la
        // case). Plusieurs espaces mêlés : le fond ne peut pas parler pour un seul d'entre eux,
        // les bandes restent hachurées.
        const bloque = unSeul !== null && blocages.some((b) => couvreJour(b, j));
        return (
          <div
            key={j}
            className={`mois-jour${hors ? " hors" : ""}${feries[j] ? " ferie" : ""}${vacances[j] ? " vacances" : ""}${j === aujourdhui ? " aujourdhui" : ""}${bloque ? " jour-bloque" : ""}${unSeul ? " fonds-bloques" : ""}`}
            style={unSeul && !bloque ? fondsBloques(blocages, j) : undefined}
            data-blocages={unSeul ? zonesBloquees(blocages, j) : undefined}
          >
            <div className="num">
              <a href={urlJour(j)} title="Voir la journée" style={{ color: "inherit" }}>
                {num}
              </a>
              {feries[j] ? (
                <span className="mois-ferie" title={`Jour férié : ${feries[j]}`}>
                  {feries[j]}
                </span>
              ) : null}
              {/* Le nom des vacances au premier jour affiché de la période et à chaque lundi. */}
              {vacances[j] &&
              !feries[j] &&
              (rang % 7 === 0 || vacances[fen.jours[rang - 1] ?? ""] !== vacances[j]) ? (
                <span className="mois-ferie mois-vacances" title={vacances[j]}>
                  {vacances[j]}
                </span>
              ) : null}
              {/* Pas de « + » un jour bloqué en entier : rien ne s'y réserve. */}
              {unSeul && peutEditer && !unSeul.lectureSeule && !bloque ? (
                <a
                  href={urlCreer(unSeul.id, j)}
                  className="text-muted"
                  title="Réserver ce jour"
                  aria-label="Réserver ce jour"
                >
                  <Icone nom="plus" taille={12} />
                </a>
              ) : null}
              {!unSeul && blocs.length === 1 && blocs[0] ? (
                // Un seul blocage : la pastille y mène directement, le détail au survol.
                <span className="mois-pastilles">
                  <a
                    href={`/planning/blocage/${blocs[0].id}`}
                    className="chip chip-red a-bulle"
                    aria-label={`${enPlus}1 blocage : ${libelleBlocage(blocs[0], j, parEspace)}`}
                  >
                    <Icone nom="ban" taille={12} /> {enPlus}1 blocage
                    <BulleBlocage
                      texte={[
                        parEspace.get(blocs[0].espaceId)
                          ? nomCourt(parEspace.get(blocs[0].espaceId) as EspacePlanning)
                          : null,
                        blocs[0].motif || "Indisponible",
                        heuresDuJour(blocs[0], j),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      aDroite
                    />
                  </a>
                </span>
              ) : null}
              {!unSeul && blocs.length > 1 ? (
                <span className="mois-pastilles dropdown">
                  <button
                    type="button"
                    className="chip chip-red"
                    data-bs-toggle="dropdown"
                    data-bs-popper-config={POPPER_FIXE}
                    aria-expanded="false"
                    title={`${blocs.length} blocages : cliquer pour voir ce qui bloque`}
                  >
                    <Icone nom="ban" taille={12} /> {enPlus}
                    {blocs.length} blocages
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end mois-menu">
                    {blocs.map((b) => {
                      const espace = parEspace.get(b.espaceId);
                      return (
                        <li key={b.id}>
                          <a
                            className="dropdown-item"
                            href={`/planning/blocage/${b.id}`}
                            title="Ouvrir le détail de ce blocage"
                          >
                            <Icone nom="ban" taille={14} />
                            <span className="cell2">
                              <span>{b.motif || "Indisponible"}</span>
                              <small>
                                {heuresDuJour(b, j)}
                                {espace ? ` · ${nomCourt(espace)}` : ""}
                              </small>
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </span>
              ) : null}
            </div>
            <Bandes
              bandes={bandes}
              jour={j}
              rangee={semaine}
              max={maxBandes}
              parEspace={unSeul ? undefined : parEspace}
            />
            {unSeul ? (
              <>
                {blocs.map((b) => (
                  <Bloc key={`b${b.id}`} b={b} jour={j} texte />
                ))}
                {evts.slice(0, 4).map((ev) => (
                  <Evt
                    retour={retour}
                    key={ev.id}
                    e={ev}
                    espace={unSeul}
                    jour={j}
                    compact
                    couleur={couleur}
                    suivi={suivi}
                  />
                ))}
                {evts.length > 4 ? (
                  <a href={urlJour(j)} className="small text-muted">
                    + {evts.length - 4} autre{evts.length - 4 > 1 ? "s" : ""}
                  </a>
                ) : null}
              </>
            ) : evts.length ? (
              <div className="mt-1">
                {evts.slice(0, 3).map((ev) => (
                  <Evt
                    retour={retour}
                    key={ev.id}
                    e={ev}
                    espace={parEspace.get(ev.espaceId)}
                    jour={j}
                    compact
                    couleur={couleur}
                    suivi={suivi}
                  />
                ))}
                {evts.length > 3 ? (
                  // Au-delà de trois réservations : « + 2 autres » ouvre la liste complète du jour.
                  <span className="dropdown">
                    <button
                      type="button"
                      className="mois-autres"
                      data-bs-toggle="dropdown"
                      data-bs-popper-config={POPPER_FIXE}
                      aria-expanded="false"
                      title={`${evts.length} réservations ce jour : cliquer pour toutes les voir`}
                    >
                      + {evts.length - 3} autre{evts.length - 3 > 1 ? "s" : ""}
                    </button>
                    <ul className="dropdown-menu mois-menu">
                      {evts.map((ev) => {
                        const espace = parEspace.get(ev.espaceId);
                        return (
                          <li key={ev.id}>
                            <a
                              className="dropdown-item"
                              href={avecRetour(`/reservations/${ev.reservationId}`, retour)}
                            >
                              <span
                                className="pastille-espace"
                                style={{ background: espace?.color ?? "var(--faint)" }}
                              />
                              <span className="cell2">
                                <span>{ev.titre}</span>
                                <small>
                                  {heuresDuJour(ev, j)}
                                  {espace ? ` · ${nomCourt(espace)}` : ""}
                                </small>
                              </span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/**
 * La vue Jour : une frise horaire, les espaces en lignes et les heures en colonnes. Chaque créneau
 * est posé à ses heures, les heures de fermeture de l'espace grisées en fond ; une case d'une heure se
 * clique pour réserver, et reçoit un créneau glissé sur la même ligne (planning.js).
 */
export function VueJour({
  fen,
  espaces,
  creneaux,
  blocages,
  peutEditer,
  retour,
  couleur = COULEUR_PAR_DEFAUT,
  suivi = SANS_SUIVI,
  groupe = "",
}: VueProps) {
  const jour = fen.jours[0];
  /** Pose un élément daté sur la journée (rien s'il ne la touche pas). */
  const poser = (
    i: { startAt: Date; endAt: Date },
    cle: string,
    rendu: ReactNode,
  ): ElementFrise[] => {
    const m = minutesDuJour(i, jour);
    return m ? [{ ...m, cle, rendu }] : [];
  };
  const lignes = espaces.map((e) => ({
    espace: e,
    evts: creneaux
      .filter((c) => c.espaceId === e.id)
      .flatMap((ev) =>
        poser(
          ev,
          `c${ev.id}`,
          <Evt
            retour={retour}
            e={ev}
            espace={e}
            jour={jour}
            couleur={couleur}
            suivi={suivi}
            sansEspace
            deplacable={peutEditer && !e.lectureSeule && STATUTS_DEPLACABLES.includes(ev.status)}
          />,
        ),
      ),
    // Un blocage de quelques heures est une vignette ; celui qui prend le jour entier hachure la
    // ligne et s'écrit en mention, comme une journée d'absence au planning de service.
    // Sur une ligne bloquée tout le jour, les autres blocages ne se dessinent pas.
    blocs: blocagesAffiches(blocages, jour)
      .filter((x) => x.espaceId === e.id && !couvreJour(x, jour))
      .flatMap((x) => {
        const m = minutesDuJour(x, jour);
        return m ? [{ b: x, m }] : [];
      }),
    bloque: blocages.filter((x) => x.espaceId === e.id && couvreJour(x, jour)),
    ouverture: ouvertureDuJour(
      e.openHours,
      e.horairesSaisons.map((h) => ({
        debut: ymdUtc(h.saison.startDate),
        fin: ymdUtc(h.saison.endDate),
        openHours: h.openHours,
      })),
      jour,
    ),
  }));
  // Seuls les créneaux élargissent la frise : un blocage couvre souvent des journées entières.
  const bornes = bornesFrise(lignes.flatMap((l) => l.evts));
  return (
    <div className="planning planning-frise">
      <table style={styleFrise(bornes)}>
        <thead>
          <tr>
            <th className="col-espace">Espace</th>
            <th>
              <EnteteFrise bornes={bornes} libelle={enteteJour(jour)} />
            </th>
          </tr>
        </thead>
        <tbody>
          {grouperEspaces(espaces, groupe).flatMap((g) => [
            <LigneGroupe key={`g-${g.cle}`} titre={g.titre} nb={g.espaces.length} colonnes={2} />,
            ...lignes
              .filter((l) => g.espaces.includes(l.espace))
              .map((l) => (
                <tr key={l.espace.id}>
                  <td className="col-espace">
                    <EspaceCell e={l.espace} retour={retour} seul={espaces.length > 1} />
                  </td>
                  <td
                    className={l.bloque.length ? "jour-bloque" : undefined}
                    data-blocages={zonesBloquees(l.bloque, jour)}
                  >
                    <PisteFrise
                      elements={l.evts}
                      plages={
                        l.ouverture && !l.bloque.length ? soustraire([JOURNEE], l.ouverture) : []
                      }
                      titrePlage="Fermé"
                      classePlage="frise-plage--ferme"
                      mention={
                        l.ouverture &&
                        !l.ouverture.length &&
                        !l.evts.length &&
                        !l.blocs.length &&
                        !l.bloque.length
                          ? "Fermé"
                          : undefined
                      }
                      bornes={bornes}
                      cases={
                        // Pas de création sur une ligne bloquée tout le jour.
                        peutEditer && !l.espace.lectureSeule && !l.bloque.length
                          ? {
                              jour,
                              espaceId: l.espace.id,
                              creer: (h) => urlCreer(l.espace.id, jour, h),
                            }
                          : undefined
                      }
                    />
                    {/* Quelques heures bloquées : le fond de la ligne est hachuré à ces heures. */}
                    {l.blocs.map(({ b, m }) => {
                      const pos = positionFrise(m, bornes);
                      return (
                        <a
                          key={b.id}
                          href={`/planning/blocage/${b.id}`}
                          className="frise-bloque"
                          style={{ left: `${pos.gauche}%`, width: `${pos.largeur}%` }}
                          title={`${b.motif || "Indisponible"} · ${heuresDuJour(b, jour)}`}
                        >
                          <span className="frise-bloque-texte">
                            <Icone nom="ban" taille={10} /> {b.motif || "Indisponible"} ·{" "}
                            {heuresDuJour(b, jour)}
                          </span>
                        </a>
                      );
                    })}
                    {l.bloque.length ? (
                      <span className="frise-mention-zone">
                        <span className="frise-mention frise-mention--lien">
                          {/* À la souris, un simple texte : c'est la ligne hachurée entière qui
                              ouvre le blocage (data-blocages, planning.js). Le lien reste pour le
                              clavier. */}
                          {l.bloque.map((b) => (
                            <a key={b.id} href={`/planning/blocage/${b.id}`}>
                              <Icone nom="ban" taille={10} /> {b.motif || "Indisponible"} ·{" "}
                              {heuresDuJour(b, jour)}
                            </a>
                          ))}
                        </span>
                      </span>
                    ) : null}
                  </td>
                </tr>
              )),
          ])}
        </tbody>
      </table>
    </div>
  );
}

/** Les libellés abrégés dans la légende, faute de place : le libellé entier reste au survol. */
const ABREGES: Record<string, string> = { "Complément demandé": "Compl. demandé" };

/**
 * La légende du planning, sous le tableau : ce que dit la couleur du liseré (selon le mode
 * choisi) et la vignette d'une demande, puis les fonds de cases : les hachures d'un blocage,
 * et celui propre à la vue (week-end en Semaine, jours d'un autre mois en Mois, heures de
 * fermeture sur la frise de la vue Jour). Les fonds ont des coins carrés, comme les cases.
 */
export function LegendePlanning({
  couleur,
  suivi,
  vue,
  agenda = false,
}: {
  couleur: Couleur;
  suivi: Suivi;
  vue: "semaine" | "mois" | "jour";
  /** La semaine d'un seul espace, heures en ordonnée : le gris y dit la fermeture, pas le week-end. */
  agenda?: boolean;
}) {
  const teintes = legende(couleur, suivi);
  return (
    <ul className="list-inline small text-muted mt-2 mb-0 legende-frise" aria-label="Légende">
      {teintes.length ? (
        teintes.map(([l, c, attente]) => (
          <li key={l} className="list-inline-item">
            <span
              className={`legende-evt${attente ? " evt--attente" : ""}`}
              style={{ borderLeftColor: c, background: fondEvt(c) }}
              aria-hidden="true"
            />{" "}
            {ABREGES[l] ? <abbr title={l}>{ABREGES[l]}</abbr> : l}
          </li>
        ))
      ) : (
        <li className="list-inline-item">
          <span className="legende-evt legende-espace" aria-hidden="true" /> Liseré : couleur de
          l'espace
        </li>
      )}
      {/* Par statut, les pastilles en pointillés le disent déjà. */}
      {couleur !== "statut" ? (
        <li className="list-inline-item">
          <span className="legende-evt evt--attente" aria-hidden="true" /> Demande à traiter
        </li>
      ) : null}
      {/* Les fonds de cases, à la ligne : ils ne disent pas un statut. */}
      <li className="legende-saut" aria-hidden="true" />
      <li className="list-inline-item">
        <span className="legende-fond legende-blocage" aria-hidden="true" /> Blocage
      </li>
      {vue === "semaine" && !agenda ? (
        <li className="list-inline-item">
          <span className="legende-fond legende-weekend" aria-hidden="true" /> Week-end et jours
          fériés
        </li>
      ) : null}
      {vue !== "jour" ? (
        <li className="list-inline-item">
          <span className="legende-fond legende-vacances" aria-hidden="true" /> Vacances scolaires
        </li>
      ) : null}
      {vue === "mois" ? (
        <li className="list-inline-item">
          <span className="legende-fond legende-hors" aria-hidden="true" /> Jour d'un autre mois
        </li>
      ) : null}
      {vue === "mois" ? (
        <li className="list-inline-item">
          <span className="legende-fond legende-weekend" aria-hidden="true" /> Jour férié
        </li>
      ) : null}
      {vue === "jour" || agenda ? (
        <li className="list-inline-item">
          <span className="legende-fond legende-ferme" aria-hidden="true" /> Fermé (hors horaires
          d'ouverture)
        </li>
      ) : null}
    </ul>
  );
}
