/**
 * Les vues du module Personnel de service : grille personnes × jours (semaine ou jour) avec
 * la ligne « À couvrir », le formulaire de vacation (modale d'ajout, page de modification),
 * la pastille d'état de couverture.
 */
import { Fragment, type ReactNode } from "react";
import { ModalAction } from "@/components/fiche";
import { Champ, Coches, Grille, Select } from "@/components/formulaire";
import {
  AGENDA_HEURE,
  type ElementFrise,
  EnteteFrise,
  PisteFrise,
  styleFrise,
} from "@/components/frise";
import { Icone } from "@/components/icones";
import { Chip } from "@/components/macros";
import {
  type AbsenceDuJour,
  type AbsenceRef,
  absencesDuJour,
  heuresAttendues,
  heuresDuCycle,
  heuresPlanifiees,
  libellePlages,
  lireModeHoraires,
  MODES_HORAIRES,
  type ModeHoraires,
  type PersonneAffectable,
  periodesTravaillees,
  plagesDuJour,
} from "@/lib/affectation";
import { JOURS_ISO } from "@/lib/constantes";
import { type Horaires, lireHoraires } from "@/lib/creneaux";
import { ymdUtc } from "@/lib/date-utc";
import {
  bornesFrise,
  empiler,
  graduations,
  libelleHeure,
  minutesDuJour,
  positionFrise,
} from "@/lib/frise";
import { heure, isoParis, nomCourt, plageHoraire } from "@/lib/libelles";
import { ENTRE_HEURES, parisMidnight, parisParts, toParisWall } from "@/lib/paris-time";
import {
  type CreneauCouvert,
  ETATS_COUVERTURE,
  type EtatCouverture,
  jaugeHeures,
  nomPersonne,
  type SaisieAbsence,
} from "@/lib/personnel";
import { avecRetour } from "@/lib/url";
import { bornesJour, duJour, estWeekend, type Fenetre } from "@/modules/planning/server";
import type { AffectationRow } from "@/server/affectation";
import type { PersonneComplete, PersonneRow, SiteRef, VacationRow } from "@/server/personnel";

export function ChipCouverture({ etat, titre }: { etat: EtatCouverture; titre?: string }) {
  const e = ETATS_COUVERTURE[etat];
  return (
    <Chip teinte={e.teinte} dot titre={titre}>
      {e.label}
    </Chip>
  );
}

/** Les heures d'un élément restreintes au jour affiché. */
/**
 * Les heures telles qu'elles s'écrivent dans une case du planning, pour y tenir : sans espaces
 * autour du tiret ni « 00 » aux heures rondes (« 8h30-13h », « 9h-12h · 13h-17h30 »).
 */
function serre(heures: string): string {
  return heures.replaceAll(ENTRE_HEURES, "-").replaceAll("h00", "h");
}

function heuresDuJour(i: { startAt: Date; endAt: Date }, jour: string): string {
  const b = bornesJour(jour);
  const debutDedans = i.startAt >= b.startAt;
  const finDedans = i.endAt <= b.endAt;
  if (debutDedans && finDedans) return plageHoraire(i.startAt, i.endAt);
  if (debutDedans) return `${heure(i.startAt)} →`;
  if (finDedans) return `→ ${heure(i.endAt)}`;
  return "Toute la journée";
}

function enteteJour(jour: string): string {
  const d = parisMidnight(jour);
  const p = parisParts(d);
  const w = toParisWall(d);
  return `${JOURS_ISO[p.weekday - 1].court} ${String(w.da).padStart(2, "0")}/${String(w.mo).padStart(2, "0")}`;
}

const TEINTE_VAR: Record<EtatCouverture, string> = {
  couvert: "var(--emerald-text)",
  partiel: "var(--amber-text)",
  non_couvert: "var(--red-text)",
};

/**
 * Une vacation dans une case du planning. `neutre` : sans la couleur de la personne, là où la ligne
 * dit déjà de qui il s'agit (grille de la semaine).
 */
function Vac({
  v,
  jour,
  peutEditer,
  neutre = false,
}: {
  v: VacationRow;
  jour: string;
  peutEditer: boolean;
  neutre?: boolean;
}) {
  const style = neutre
    ? { borderLeftColor: "var(--faint)" }
    : v.personnel.color
      ? { borderLeftColor: v.personnel.color }
      : undefined;
  const contenu = (
    <>
      <span className="evt-titre">{v.site.name}</span>
      <span className="evt-heure evt-ligne">
        {serre(heuresDuJour(v, jour))}
        {v.note ? ` · ${v.note}` : ""}
      </span>
    </>
  );
  const titre = `${nomPersonne(v.personnel)} · ${v.site.name} · ${heuresDuJour(v, jour)}${v.note ? ` · ${v.note}` : ""}${v.serieId ? " · chaque semaine" : ""}`;
  return peutEditer ? (
    <a href={`/personnel/vacations/${v.id}`} className="evt" style={style} title={titre}>
      {contenu}
    </a>
  ) : (
    <span className="evt" style={style} title={titre}>
      {contenu}
    </span>
  );
}

/** Un créneau réservé dans la ligne « À couvrir ». */
function ACouvrir({
  e,
  jour,
  noms,
  retour,
}: {
  e: CreneauCouvert;
  jour: string;
  noms: Map<number, string>;
  retour?: string;
}) {
  const qui = e.couverture.personnelIds.map((id) => noms.get(id) ?? `#${id}`).join(", ");
  const etat = ETATS_COUVERTURE[e.couverture.etat];
  return (
    <a
      href={avecRetour(`/reservations/${e.creneau.reservationId}`, retour)}
      className={`evt${e.couverture.etat === "non_couvert" ? " evt--attente" : ""}`}
      style={{ borderLeftColor: TEINTE_VAR[e.couverture.etat] }}
      title={`${e.creneau.numero} · ${e.creneau.titre} · ${e.creneau.espaceNom} · ${etat.label}${qui ? ` : ${qui}` : ""}`}
    >
      <span className="evt-titre">{e.creneau.titre}</span>
      <span className="evt-heure">
        {serre(heuresDuJour(e.creneau, jour))} · {e.creneau.espaceNom}
      </span>
      <span className="evt-qui" style={{ color: TEINTE_VAR[e.couverture.etat] }}>
        {etat.label}
        {qui ? ` · ${qui}` : ""}
        {e.couverture.epingle ? " (épinglé)" : ""}
      </span>
    </a>
  );
}

/** Un créneau affecté (ou proposé) à une personne, dans sa case du planning. */
function Affectation({ c, jour, retour }: { c: AffectationRow; jour: string; retour?: string }) {
  const propose = !c.personnelId;
  const titre = `${c.reservation.numero} · ${c.reservation.title} · ${nomCourt(c.espace)}${propose ? " · proposition à valider" : " · affecté"}`;
  return (
    <a
      href={avecRetour(`/reservations/${c.reservation.id}`, retour)}
      className={`evt${propose ? " evt--propose" : ""}`}
      style={{ borderLeftColor: propose ? "var(--amber-text)" : "var(--emerald-text)" }}
      title={titre}
    >
      <span className="evt-titre">
        <Icone nom={propose ? "hourglass" : "bookmark"} taille={10} /> {c.reservation.title}
      </span>
      <span className="evt-heure">
        {serre(heuresDuJour(c, jour))} · {nomCourt(c.espace)}
      </span>
      {propose ? <span className="evt-qui">Proposé · à valider</span> : null}
    </a>
  );
}

/**
 * Le fond d'une case de la vue Semaine : jour travaillé, repos (ou hors contrat), ou absence qui
 * couvre toute la journée travaillée. Sans horaires fixes, seul l'absent de toute la journée
 * est marqué.
 */
export function classeJour(
  p: PersonneAffectable,
  jour: string,
  absences: readonly AbsenceRef[],
): string {
  const t = periodesTravaillees(p, jour, absences);
  if (t.etat === "repos" || t.etat === "hors_contrat") return "jour-repos";
  if (!t.plages.length) return "jour-absent";
  return t.etat === "travail" ? "jour-travail" : "";
}

/**
 * La mention d'une journée d'absence entière, « Absent · RTT » : elle remplace la vignette, le fond
 * hachuré disant déjà l'absence. Avec `suite`, elle ouvre la page de l'absence (la première, si
 * plusieurs se partagent la journée).
 */
function MentionAbsent({
  personnelId,
  abs,
  suite,
  classe,
}: {
  personnelId: number;
  abs: AbsenceDuJour[];
  suite?: string;
  classe: string;
}) {
  const motifs = [...new Set(abs.flatMap((a) => (a.motif ? [a.motif] : [])))].join(", ");
  const mention = `Absent${motifs ? ` · ${motifs}` : ""}`;
  const detail = abs
    .map((a) =>
      a.debutMin === 0 && a.finMin === 1440 ? "toute la journée" : serre(libellePlages([a])),
    )
    .join(", ");
  return suite === undefined ? (
    <span className={classe} title={`${mention}, ${detail}`}>
      {mention}
    </span>
  ) : (
    <a
      href={hrefAbsence(personnelId, abs[0].id, suite)}
      className={classe}
      title={`${mention}, ${detail} · cliquer pour modifier ou supprimer`}
    >
      {mention}
    </a>
  );
}

/**
 * Les plages travaillées d'une personne un jour donné et ses absences : une vignette hachurée
 * pour quelques heures ; pour la journée entière, le fond de la case et la mention « Absent ».
 */
function JourTravail({
  p,
  jour,
  absences,
  hrefHoraires,
  suiteAbsence,
  sansVignettes = false,
}: {
  p: PersonneAffectable;
  jour: string;
  absences: readonly AbsenceRef[];
  /** L'adresse de saisie des horaires de la personne (agent qui peut modifier). */
  hrefHoraires?: string;
  /** Le retour (« ?next=… ») des pages d'absence, pour l'agent qui peut les corriger. */
  suiteAbsence?: string;
  /** Sans les vignettes des absences de quelques heures : l'agenda les pose à leurs heures. */
  sansVignettes?: boolean;
}) {
  const t = periodesTravaillees(p, jour, absences);
  const abs = absencesDuJour(absences, p.id, jour);
  // Absente toute sa journée : le fond hachuré de la case le dit déjà. Pas de vignette en plus,
  // mais la mention « Absent » avec le motif, qui ouvre la page de l'absence (la première, si
  // plusieurs se partagent la journée).
  if (abs.length && t.etat !== "repos" && t.etat !== "hors_contrat" && !t.plages.length) {
    return <MentionAbsent personnelId={p.id} abs={abs} suite={suiteAbsence} classe="plages-jour" />;
  }
  const texte =
    t.etat === "repos"
      ? "Repos"
      : t.etat === "hors_contrat"
        ? "Hors contrat"
        : t.etat === "travail"
          ? serre(libellePlages(t.plages))
          : null;
  return (
    <>
      {texte === null ? null : hrefHoraires && t.etat !== "hors_contrat" ? (
        <a
          href={hrefHoraires}
          className="plages-jour"
          title="Horaires de travail, absences déduites · cliquer pour les modifier"
        >
          {texte}
        </a>
      ) : (
        <span className="plages-jour" title="Plages de travail du cycle, absences déduites">
          {texte}
        </span>
      )}
      {/* Une absence de quelques heures : sa vignette hachurée, parmi celles de la journée. */}
      {sansVignettes
        ? null
        : abs.map((a) => (
            <Absence
              key={`a${a.id}`}
              a={a}
              href={suiteAbsence === undefined ? undefined : hrefAbsence(p.id, a.id, suiteAbsence)}
            />
          ))}
    </>
  );
}

/** Le décompte d'heures d'une personne sur la semaine, face à la durée de son contrat. */
type Decompte = {
  planifiees: number;
  attendues: number;
  fait: string;
  reste: string;
  ailleurs: string | null;
  jauge: { contrat: number; depassement: number };
};

/**
 * `planifiees` : les heures de la semaine, tous sites confondus ; `affichees` : celles que la
 * grille montre. L'écart (sites non affichés ou hors du périmètre de l'agent) se dit à part.
 */
function decompteSemaine(p: PersonneRow, planifiees: number, affichees: number): Decompte {
  const attendues = heuresAttendues({
    quotite: p.quotite,
    heuresHebdo: p.heuresHebdo === null ? null : Number(p.heuresHebdo),
  });
  const fr = (n: number) => String(n).replace(".", ",");
  const ailleurs = Math.round((planifiees - affichees) * 10) / 10;
  return {
    planifiees,
    attendues,
    fait: `${fr(planifiees)}h`,
    reste: ` sur ${fr(attendues)}h`,
    ailleurs: ailleurs > 0 ? `dont ${fr(ailleurs)}h hors des sites affichés` : null,
    jauge: jaugeHeures(planifiees, attendues),
  };
}

/**
 * La première case d'une ligne de personne, la même en vue Semaine et en vue Jour : l'horloge des
 * horaires de travail, le nom, la fonction, puis le décompte de la semaine et sa jauge.
 */
function EnteteLigne({
  p,
  h,
  peutEditer,
  suite,
  retour,
}: {
  p: PersonneRow;
  h?: Decompte;
  peutEditer: boolean;
  /** Le retour (« ?next=… ») de la page des horaires. */
  suite: string;
  retour?: string;
}) {
  return (
    <div className="espace-cell">
      {/* L'horloge des horaires de travail tient la place du repère de ligne. */}
      {peutEditer ? (
        <a
          href={`/personnel/personnes/${p.id}/horaires${suite}`}
          className="pastille-icone pastille-action"
          title={`Horaires de travail de ${nomPersonne(p)}`}
          aria-label={`Modifier les horaires de travail de ${nomPersonne(p)}`}
        >
          <Icone nom="clock" taille={13} />
        </a>
      ) : (
        <span className="pastille-icone">
          <Icone nom="user" taille={13} />
        </span>
      )}
      <span className="cell2">
        <a href={avecRetour(`/personnel/personnes/${p.id}`, retour)} className="nom">
          {nomPersonne(p)}
        </a>
        <small>{p.fonction ?? ""}</small>
        {h ? (
          <span
            className={h.planifiees > h.attendues ? "heures-semaine depasse" : "heures-semaine"}
            title="Heures planifiées cette semaine, tous sites confondus (vacations et créneaux affectés), sur la durée hebdomadaire du contrat"
          >
            {/* En dépassement, seules les heures planifiées passent en rouge. */}
            <small>
              {h.planifiees > h.attendues ? (
                <strong className="heures-depassees">{h.fait}</strong>
              ) : (
                h.fait
              )}
              {h.reste}
            </small>
            <span className="jauge-heures" aria-hidden="true">
              <span style={{ width: `${h.jauge.contrat}%` }} />
              {h.jauge.depassement ? (
                <span className="jauge-depassement" style={{ width: `${h.jauge.depassement}%` }} />
              ) : null}
            </span>
            {h.ailleurs ? <small className="ailleurs">{h.ailleurs}</small> : null}
          </span>
        ) : null}
      </span>
    </div>
  );
}

export function GrilleService({
  fen,
  personnes,
  vacations,
  etats,
  peutEditer,
  aujourdhui,
  feries = {},
  vacances = {},
  contexte,
  affectations,
  retour,
  occupations,
  semaine,
  seule = false,
}: {
  /**
   * Le filtre ne retient qu'une personne : son agenda remplace la grille, les heures en ordonnée,
   * sans la ligne « À couvrir ».
   */
  seule?: boolean;
  /** Le nom des vacances scolaires de chaque jour de vacances de la période. */
  vacances?: Record<string, string>;
  /** Le nom des jours fériés de la période, par jour « YYYY-MM-DD » : grisés comme un week-end. */
  feries?: Record<string, string>;
  fen: Fenetre;
  personnes: PersonneRow[];
  vacations: VacationRow[];
  etats: CreneauCouvert[];
  peutEditer: boolean;
  aujourdhui: string;
  /** Contrats, horaires et absences (module d'affectation). */
  contexte: { personnes: PersonneAffectable[]; absences: AbsenceRef[] };
  /** Créneaux affectés ou proposés sur la fenêtre. */
  affectations: AffectationRow[];
  /** La page affichée : la fiche du dossier y ramène par sa flèche de retour. */
  retour?: string;
  /**
   * Tout ce qui occupe les personnes sur la fenêtre, sur TOUS les sites (vacations et créneaux
   * affectés) : le total d'heures de la semaine ne doit pas dépendre des sites affichés ni du
   * périmètre de l'agent. Absent : on compte ce qui est affiché.
   */
  occupations?: { personnelId: number; startAt: Date; endAt: Date }[];
  /** La semaine que couvrent ces occupations : en vue Jour, celle qui contient le jour affiché. */
  semaine?: { startAt: Date; endAt: Date };
}) {
  const seulePersonne = seule && personnes.length === 1 ? personnes[0] : null;
  // Un seul jour affiché : la largeur sert à dérouler ses heures.
  if (fen.vue === "jour" && !seulePersonne)
    return (
      <FriseService
        ferie={Boolean(feries[fen.jours[0]])}
        jour={fen.jours[0]}
        personnes={personnes}
        vacations={vacations}
        etats={etats}
        peutEditer={peutEditer}
        contexte={contexte}
        affectations={affectations}
        retour={retour}
        heures={
          occupations && semaine
            ? (p) => {
                const h = heuresPlanifiees(
                  occupations.filter((o) => o.personnelId === p.id),
                  semaine.startAt,
                  semaine.endAt,
                );
                return decompteSemaine(p, h, h);
              }
            : undefined
        }
      />
    );
  const noms = new Map(personnes.map((p) => [p.id, nomPersonne(p)]));
  for (const v of vacations)
    if (!noms.has(v.personnelId)) noms.set(v.personnelId, nomPersonne(v.personnel));
  const affectables = new Map(contexte.personnes.map((p) => [p.id, p]));
  const suite = retour ? `?next=${encodeURIComponent(retour)}` : "";
  /**
   * Les heures planifiées de la semaine face à la durée hebdomadaire du contrat. `ailleurs` :
   * la part qui n'apparaît pas dans la grille (sites non affichés ou hors du périmètre de l'agent).
   */
  const heuresSemaine = (p: PersonneRow) => {
    const affichees = heuresPlanifiees(
      [
        ...vacations.filter((v) => v.personnelId === p.id),
        ...affectations.filter((c) => c.personnelId === p.id),
      ],
      fen.de,
      fen.a,
    );
    const planifiees = occupations
      ? heuresPlanifiees(
          occupations.filter((o) => o.personnelId === p.id),
          fen.de,
          fen.a,
        )
      : affichees;
    return decompteSemaine(p, planifiees, affichees);
  };
  if (seulePersonne) {
    // En vue Jour, le décompte reste celui de la semaine qui contient le jour affiché.
    const h =
      fen.vue !== "jour"
        ? heuresSemaine(seulePersonne)
        : occupations && semaine
          ? (() => {
              const n = heuresPlanifiees(
                occupations.filter((o) => o.personnelId === seulePersonne.id),
                semaine.startAt,
                semaine.endAt,
              );
              return decompteSemaine(seulePersonne, n, n);
            })()
          : undefined;
    return (
      <AgendaPersonne
        p={seulePersonne}
        h={h}
        jours={fen.jours}
        aujourdhui={aujourdhui}
        feries={feries}
        vacances={vacances}
        vacations={vacations.filter((v) => v.personnelId === seulePersonne.id)}
        affectations={affectations.filter(
          (c) =>
            (c.personnelId ?? (c.proposeAt ? c.personnelProposeId : null)) === seulePersonne.id,
        )}
        contexte={contexte}
        peutEditer={peutEditer}
        retour={retour}
      />
    );
  }
  return (
    <>
      <div className="planning planning-service">
        <table>
          <thead>
            <tr>
              <th className="col-espace">Personne</th>
              {fen.jours.map((j) => (
                <ThJour key={j} j={j} aujourdhui={aujourdhui} feries={feries} vacances={vacances} />
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="col-espace">
                <div className="espace-cell">
                  {/* L'icône tient la place de la pastille de couleur des lignes de personnes. */}
                  <span className="pastille-icone">
                    <Icone nom="calendar-check" taille={13} />
                  </span>
                  <span className="cell2">
                    <span className="nom">À couvrir</span>
                    <small>Créneaux réservés</small>
                  </span>
                </div>
              </td>
              {fen.jours.map((j) => (
                <td key={j} className={estWeekend(j) || feries[j] ? "weekend" : undefined}>
                  {duJour(
                    etats.map((e) => ({
                      ...e,
                      startAt: e.creneau.startAt,
                      endAt: e.creneau.endAt,
                    })),
                    j,
                  ).map((e) => (
                    <ACouvrir key={e.creneau.id} e={e} jour={j} noms={noms} retour={retour} />
                  ))}
                </td>
              ))}
            </tr>
            {personnes.map((p) => (
              <tr key={p.id}>
                <td className="col-espace">
                  <EnteteLigne
                    p={p}
                    h={heuresSemaine(p)}
                    peutEditer={peutEditer}
                    suite={suite}
                    retour={retour}
                  />
                </td>
                {fen.jours.map((j) => {
                  const aff = affectables.get(p.id);
                  const fond = aff ? classeJour(aff, j, contexte.absences) : "";
                  return (
                    <td
                      key={j}
                      className={
                        `${estWeekend(j) || feries[j] ? "weekend" : ""} ${fond}`.trim() || undefined
                      }
                    >
                      {/* Rien à poser un jour de repos ou déjà absent toute la journée. */}
                      {peutEditer && fond !== "jour-repos" && fond !== "jour-absent" ? (
                        <a
                          href={`/personnel/personnes/${p.id}/absence?date=${j}${suite ? `&${suite.slice(1)}` : ""}`}
                          className="cell-action"
                          title={`Ajouter une absence à ${nomPersonne(p)} ce jour`}
                          aria-label={`Ajouter une absence à ${nomPersonne(p)} le ${enteteJour(j)}`}
                        >
                          <Icone nom="calendar-x" taille={12} />
                        </a>
                      ) : null}
                      {aff ? (
                        <JourTravail
                          p={aff}
                          jour={j}
                          absences={contexte.absences}
                          hrefHoraires={
                            peutEditer ? `/personnel/personnes/${p.id}/horaires${suite}` : undefined
                          }
                          suiteAbsence={peutEditer ? suite : undefined}
                        />
                      ) : null}
                      {/* Vacations et créneaux de la journée, mêlés dans l'ordre des heures. */}
                      {[
                        ...duJour(
                          vacations.filter((v) => v.personnelId === p.id),
                          j,
                        ).map((v) => ({
                          debut: v.startAt,
                          fin: v.endAt,
                          vignette: (
                            <Vac key={`v${v.id}`} v={v} jour={j} peutEditer={peutEditer} neutre />
                          ),
                        })),
                        ...duJour(
                          affectations.filter(
                            (c) =>
                              (c.personnelId ?? (c.proposeAt ? c.personnelProposeId : null)) ===
                              p.id,
                          ),
                          j,
                        ).map((c) => ({
                          debut: c.startAt,
                          fin: c.endAt,
                          vignette: <Affectation key={`c${c.id}`} c={c} jour={j} retour={retour} />,
                        })),
                      ]
                        .sort(
                          (x, y) =>
                            x.debut.getTime() - y.debut.getTime() ||
                            x.fin.getTime() - y.fin.getTime(),
                        )
                        .map((x) => x.vignette)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <LegendeService />
    </>
  );
}

/** L'en-tête d'un jour : date, « aujourd'hui », jour férié ou vacances scolaires. */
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
 * Le planning d'une seule personne : ses jours en colonnes, les heures en ordonnée. Vacations,
 * créneaux et absences de quelques heures se posent à leurs heures, sur le fond des plages de
 * travail ; deux éléments simultanés se partagent la largeur du jour. Pas de ligne « À couvrir » :
 * elle concerne l'équipe, pas la personne. Le placement vient de `lib/frise.ts`.
 */
function AgendaPersonne({
  p,
  h,
  jours,
  aujourdhui,
  feries,
  vacances,
  vacations,
  affectations,
  contexte,
  peutEditer,
  retour,
}: {
  p: PersonneRow;
  h?: Decompte;
  jours: string[];
  aujourdhui: string;
  feries: Record<string, string>;
  vacances: Record<string, string>;
  /** Les vacations et les créneaux (affectés ou proposés) de cette personne. */
  vacations: VacationRow[];
  affectations: AffectationRow[];
  contexte: { personnes: PersonneAffectable[]; absences: AbsenceRef[] };
  peutEditer: boolean;
  retour?: string;
}) {
  const aff = contexte.personnes.find((x) => x.id === p.id);
  const suite = retour ? `?next=${encodeURIComponent(retour)}` : "";
  const colonnes = jours.map((j) => {
    const travail = aff ? periodesTravaillees(aff, j, contexte.absences) : null;
    const fond = aff ? classeJour(aff, j, contexte.absences) : "";
    const poser = (i: { startAt: Date; endAt: Date }, cle: string, rendu: ReactNode) => {
      const m = minutesDuJour(i, j);
      return m ? [{ ...m, cle, rendu }] : [];
    };
    return {
      jour: j,
      fond,
      plages: travail?.etat === "travail" ? travail.plages : [],
      elements: [
        ...vacations.flatMap((v) =>
          poser(v, `v${v.id}`, <Vac v={v} jour={j} peutEditer={peutEditer} neutre />),
        ),
        ...affectations.flatMap((c) =>
          poser(c, `c${c.id}`, <Affectation c={c} jour={j} retour={retour} />),
        ),
        // Absente toute la journée : le fond hachuré et la mention du haut le disent déjà.
        ...(aff && fond !== "jour-absent" ? absencesDuJour(contexte.absences, p.id, j) : []).map(
          (a) => ({
            ...a,
            cle: `a${a.id}`,
            rendu: <Absence a={a} href={peutEditer ? hrefAbsence(p.id, a.id, suite) : undefined} />,
          }),
        ),
      ],
    };
  });
  // Les mêmes heures pour tous les jours : ils se comparent d'un coup d'œil.
  const bornes = bornesFrise(colonnes.flatMap((c) => [...c.elements, ...c.plages]));
  const heures = graduations(bornes);
  const hauteur = (heures.length - 1) * AGENDA_HEURE;
  const style = { "--agenda-heure": `${AGENDA_HEURE}px` } as React.CSSProperties;
  return (
    <>
      <div className="planning planning-service planning-agenda">
        <table style={style}>
          <thead>
            <tr>
              {/* Une seule personne : sa fiche de ligne tient la place du mot « Personne ». */}
              <th className="col-espace">
                <EnteteLigne p={p} h={h} peutEditer={peutEditer} suite={suite} retour={retour} />
              </th>
              {jours.map((j) => (
                <ThJour key={j} j={j} aujourdhui={aujourdhui} feries={feries} vacances={vacances} />
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="agenda-resume">
              <td className="col-espace">
                <span className="agenda-libelle">Plages horaires</span>
              </td>
              {colonnes.map((c) => (
                <td
                  key={c.jour}
                  className={
                    `${estWeekend(c.jour) || feries[c.jour] ? "weekend" : ""} ${c.fond}`.trim() ||
                    undefined
                  }
                >
                  {/* Rien à poser un jour de repos ou déjà absent toute la journée. */}
                  {peutEditer && c.fond !== "jour-repos" && c.fond !== "jour-absent" ? (
                    <a
                      href={`/personnel/personnes/${p.id}/absence?date=${c.jour}${suite ? `&${suite.slice(1)}` : ""}`}
                      className="cell-action"
                      title={`Ajouter une absence à ${nomPersonne(p)} ce jour`}
                      aria-label={`Ajouter une absence à ${nomPersonne(p)} le ${enteteJour(c.jour)}`}
                    >
                      <Icone nom="calendar-x" taille={12} />
                    </a>
                  ) : null}
                  {aff ? (
                    <JourTravail
                      p={aff}
                      jour={c.jour}
                      absences={contexte.absences}
                      hrefHoraires={
                        peutEditer ? `/personnel/personnes/${p.id}/horaires${suite}` : undefined
                      }
                      suiteAbsence={peutEditer ? suite : undefined}
                      sansVignettes
                    />
                  ) : null}
                </td>
              ))}
            </tr>
            <tr className="agenda-heures">
              <td className="col-espace">
                <div className="agenda-echelle" style={{ height: hauteur }} aria-hidden="true">
                  {heures.slice(1, -1).map((m) => (
                    <span
                      key={m}
                      style={{
                        top: `${positionFrise({ debutMin: m, finMin: m }, bornes).gauche}%`,
                      }}
                    >
                      {libelleHeure(m)}
                    </span>
                  ))}
                </div>
              </td>
              {colonnes.map((c) => {
                const { places, niveaux } = empiler(c.elements);
                return (
                  <td
                    key={c.jour}
                    className={
                      c.fond === "jour-repos" || c.fond === "jour-absent"
                        ? c.fond
                        : estWeekend(c.jour) || feries[c.jour]
                          ? "weekend"
                          : undefined
                    }
                  >
                    <div className="agenda-jour" style={{ height: hauteur }}>
                      {c.plages.map((pl) => {
                        const pos = positionFrise(pl, bornes);
                        return (
                          <span
                            key={pl.debutMin}
                            className="agenda-plage"
                            style={{ top: `${pos.gauche}%`, height: `${pos.largeur}%` }}
                            title={`Plage de travail : ${libellePlages([pl])}`}
                          />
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
      <LegendeService sansCouverture />
    </>
  );
}

/**
 * Un échantillon de vignette pour la légende : liseré, pointillés ou hachures, avec au besoin
 * l'icône que porte la vignette, dessinée dedans.
 */
function Echantillon({
  couleur,
  variante,
  icone,
}: {
  couleur: string;
  variante?: string;
  icone?: string;
}) {
  return (
    <span
      className={`legende-evt${variante ? ` ${variante}` : ""}${icone ? " legende-evt--icone" : ""}`}
      style={{ borderLeftColor: couleur }}
      aria-hidden="true"
    >
      {icone ? <Icone nom={icone} taille={10} /> : null}
    </span>
  );
}

/** La légende du planning de service : ce que disent les liserés, les pointillés et les fonds. */
function LegendeService({
  frise = false,
  sansCouverture = false,
}: {
  frise?: boolean;
  /** L'agenda d'une personne n'a pas de ligne « À couvrir » : sa légende non plus. */
  sansCouverture?: boolean;
}) {
  return (
    <div className="legende-service small text-muted">
      {sansCouverture ? null : (
        <>
          <span className="legende-titre fw-semibold">À couvrir</span>
          <ul className="list-inline mb-0" aria-label="Légende de la ligne À couvrir">
            <li className="list-inline-item">
              <Echantillon couleur={TEINTE_VAR.couvert} /> Couvert
            </li>
            <li className="list-inline-item">
              <Echantillon couleur={TEINTE_VAR.partiel} /> Partiel
            </li>
            <li className="list-inline-item">
              <Echantillon couleur={TEINTE_VAR.non_couvert} variante="evt--attente" /> À couvrir
            </li>
          </ul>
        </>
      )}
      <span className="legende-titre fw-semibold">{sansCouverture ? "Agenda" : "Personnes"}</span>
      <ul className="list-inline mb-0" aria-label="Légende des lignes de personnes">
        <li className="list-inline-item">
          <Echantillon couleur="var(--faint)" /> Vacation
        </li>
        <li className="list-inline-item">
          <Echantillon couleur="var(--emerald-text)" icone="bookmark" /> Créneau affecté
        </li>
        <li className="list-inline-item">
          <Echantillon couleur="var(--amber-text)" variante="evt--propose" icone="hourglass" />{" "}
          Proposition à valider
        </li>
        <li className="list-inline-item">
          <Echantillon couleur="var(--muted)" variante="evt--absence" icone="calendar-x" /> Absence
          de quelques heures
        </li>
      </ul>
      {/* Le fond des cases : la plage de travail sur la frise du jour, la journée de la personne
          sur la grille de la semaine. */}
      <span className="legende-titre fw-semibold">Fond des cases</span>
      <ul className="list-inline mb-0" aria-label="Légende des fonds de case">
        {frise ? (
          <>
            <li className="list-inline-item">
              <span className="legende-evt legende-plage" aria-hidden="true" /> Plage de travail du
              cycle
            </li>
            <li className="list-inline-item">
              <span className="legende-fond jour-repos" aria-hidden="true" /> Repos ou hors contrat
            </li>
            <li className="list-inline-item">
              <span className="legende-fond jour-absent" aria-hidden="true" /> Absent toute la
              journée
            </li>
            <li className="list-inline-item">
              <span className="legende-fond jour-libre" aria-hidden="true" /> Sans horaires
              (vacataires)
            </li>
          </>
        ) : (
          <>
            <li className="list-inline-item">
              <span className="legende-fond jour-travail" aria-hidden="true" /> Jour travaillé
            </li>
            <li className="list-inline-item">
              <span className="legende-fond jour-repos" aria-hidden="true" /> Repos ou hors contrat
            </li>
            <li className="list-inline-item">
              <span className="legende-fond jour-absent" aria-hidden="true" /> Absent toute la
              journée
            </li>
            <li className="list-inline-item">
              <span className="legende-fond jour-libre" aria-hidden="true" /> Sans horaires
              (vacataires)
            </li>
            <li className="list-inline-item">
              <span className="legende-fond legende-vacances" aria-hidden="true" /> Vacances
              scolaires (en tête de colonne)
            </li>
          </>
        )}
      </ul>
    </div>
  );
}

/** Les champs d'une vacation (ajout avec répétition, ou modification). */
export function ChampsVacation({
  personnes,
  sites,
  valeurs,
  avecRepetition,
  prefixe = "vac",
}: {
  personnes: PersonneRow[];
  sites: SiteRef[];
  valeurs: {
    personnelId?: number | null;
    siteId?: number | null;
    date: string;
    heureDebut: string;
    heureFin: string;
    note?: string | null;
  };
  avecRepetition: boolean;
  prefixe?: string;
}) {
  return (
    <div className="grille grille-2">
      <div style={{ gridColumn: "1 / -1" }}>
        <label className="form-label" htmlFor={`${prefixe}-personne`}>
          Personne <span className="req">*</span>
        </label>
        <select
          name="personnel_id"
          id={`${prefixe}-personne`}
          className="form-select"
          defaultValue={valeurs.personnelId ? String(valeurs.personnelId) : ""}
          required
        >
          <option value="">Choisir…</option>
          {personnes.map((p) => (
            <option key={p.id} value={p.id}>
              {nomPersonne(p)}
              {p.fonction ? ` · ${p.fonction}` : ""}
            </option>
          ))}
        </select>
      </div>
      <div style={{ gridColumn: "1 / -1" }}>
        <label className="form-label" htmlFor={`${prefixe}-site`}>
          Site <span className="req">*</span>
        </label>
        <select
          name="site_id"
          id={`${prefixe}-site`}
          className="form-select"
          defaultValue={
            valeurs.siteId ? String(valeurs.siteId) : sites.length === 1 ? String(sites[0].id) : ""
          }
          required
        >
          <option value="">Choisir…</option>
          {sites.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <div className="form-text">La personne est de service sur tous les espaces du site.</div>
      </div>
      <div style={{ gridColumn: "1 / -1" }}>
        <label className="form-label" htmlFor={`${prefixe}-date`}>
          Date <span className="req">*</span>
        </label>
        <input
          type="date"
          name="date"
          id={`${prefixe}-date`}
          className="form-control"
          defaultValue={valeurs.date}
          required
        />
      </div>
      <div>
        <label className="form-label" htmlFor={`${prefixe}-debut`}>
          Début <span className="req">*</span>
        </label>
        <input
          type="time"
          name="heure_debut"
          id={`${prefixe}-debut`}
          className="form-control"
          defaultValue={valeurs.heureDebut}
          required
        />
      </div>
      <div>
        <label className="form-label" htmlFor={`${prefixe}-fin`}>
          Fin <span className="req">*</span>
        </label>
        <input
          type="time"
          name="heure_fin"
          id={`${prefixe}-fin`}
          className="form-control"
          defaultValue={valeurs.heureFin}
          required
        />
        <div className="form-text">Une fin avant le début = le lendemain.</div>
      </div>
      <div style={{ gridColumn: "1 / -1" }}>
        <label className="form-label" htmlFor={`${prefixe}-note`}>
          Note
        </label>
        <input
          type="text"
          name="note"
          id={`${prefixe}-note`}
          className="form-control"
          maxLength={200}
          defaultValue={valeurs.note ?? ""}
          placeholder="Ouverture et fermeture, remise des clés, état des lieux…"
        />
      </div>
      {avecRepetition ? (
        <>
          <div style={{ gridColumn: "1 / -1" }} className="form-check form-switch">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              name="repeter"
              id={`${prefixe}-repeter`}
            />
            <label className="form-check-label" htmlFor={`${prefixe}-repeter`}>
              Répéter chaque semaine, le même jour
            </label>
          </div>
          <div>
            <label className="form-label" htmlFor={`${prefixe}-jusquau`}>
              Jusqu'au (inclus)
            </label>
            <input
              type="date"
              name="repeter_jusquau"
              id={`${prefixe}-jusquau`}
              className="form-control"
            />
          </div>
          <div className="d-flex flex-column justify-content-end gap-1">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                name="hors_feries"
                id={`${prefixe}-feries`}
                defaultChecked
              />
              <label className="form-check-label" htmlFor={`${prefixe}-feries`}>
                Sauter les jours fériés
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                name="hors_vacances"
                id={`${prefixe}-vacances`}
              />
              <label className="form-check-label" htmlFor={`${prefixe}-vacances`}>
                Sauter les vacances scolaires
              </label>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export function ModalAjouterVacation({
  csrf,
  personnes,
  sites,
  date,
  siteId,
  personnelId,
  retour,
}: {
  csrf: string;
  personnes: PersonneRow[];
  sites: SiteRef[];
  date: string;
  siteId: number | null;
  personnelId: number | null;
  retour: string;
}) {
  return (
    <ModalAction
      id="modal-vacation"
      titre="Ajouter une vacation"
      action="/personnel/vacations/ajouter"
      csrf={csrf}
      bouton="Ajouter"
      icone="calendar-plus"
      aide="Une vacation : une personne de service sur un site, d'une heure à une autre. Une même personne ne peut pas être de service deux fois en même temps."
    >
      <input type="hidden" name="next" value={retour} />
      <ChampsVacation
        personnes={personnes}
        sites={sites}
        valeurs={{ personnelId, siteId, date, heureDebut: "17:00", heureFin: "23:00" }}
        avecRepetition
      />
    </ModalAction>
  );
}

/** Les valeurs de formulaire d'une vacation existante. */
export function valeursDe(v: VacationRow) {
  const d = isoParis(v.startAt);
  return {
    personnelId: v.personnelId,
    siteId: v.siteId,
    date: d.date,
    heureDebut: d.time,
    heureFin: isoParis(v.endAt).time,
    note: v.note,
  };
}

// ── Contrat, horaires de travail, sites, absences ──

const DEFAUT_SEMAINE: [string, string][] = [
  ["08:00", "12:00"],
  ["13:30", "17:00"],
];

/** « Lun. 8h00 – 12h00 · Mar. repos… » : un cycle d'horaires résumé en une ligne. */
export function resumeHoraires(h: Horaires | null): string {
  if (!h) return "";
  return JOURS_ISO.map((j) => {
    const plages = plagesDuJour(h, j.iso);
    return plages.length ? `${j.court} ${libellePlages(plages)}` : null;
  })
    .filter(Boolean)
    .join(" · ");
}

/** Les repères de l'axe du temps de la vue graphique : toutes les quatre heures. */
const REPERES_HEURES = [0, 4, 8, 12, 16, 20, 24];

/**
 * Une semaine d'horaires en image : un jour par ligne, les heures de minuit à minuit en abscisse,
 * une barre par plage travaillée, le total du jour à droite et celui de la semaine en bas.
 * `vivant` : l'aperçu d'un formulaire, redessiné par horaires.js à chaque saisie (le planning
 * type du contrat lui est passé dans `type`). `compacte` : sans libellé dans les barres, et sans
 * échelle des heures sauf `axe`, qui la pose sous le dimanche.
 */
export function SemaineHoraires({
  horaires,
  compacte = false,
  axe = false,
  vivant = false,
  type,
  vide = "Pas d'horaires fixes : disponible à toute heure",
  motRepos = "Repos",
  prefixe = "",
}: {
  horaires: Horaires | null;
  /** Ce que dit un jour sans plage : « Repos » pour une personne, « Fermé » pour un espace. */
  motRepos?: string;
  /** Aperçu vivant : le préfixe des champs de sa grille (plusieurs grilles dans un formulaire). */
  prefixe?: string;
  compacte?: boolean;
  /** Version compacte : l'échelle des heures sous le dimanche, au droit des traits verticaux. */
  axe?: boolean;
  vivant?: boolean;
  type?: Horaires | null;
  /** Le message affiché quand il n'y a pas d'horaires. */
  vide?: string;
}) {
  const fr = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");
  return (
    <div
      className={`semaine-horaires${compacte ? " semaine-horaires--compacte" : ""}`}
      // Aperçu d'un formulaire : horaires.js y ajoute des boutons, ce n'est plus une simple image.
      role={vivant ? "group" : "img"}
      aria-label={
        vivant
          ? "Aperçu de la semaine"
          : `Horaires de la semaine : ${resumeHoraires(horaires) || vide}`
      }
      data-semaine-horaires={vivant ? "" : undefined}
      data-type={vivant && type ? JSON.stringify(type) : undefined}
      data-vide={vivant ? vide : undefined}
      data-repos={vivant ? motRepos : undefined}
      data-prefixe={vivant && prefixe ? prefixe : undefined}
    >
      <div className="sh-ligne sh-entete" aria-hidden="true">
        <span />
        <div className="sh-piste">
          {REPERES_HEURES.map((x) => (
            <span key={x} style={{ left: `${(x / 24) * 100}%` }}>
              {x}h
            </span>
          ))}
        </div>
        <span />
      </div>
      {JOURS_ISO.map((j) => {
        const plages = horaires ? plagesDuJour(horaires, j.iso) : [];
        const total = plages.reduce((s, p) => s + (p.finMin - p.debutMin) / 60, 0);
        return (
          <div key={j.iso} className="sh-ligne" data-jour={j.iso} aria-hidden="true">
            <span className="sh-jour">{compacte ? j.court : j.long}</span>
            <div className="sh-piste">
              {plages.map((p) => (
                <span
                  key={p.debutMin}
                  className="sh-plage"
                  style={{
                    left: `${(p.debutMin / 1440) * 100}%`,
                    width: `${((p.finMin - p.debutMin) / 1440) * 100}%`,
                  }}
                  title={libellePlages([p])}
                >
                  {/* Une plage de moins de trois heures est trop étroite pour ses heures : elles
                      restent dans l'infobulle (le script, quand il tourne, ajuste au pixel près). */}
                  <span className="sh-texte">
                    {p.finMin - p.debutMin >= 180 ? libellePlages([p]) : ""}
                  </span>
                </span>
              ))}
            </div>
            <span className="sh-total">
              {horaires ? (total ? `${fr(total)} h` : motRepos) : ""}
            </span>
          </div>
        );
      })}
      {compacte && axe ? (
        <div className="sh-ligne sh-entete sh-axe" aria-hidden="true">
          <span />
          <div className="sh-piste">
            {REPERES_HEURES.map((x) => (
              <span key={x} style={{ left: `${(x / 24) * 100}%` }}>
                {x}h
              </span>
            ))}
          </div>
          <span />
        </div>
      ) : null}
      <div className="sh-ligne sh-pied" aria-hidden="true">
        <span />
        <span className="sh-vide">{horaires ? "" : vide}</span>
        <span className="sh-total">{horaires ? `${fr(heuresDuCycle(horaires))} h` : ""}</span>
      </div>
    </div>
  );
}

/**
 * Le cycle hebdomadaire d'horaires de travail : par jour, repos ou jusqu'à deux plages. Pour une
 * personne (`mode` fourni), trois choix précèdent la grille : suivre le planning type de son
 * contrat, des horaires personnalisés (la grille), ou pas d'horaires fixes. Sans `mode`, la
 * grille seule : c'est la saisie d'un planning type.
 */
export function GrilleHorairesTravail({
  horaires,
  mode,
  type,
}: {
  horaires: unknown;
  /** L'origine des horaires de la personne ; absent = saisie d'un planning type. */
  mode?: ModeHoraires;
  /** Le planning type du contrat de la personne (`null` = aucun n'est défini). */
  type?: { label: string; horaires: Horaires | null } | null;
}) {
  const h = lireHoraires(horaires) ?? type?.horaires ?? null;
  // Ce que la grille de saisie affiche (une semaine de bureau par défaut) : l'aperçu en part.
  const saisie: Horaires = Object.fromEntries(
    JOURS_ISO.map((j) => [
      String(j.iso),
      h ? (h[String(j.iso)] ?? []) : j.iso <= 5 ? DEFAUT_SEMAINE : [],
    ]),
  );
  const aides: Record<ModeHoraires, string> = {
    contrat: type
      ? type.horaires
        ? `${type.label} : ${resumeHoraires(type.horaires)}. Si ce planning type change, la personne suit.`
        : `Aucun planning type n'est encore défini pour « ${type.label} » : en attendant, la personne n'a pas de contrainte horaire.`
      : "Choisissez d'abord un type de contrat ; sans lui, la personne n'a pas de contrainte horaire.",
    perso:
      "Des horaires propres à cette personne, quel que soit le planning type : dessinez-les dans l'aperçu ci-dessous.",
    libre: "La personne peut être affectée à toute heure de ses jours (vacataire sans cycle).",
  };
  return (
    <div style={{ gridColumn: "1 / -1" }}>
      {mode ? (
        <fieldset className="mb-3">
          <legend className="form-label">Horaires de travail</legend>
          {(Object.keys(MODES_HORAIRES) as ModeHoraires[]).map((k) => (
            <div key={k} className="form-check mb-1">
              <input
                className="form-check-input"
                type="radio"
                name="horaires_mode"
                id={`f-horaires_mode_${k}`}
                value={k}
                defaultChecked={k === mode}
              />
              <label className="form-check-label" htmlFor={`f-horaires_mode_${k}`}>
                {MODES_HORAIRES[k]}
              </label>
              <div className="form-text mt-0">{aides[k]}</div>
            </div>
          ))}
          <div className="form-text">
            Hors de ses horaires, la personne n'est pas proposée automatiquement ; une affectation à
            la main reste possible, avec un avertissement.
          </div>
        </fieldset>
      ) : null}
      <SaisieSemaine
        saisie={saisie}
        apercu={mode === "contrat" ? (type?.horaires ?? null) : mode === "libre" ? null : saisie}
        type={type?.horaires ?? null}
        vide={
          mode === "contrat"
            ? "Pas de planning type pour ce contrat : disponible à toute heure"
            : undefined
        }
      />
    </div>
  );
}

/** Les mots d'une grille d'horaires : ceux du travail d'une personne ou de l'ouverture d'un espace. */
type MotsHoraires = {
  titre: string;
  repos: string;
  debut: string;
  fin: string;
  debut2: string;
  fin2: string;
  /** Sous la grille : ce que fait la case et à quoi sert la seconde plage. */
  note: string;
};

const MOTS_TRAVAIL: MotsHoraires = {
  titre: "Aperçu de la semaine",
  repos: "Repos",
  debut: "Début",
  fin: "Fin",
  debut2: "2e début",
  fin2: "2e fin",
  note: "Une case « Repos » cochée ignore les heures du jour. La seconde plage sert à la coupure méridienne.",
};

/** Les mots des horaires d'ouverture d'un espace. */
export const MOTS_OUVERTURE: MotsHoraires = {
  titre: "Horaires d'ouverture",
  repos: "Fermé",
  debut: "Ouverture",
  fin: "Fermeture",
  debut2: "2e ouverture",
  fin2: "2e fermeture",
  note: "Une case « Fermé » cochée ignore les heures du jour. La seconde plage sert à une fermeture en milieu de journée. Une fermeture à 00:00 signifie minuit. Les demandes hors horaires sont refusées.",
};

/**
 * La saisie d'une semaine d'horaires : l'aperçu où l'on dessine les plages (horaires.js), son
 * mode d'emploi, et la grille des heures au clavier, que le formulaire envoie
 * (`repos_<j>`, `h1_de_<j>`, `h1_a_<j>`, `h2_de_<j>`, `h2_a_<j>`, précédés de `prefixe`).
 * Commune aux horaires de travail du personnel et aux horaires d'ouverture des espaces.
 */
export function SaisieSemaine({
  saisie,
  apercu = saisie,
  type,
  vide,
  prefixe = "",
  mots = MOTS_TRAVAIL,
  titre = mots.titre,
}: {
  /** Ce que la grille au clavier affiche, jour par jour. */
  saisie: Horaires;
  /** Ce que l'aperçu dessine au chargement (la saisie, sauf pour un mode qui ne la lit pas). */
  apercu?: Horaires | null;
  type?: Horaires | null;
  vide?: string;
  prefixe?: string;
  mots?: MotsHoraires;
  /** L'intitulé au-dessus de l'aperçu (`null` : aucun). */
  titre?: string | null;
}) {
  return (
    <div data-horaires-bloc>
      {titre ? <div className="form-label">{titre}</div> : null}
      <SemaineHoraires
        horaires={apercu}
        vivant
        type={type}
        vide={vide}
        motRepos={mots.repos}
        prefixe={prefixe}
      />
      {/* Le mode d'emploi du dessin : montré par horaires.js quand l'aperçu est modifiable. */}
      <p className="form-text mt-0 mb-3" data-aide-dessin hidden>
        <Icone nom="pencil" taille={12} /> Dessinez directement dans l'aperçu : glissez sur une
        ligne pour créer une plage, glissez une barre pour la déplacer, tirez un de ses bords pour
        l'étirer, double-cliquez pour la retirer. Pour recopier une journée, utilisez le bouton de
        copie au bout de sa ligne, ou glissez le nom du jour sur un autre. Deux plages au plus par
        jour, par pas d'un quart d'heure.
      </p>
      {/* La grille de saisie : masquée par horaires.js hors du mode « personnalisés », et repliée
          par lui quand le dessin est possible (dépliée d'office sans script). Elle reste la saisie
          au clavier et à la minute près, et c'est elle que le formulaire envoie. */}
      <details className="grille-horaires" data-grille-perso open>
        <summary>
          <Icone nom="keyboard" taille={13} /> Saisir les heures au clavier
          <span className="grille-horaires-aide">à la minute près, ou sans souris</span>
        </summary>
        <div className="horaires-travail">
          <span className="entete">Jour</span>
          <span className="entete">{mots.repos}</span>
          <span className="entete">{mots.debut}</span>
          <span className="entete">{mots.fin}</span>
          <span className="entete">{mots.debut2}</span>
          <span className="entete">{mots.fin2}</span>
          {JOURS_ISO.map((j) => {
            const plages = saisie[String(j.iso)] ?? [];
            const repos = plages.length === 0;
            const [p1, p2] = plages;
            const champs: [string, string, string][] = [
              ["h1_de", p1?.[0] ?? "", mots.debut],
              ["h1_a", p1?.[1] ?? "", mots.fin],
              ["h2_de", p2?.[0] ?? "", mots.debut2],
              ["h2_a", p2?.[1] ?? "", mots.fin2],
            ];
            return (
              <Fragment key={j.iso}>
                <label className="jour" htmlFor={`f-${prefixe}h1_de_${j.iso}`}>
                  {j.long}
                </label>
                <div className="form-check m-0">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    name={`${prefixe}repos_${j.iso}`}
                    id={`f-${prefixe}repos_${j.iso}`}
                    defaultChecked={repos}
                    aria-label={`${j.long} : ${mots.repos.toLowerCase()}`}
                  />
                </div>
                {champs.map(([cle, val, libelle]) => (
                  <input
                    key={cle}
                    type="time"
                    name={`${prefixe}${cle}_${j.iso}`}
                    id={`f-${prefixe}${cle}_${j.iso}`}
                    className="form-control form-control-sm"
                    defaultValue={val}
                    step={300}
                    aria-label={`${j.long} : ${libelle.toLowerCase()}`}
                  />
                ))}
              </Fragment>
            );
          })}
        </div>
        <div className="form-text">{mots.note}</div>
      </details>
    </div>
  );
}

/** Les champs du contrat et des sites d'une personne (modale « Modifier la fiche »). */
export function ChampsContrat({
  p,
  types,
  sites,
}: {
  p: PersonneComplete;
  types: { id: number; label: string }[];
  sites: SiteRef[];
}) {
  const principal = p.sites.find((s) => s.principal)?.siteId ?? p.sites[0]?.siteId ?? null;
  return (
    <>
      <h6 className="mt-3 mb-2">Contrat et temps de travail</h6>
      <Grille colonnes={2}>
        <Select
          label="Type de contrat"
          name="contrat_type_id"
          valeur={p.contratTypeId}
          blank="Non renseigné"
          options={types.map((t) => [String(t.id), t.label])}
        />
        <Champ
          label="Quotité (%)"
          name="quotite"
          type="number"
          min={1}
          max={100}
          valeur={p.quotite}
          aide="100 = temps complet, 80 = quatre cinquièmes…"
        />
        <Champ
          label="Durée hebdomadaire (h)"
          name="heures_hebdo"
          type="number"
          step={0.5}
          min={1}
          max={48}
          valeur={p.heuresHebdo === null ? "" : String(p.heuresHebdo)}
          aide="Temps non complet : la durée du contrat (28 h…). Vide = 35 h × quotité."
        />
        <div />
        <Champ
          label="Début du contrat"
          name="contrat_debut"
          type="date"
          valeur={p.contratDebut ? ymdUtc(p.contratDebut) : ""}
        />
        <Champ
          label="Fin du contrat"
          name="contrat_fin"
          type="date"
          valeur={p.contratFin ? ymdUtc(p.contratFin) : ""}
          aide="Vide = sans terme. Hors de ces dates, la personne n'est jamais proposée."
        />
        <GrilleHorairesTravail
          horaires={p.horaires}
          mode={lireModeHoraires(p.horairesMode)}
          type={
            p.contratType
              ? {
                  label: p.contratType.label,
                  horaires: lireHoraires(p.contratType.planningType?.horaires),
                }
              : null
          }
        />
      </Grille>
      <h6 className="mt-3 mb-2">Sites d'intervention</h6>
      <Grille colonnes={2}>
        <Coches
          name="site"
          options={sites.map((s) => ({ value: s.id, label: s.name }))}
          cochees={p.sites.map((s) => s.siteId)}
          label="Sites où la personne peut être affectée"
        />
        <Select
          label="Site principal"
          name="site_principal"
          valeur={principal}
          blank="Le premier coché"
          options={sites.map((s) => [String(s.id), s.name])}
          aide="Passe en tête des candidats sur ce site."
        />
      </Grille>
    </>
  );
}

/** Les champs d'une absence (modale « Ajouter une absence »). */
export function ChampsAbsence({
  motifs,
  aujourdhui,
  valeurs,
}: {
  motifs: { id: number; label: string }[];
  aujourdhui: string;
  /** L'absence à corriger ; sans elle, une absence d'une journée entière ce jour-là. */
  valeurs?: SaisieAbsence & { motifId: number | null; note: string | null };
}) {
  const v = valeurs ?? {
    du: aujourdhui,
    au: aujourdhui,
    journee: true,
    heureDebut: "08:00",
    heureFin: "12:00",
    motifId: null,
    note: null,
  };
  return (
    <Grille colonnes={2}>
      <Select
        label="Motif"
        name="motif_id"
        blank="Sans motif"
        options={motifs.map((m) => [String(m.id), m.label])}
        valeur={v.motifId}
        pleine
      />
      <Champ label="Du" name="du" type="date" valeur={v.du} requis />
      <Champ label="Au (inclus)" name="au" type="date" valeur={v.au} aide="Vide = le même jour." />
      <div style={{ gridColumn: "1 / -1" }} className="form-check form-switch">
        <input
          className="form-check-input"
          type="checkbox"
          role="switch"
          name="journee"
          id="f-journee"
          defaultChecked={v.journee}
        />
        <label className="form-check-label" htmlFor="f-journee">
          Journée(s) entière(s)
        </label>
        <div className="form-text">
          Décochez pour indiquer des heures (demi-journée, rendez-vous).
        </div>
      </div>
      <Champ label="Heure de début" name="heure_debut" type="time" valeur={v.heureDebut} />
      <Champ label="Heure de fin" name="heure_fin" type="time" valeur={v.heureFin} />
      <Champ label="Note" name="note" valeur={v.note ?? ""} pleine placeholder="Facultatif" />
    </Grille>
  );
}

// ── Vue Jour : frise horaire ──

/**
 * Une vignette d'absence (hachurée). Avec `href`, elle ouvre la page de l'absence, où elle se
 * corrige ou se supprime.
 */
function Absence({ a, href }: { a: AbsenceDuJour; href?: string }) {
  const titre = `Absence${a.motif ? ` : ${a.motif}` : ""}`;
  const contenu = (
    <>
      <span className="evt-titre">
        <Icone nom="calendar-x" taille={10} /> {a.motif ?? "Absence"}
      </span>
      <span className="evt-heure">
        {a.debutMin === 0 && a.finMin === 1440 ? "Toute la journée" : serre(libellePlages([a]))}
      </span>
    </>
  );
  return href ? (
    <a href={href} className="evt evt--absence" title={`${titre} · modifier ou supprimer`}>
      {contenu}
    </a>
  ) : (
    <span className="evt evt--absence" title={titre}>
      {contenu}
    </span>
  );
}

/** L'adresse de la page d'une absence, avec le retour (« ?next=… ») de la page qui y mène. */
function hrefAbsence(personnelId: number, absenceId: number, suite: string): string {
  return `/personnel/personnes/${personnelId}/absence?absence=${absenceId}${suite ? `&${suite.slice(1)}` : ""}`;
}

/**
 * La vue Jour du planning de service : les heures en abscisse, une ligne par personne. La largeur
 * sert à lire le temps — qui est de service, à quelle heure, et où sont les trous.
 */
function FriseService({
  ferie = false,
  jour,
  personnes,
  vacations,
  etats,
  peutEditer,
  contexte,
  affectations,
  retour,
  heures,
}: {
  /** Le jour affiché est férié : grisé comme un week-end. */
  ferie?: boolean;
  jour: string;
  personnes: PersonneRow[];
  vacations: VacationRow[];
  etats: CreneauCouvert[];
  peutEditer: boolean;
  contexte: { personnes: PersonneAffectable[]; absences: AbsenceRef[] };
  affectations: AffectationRow[];
  retour?: string;
  /** Le décompte d'heures de la semaine de chaque personne (absent : non affiché). */
  heures?: (p: PersonneRow) => Decompte;
}) {
  const noms = new Map(personnes.map((p) => [p.id, nomPersonne(p)]));
  for (const v of vacations)
    if (!noms.has(v.personnelId)) noms.set(v.personnelId, nomPersonne(v.personnel));
  const affectables = new Map(contexte.personnes.map((p) => [p.id, p]));
  /** Pose un élément daté sur la journée (rien s'il ne la touche pas). */
  const poser = (
    i: { startAt: Date; endAt: Date },
    cle: string,
    rendu: ReactNode,
  ): ElementFrise[] => {
    const m = minutesDuJour(i, jour);
    return m ? [{ ...m, cle, rendu }] : [];
  };

  const aCouvrir = etats.flatMap((e) =>
    poser(
      e.creneau,
      `e${e.creneau.id}`,
      <ACouvrir e={e} jour={jour} noms={noms} retour={retour} />,
    ),
  );
  const lignes = personnes.map((p) => {
    const aff = affectables.get(p.id);
    const travail = aff ? periodesTravaillees(aff, jour, contexte.absences) : null;
    const duJour = aff ? absencesDuJour(contexte.absences, p.id, jour) : [];
    // Les mêmes fonds que la vue Semaine : repos grisé, journée d'absence hachurée.
    const fond = aff ? classeJour(aff, jour, contexte.absences) : "";
    const suiteAbsence = peutEditer
      ? retour
        ? `?next=${encodeURIComponent(retour)}`
        : ""
      : undefined;
    // Absente toute la journée : la ligne hachurée et sa mention, sans vignette d'absence.
    const absences = fond === "jour-absent" ? [] : duJour;
    const elements: ElementFrise[] = [
      ...vacations
        .filter((v) => v.personnelId === p.id)
        .flatMap((v) =>
          poser(v, `v${v.id}`, <Vac v={v} jour={jour} peutEditer={peutEditer} neutre />),
        ),
      ...affectations
        .filter((c) => (c.personnelId ?? (c.proposeAt ? c.personnelProposeId : null)) === p.id)
        .flatMap((c) => poser(c, `c${c.id}`, <Affectation c={c} jour={jour} retour={retour} />)),
    ];
    return {
      personne: p,
      elements,
      // Une absence couvre souvent la journée entière : elle se pose sur la frise sans l'élargir.
      absences: absences.map((a) => ({
        ...a,
        cle: `a${a.id}`,
        rendu: (
          <Absence
            a={a}
            href={suiteAbsence === undefined ? undefined : hrefAbsence(p.id, a.id, suiteAbsence)}
          />
        ),
      })),
      plages: travail?.etat === "travail" ? travail.plages : [],
      fond,
      absent:
        fond === "jour-absent" && duJour.length ? (
          <MentionAbsent
            personnelId={p.id}
            abs={duJour}
            suite={suiteAbsence}
            classe="frise-mention frise-mention--lien"
          />
        ) : null,
      mention:
        travail?.etat === "repos"
          ? "Repos"
          : travail?.etat === "hors_contrat"
            ? "Hors contrat"
            : undefined,
    };
  });
  const bornes = bornesFrise([...aCouvrir, ...lignes.flatMap((l) => [...l.elements, ...l.plages])]);
  const weekend = estWeekend(jour) || ferie ? "weekend" : undefined;

  return (
    <>
      <div className="planning planning-service planning-frise">
        <table style={styleFrise(bornes)}>
          <thead>
            <tr>
              <th className="col-espace">Personne</th>
              <th>
                <EnteteFrise bornes={bornes} libelle={enteteJour(jour)} />
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="col-espace">
                <div className="espace-cell">
                  <span className="pastille-icone">
                    <Icone nom="calendar-check" taille={13} />
                  </span>
                  <span className="cell2">
                    <span className="nom">À couvrir</span>
                    <small>Créneaux réservés</small>
                  </span>
                </div>
              </td>
              <td className={weekend}>
                <PisteFrise elements={aCouvrir} bornes={bornes} />
              </td>
            </tr>
            {lignes.map((l) => (
              <tr key={l.personne.id}>
                <td className="col-espace">
                  <EnteteLigne
                    p={l.personne}
                    h={heures?.(l.personne)}
                    peutEditer={peutEditer}
                    suite={retour ? `?next=${encodeURIComponent(retour)}` : ""}
                    retour={retour}
                  />
                </td>
                {/* Repos ou hors contrat : la ligne est grisée, comme la case de la vue Semaine. */}
                <td
                  className={l.fond === "jour-repos" || l.fond === "jour-absent" ? l.fond : weekend}
                >
                  <PisteFrise
                    elements={[...l.absences, ...l.elements]}
                    plages={l.plages}
                    titrePlage="Plage de travail du cycle, absences déduites"
                    mention={l.absent ? undefined : l.mention}
                    bornes={bornes}
                  />
                  {/* Rien à poser un jour de repos ou déjà absent toute la journée. Le bouton reste dans
                      la partie visible quand la frise défile en largeur. */}
                  {peutEditer && l.fond !== "jour-repos" && l.fond !== "jour-absent" ? (
                    <span className="cell-action-zone">
                      <a
                        href={`/personnel/personnes/${l.personne.id}/absence?date=${jour}${retour ? `&next=${encodeURIComponent(retour)}` : ""}`}
                        className="cell-action"
                        title={`Ajouter une absence à ${nomPersonne(l.personne)} ce jour`}
                        aria-label={`Ajouter une absence à ${nomPersonne(l.personne)} le ${enteteJour(jour)}`}
                      >
                        <Icone nom="calendar-x" taille={12} />
                      </a>
                    </span>
                  ) : null}
                  {l.absent ? <span className="frise-mention-zone">{l.absent}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <LegendeService frise />
    </>
  );
}
