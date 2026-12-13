/**
 * Les trois vues du planning : semaine (espaces × jours), mois (grille d'un espace ou
 * compteurs), jour (frise horaire : espaces × heures). Les cellules cliquables ouvrent la saisie d'une
 * réservation préremplie (planning.js lit data-creer).
 */
import type { ReactNode } from "react";
import { Vignette } from "@/components/documents";
import { type ElementFrise, EnteteFrise, PisteFrise, styleFrise } from "@/components/frise";
import { Icone } from "@/components/icones";
import { type PlageMinutes, soustraire } from "@/lib/affectation";
import { JOURS_ISO } from "@/lib/constantes";
import { ymdUtc } from "@/lib/date-utc";
import { bornesFrise, minutesDuJour, ouvertureDuJour, positionFrise } from "@/lib/frise";
import { dateCourte, periode as libellePeriode, nomCourt } from "@/lib/libelles";
import { parisMidnight, parisParts, toParisWall } from "@/lib/paris-time";
import {
  blocageLong,
  type Couleur,
  couleurEvt,
  couloirsBlocages,
  couvreJour,
  type Groupe,
  grouperEspaces,
  joursTouches,
  legende,
  partDuJour,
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

const ATTENTE = ["a_traiter", "en_traitement"];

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
  couleur = "espace",
  deplacable = false,
  sansEspace = false,
  retour,
}: {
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
  const debut = toParisWall(e.startAt);
  return (
    <a
      href={avecRetour(`/reservations/${e.reservationId}`, retour)}
      className={`evt${ATTENTE.includes(e.status) ? " evt--attente" : ""}${deplacable ? " evt--deplacable" : ""}${classeSuite(e, jour)}`}
      style={liseré ? { borderLeftColor: liseré } : undefined}
      title={`${e.numero} · ${e.titre}${e.qui ? ` · ${e.qui}` : ""}${espace ? ` · ${nomCourt(espace)}` : ""}${deplacable ? " · glisser pour déplacer" : ""}`}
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
      <span className="evt-titre">{e.titre}</span>
      <span className="evt-heure">
        {heuresDuJour(e, jour)}
        {ATTENTE.includes(e.status) ? " · à traiter" : ""}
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
function fondsBloques(blocages: Blocage[], jour: string): React.CSSProperties | undefined {
  const parts = blocages.flatMap((b) => {
    const m = couvreJour(b, jour) ? null : minutesDuJour(b, jour);
    return m ? [positionFrise(m, JOUR_ENTIER)] : [];
  });
  if (!parts.length) return undefined;
  return {
    backgroundImage: parts.map(() => "var(--hachures-blocage)").join(", "),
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
  return (
    <a
      href={`/planning/blocage/${b.id}`}
      className={`evt evt--bloque${texte ? " evt--texte" : ""}${classeSuite(b, jour)}`}
      title={`${b.motif || "Indisponible"} · ${heuresDuJour(b, jour)} : ouvrir le blocage`}
    >
      <span className="evt-titre">
        <Icone nom="ban" taille={10} /> {b.motif || "Indisponible"}
      </span>
      <span className="evt-heure">{heuresDuJour(b, jour)}</span>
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
  proportion = false,
}: {
  bandes: ReturnType<typeof bandesDe>;
  jour: string;
  rangee: readonly string[];
  /** Au-delà, les couloirs ne sont pas dessinés (vue Mois de plusieurs espaces). */
  max?: number;
  /** Pour nommer l'espace dans le texte, quand la grille en mêle plusieurs. */
  parEspace?: Map<number, EspacePlanning>;
  /**
   * Un jour pris en partie : la bande, texte compris, n'occupe que la part de la case qui
   * correspond aux heures (la case va de minuit à minuit). Sans objet quand le fond de la case
   * le fait déjà.
   */
  proportion?: boolean;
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
    const m = proportion && !couvreJour(b, jour) ? minutesDuJour(b, jour) : null;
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
          <span className="bande-texte" style={{ width: largeurTexte }}>
            <Icone nom="ban" taille={10} /> {texte}
          </span>
        ) : null}
        <BulleBlocage
          texte={[
            espace ? nomCourt(espace) : null,
            b.motif || "Indisponible",
            libellePeriode(b.startAt, b.endAt),
          ]
            .filter(Boolean)
            .join(" · ")}
          aDroite={rangee.indexOf(jour) >= 4}
        />
      </a>
    );
  });
}

/** La cellule d'un espace dans une grille : photo, nom et site ; nom complet et capacité en infobulle. */
export function EspaceCell({ e, retour }: { e: EspacePlanning; retour?: string }) {
  const cap = e.capacitySeated ?? e.capacityStanding;
  const infobulle = `${e.name} · ${e.site.name}${cap ? ` · ${cap} pers.` : ""}`;
  return (
    <div className="espace-cell" title={infobulle}>
      <Vignette photo={e.documents[0] ?? null} alt={e.name} icone={e.nature?.icon ?? "door-open"} />
      <span className="cell2">
        <a href={avecRetour(`/espaces/${e.id}`, retour)} className="nom" title={infobulle}>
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
  retour: string;
  /** Mode de couleur des créneaux : espace (défaut), statut ou type d'usager. */
  couleur?: Couleur;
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

export function VueSemaine({
  fen,
  espaces,
  creneaux,
  blocages,
  peutEditer,
  aujourdhui,
  retour,
  couleur = "espace",
  groupe = "",
}: VueProps) {
  return (
    <div className="planning">
      <table>
        <thead>
          <tr>
            <th className="col-espace">Espace</th>
            {fen.jours.map((j) => (
              <th key={j} className={j === aujourdhui ? "aujourdhui" : undefined}>
                {enteteJour(j)}
                {j === aujourdhui ? (
                  <span className="d-block small fw-normal">aujourd'hui</span>
                ) : null}
              </th>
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
                    <EspaceCell e={e} retour={retour} />
                  </td>
                  {fen.jours.map((j) => {
                    // Un espace seulement consulté ne se réserve ni ne se modifie d'ici.
                    const editable = peutEditer && !e.lectureSeule;
                    const evts = duJour(
                      creneaux.filter((c) => c.espaceId === e.id),
                      j,
                    );
                    const blocs = duJour(courts, j);
                    // Bloqué tout le jour : la case entière est hachurée, la bande n'y garde
                    // que son texte.
                    const bloque = duEspace.some((b) => couvreJour(b, j));
                    return (
                      <td
                        key={j}
                        className={`${editable ? "jour-cellule" : ""}${estWeekend(j) ? " weekend" : ""}${bloque ? " jour-bloque" : ""}${duEspace.length ? " fonds-bloques" : ""}`}
                        style={bloque ? undefined : fondsBloques(duEspace, j)}
                        data-creer={editable ? urlCreer(e.id, j) : undefined}
                        data-jour={editable ? j : undefined}
                        data-espace-id={editable ? e.id : undefined}
                        title={editable ? "Cliquer pour réserver ce jour" : undefined}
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
const STATUTS_DEPLACABLES = ["a_traiter", "en_traitement", "acceptee", "signee", "confirmee"];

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
  retour,
  urlJour,
  couleur = "espace",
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
        const blocs = duJour(blocages, j).filter((b) => !enBande.has(b.id));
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
            className={`mois-jour${hors ? " hors" : ""}${j === aujourdhui ? " aujourdhui" : ""}${bloque ? " jour-bloque" : ""}${unSeul ? " fonds-bloques" : ""}`}
            style={unSeul && !bloque ? fondsBloques(blocages, j) : undefined}
          >
            <div className="num">
              <a href={urlJour(j)} title="Voir la journée" style={{ color: "inherit" }}>
                {num}
              </a>
              {unSeul && peutEditer && !unSeul.lectureSeule ? (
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
              proportion={!unSeul}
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
  couleur = "espace",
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
            sansEspace
            deplacable={peutEditer && !e.lectureSeule && STATUTS_DEPLACABLES.includes(ev.status)}
          />,
        ),
      ),
    // Un blocage de quelques heures est une vignette ; celui qui prend le jour entier hachure la
    // ligne et s'écrit en mention, comme une journée d'absence au planning de service.
    blocs: blocages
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
                    <EspaceCell e={l.espace} retour={retour} />
                  </td>
                  <td className={l.bloque.length ? "jour-bloque" : undefined}>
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
                        peutEditer && !l.espace.lectureSeule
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
                          title={`${b.motif || "Indisponible"} · ${heuresDuJour(b, jour)} : ouvrir le blocage`}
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
                          {l.bloque.map((b) => (
                            <a
                              key={b.id}
                              href={`/planning/blocage/${b.id}`}
                              title={`${b.motif || "Indisponible"} · ${heuresDuJour(b, jour)} : ouvrir le blocage`}
                            >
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

/**
 * La légende du planning, sous le tableau : ce que dit la couleur du liseré (selon le mode
 * choisi), puis les codes communs aux vues. Les heures de fermeture ne se voient que sur la
 * frise de la vue Jour.
 */
export function LegendePlanning({
  couleur,
  signature,
  vue,
}: {
  couleur: Couleur;
  signature: boolean;
  vue: "semaine" | "mois" | "jour";
}) {
  const teintes = legende(couleur, signature);
  return (
    <ul className="list-inline small text-muted mt-2 mb-0 legende-frise" aria-label="Légende">
      {teintes.length ? (
        teintes.map(([l, c]) => (
          <li key={l} className="list-inline-item">
            <span className="legende-liseré" style={{ background: c }} aria-hidden="true" /> {l}
          </li>
        ))
      ) : (
        <li className="list-inline-item">
          <span className="legende-evt legende-espace" aria-hidden="true" /> Liseré : couleur de
          l'espace
        </li>
      )}
      <li className="list-inline-item">
        <span className="legende-evt evt--attente" aria-hidden="true" /> Demande à traiter
        (pointillés)
      </li>
      <li className="list-inline-item">
        <span className="legende-evt evt--bloque" aria-hidden="true" /> Blocage (hachures)
      </li>
      {vue === "jour" ? (
        <li className="list-inline-item">
          <span className="legende-evt legende-ferme" aria-hidden="true" /> Fermé (hors horaires
          d'ouverture)
        </li>
      ) : null}
    </ul>
  );
}
