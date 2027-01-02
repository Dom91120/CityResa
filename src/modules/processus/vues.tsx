/**
 * Circuits et services : éléments d'écran partagés (saisie d'une condition, logigramme,
 * pastilles de contrôle).
 */
import { useId } from "react";
import { Icone } from "@/components/icones";
import { Chip } from "@/components/macros";
import {
  A_ECHEANCE,
  type Condition,
  type Critere,
  CYCLES,
  criteresDe,
  type Definition,
  decrireCondition,
  type Etape,
  type EtatEtape,
  type Libelles,
  libelleIntervenant,
  MOMENTS,
  type Moment,
  NATURES,
  type Nature,
  type Objet,
  RETENU,
  REUNIONS,
  type Referentiel,
} from "@/lib/circuits";
import { type CleReglage, DEMANDEURS, diagrammeDe, type Noeud } from "@/lib/diagramme-circuit";

const GROUPES: Critere["groupe"][] = ["Espace", "Demandeur", "Dossier"];

/**
 * La saisie d'une condition : un réglage par critère (indifférent par défaut), réunis par
 * « et » ou par « ou ». Sans script : chaque critère a le champ qui convient à son type.
 */
export function ChampsCondition({
  condition,
  options,
  prefixe = "",
  objet = "reservation",
}: {
  condition: Condition | null;
  options: Record<string, [string, string][]>;
  prefixe?: string;
  /** Le type de dossier : il fixe les critères proposés. */
  objet?: Objet;
}) {
  const criteres = criteresDe(objet);
  const test = (cle: string) => condition?.tests.find((t) => t.champ === cle);
  return (
    <div className="condition">
      <div className="condition-mode">
        <label>
          <input
            type="radio"
            name={`${prefixe}mode`}
            value="tous"
            defaultChecked={condition?.mode !== "un"}
          />{" "}
          Tous les critères renseignés doivent être vrais
        </label>
        <label>
          <input
            type="radio"
            name={`${prefixe}mode`}
            value="un"
            defaultChecked={condition?.mode === "un"}
          />{" "}
          Un seul suffit
        </label>
      </div>
      {GROUPES.filter((g) => criteres.some((c) => c.groupe === g)).map((g) => (
        <fieldset key={g} className="condition-groupe">
          <legend>{g}</legend>
          {criteres
            .filter((c) => c.groupe === g)
            .map((c) => {
              const t = test(c.cle);
              const nom = `${prefixe}c_${c.cle}`;
              const ident = `${prefixe}crit-${c.cle}`;
              return (
                <div key={c.cle} className="condition-ligne">
                  <label
                    className="condition-label"
                    htmlFor={c.type === "liste" ? undefined : ident}
                  >
                    {c.label}
                    {c.aide ? <small>{c.aide}</small> : null}
                  </label>
                  {c.type === "bool" ? (
                    <select
                      name={nom}
                      id={ident}
                      className="form-select form-select-sm"
                      defaultValue={t?.op === "est" ? (t.valeur ? "1" : "0") : ""}
                    >
                      <option value="">Indifférent</option>
                      <option value="1">Oui</option>
                      <option value="0">Non</option>
                    </select>
                  ) : c.type === "nombre" ? (
                    <span className="condition-nombre">
                      <select
                        name={`${prefixe}o_${c.cle}`}
                        className="form-select form-select-sm"
                        defaultValue={t && t.op !== "est" && t.op !== "parmi" ? t.op : ""}
                        aria-label={`${c.label} : comparaison`}
                      >
                        <option value="">Indifférent</option>
                        <option value="min">au moins</option>
                        <option value="max">au plus</option>
                      </select>
                      <input
                        type="number"
                        name={nom}
                        id={ident}
                        className="form-control form-control-sm"
                        defaultValue={t && typeof t.valeur === "number" ? t.valeur : ""}
                        step="any"
                      />
                      {c.unite ? <span className="text-muted small">{c.unite}</span> : null}
                    </span>
                  ) : (
                    <details className="condition-liste" open={Boolean(t) || undefined}>
                      <summary>
                        {t?.op === "parmi" ? `${t.valeur.length} retenu(s)` : "Indifférent"}
                      </summary>
                      <div className="coches">
                        {(c.options ?? options[c.cle] ?? []).map(([v, l]) => (
                          <label key={v}>
                            <input
                              type="checkbox"
                              name={nom}
                              value={v}
                              defaultChecked={t?.op === "parmi" && t.valeur.includes(v)}
                            />
                            {l}
                          </label>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              );
            })}
        </fieldset>
      ))}
    </div>
  );
}

export function PastilleNature({ nature }: { nature: Nature }) {
  const n = NATURES[nature];
  return (
    <Chip teinte={n.teinte}>
      <Icone nom={n.icone} taille={12} /> {n.label}
    </Chip>
  );
}

const ETATS: Record<EtatEtape, [string, string]> = {
  a_demander: ["À demander", "slate"],
  ouverte: ["En attente", "amber"],
  validee: ["Accordé", "emerald"],
  refusee: ["Refusé", "red"],
};

export function PastilleEtat({ etat, nature }: { etat: EtatEtape; nature: Nature }) {
  const [, teinte] = ETATS[etat];
  const libelle =
    etat === "validee"
      ? NATURES[nature].issues[0]
      : etat === "refusee"
        ? NATURES[nature].issues[1]
        : ETATS[etat][0];
  return (
    <Chip teinte={teinte} dot>
      {libelle}
    </Chip>
  );
}

/** Ce que la fiche d'un circuit ajoute au logigramme pour qu'il se règle sur place. */
export type ReglageLogigramme = {
  /** Lignes ajoutées à la case d'aiguillage (ordre d'examen, service). */
  entree?: string[];
  /** Le bouton de la case d'aiguillage. */
  actionsEntree?: React.ReactNode;
  /** L'adresse de « Naissance d'une demande » : un crayon sur ce réglage, lu dans le dessin. */
  lienNaissance?: string;
  /** Les boutons d'un contrôle. */
  actionsEtape?: (e: Etape) => React.ReactNode;
  /** L'adresse du formulaire d'un contrôle. */
  lienEtape?: (e: Etape) => string;
  /** Le bouton qui retire ou remet un réglage du parcours, là où il se lit. */
  bascule?: (cle: Exclude<CleReglage, "naissance">, actif: boolean) => React.ReactNode;
  /** L'adresse d'un nouveau contrôle à ce moment : un « + » à chaque endroit du dessin. */
  ajout?: (moment: Moment) => string;
};

/** Une forme du logigramme : borne, losange, action ou contrôle. */
function Case({
  n,
  acteurs,
  referentiel,
  libelles,
  reglage,
}: {
  n: Noeud;
  /** Le nom du demandeur et celui du service, écrits en tête de leurs actions. */
  acteurs: Record<"demandeur" | "service", string>;
  referentiel: Referentiel;
  libelles: Libelles;
  reglage?: ReglageLogigramme;
}) {
  const place = { left: n.x, top: n.y, width: n.l, height: n.h };
  if (n.genre === "jonction") return null;
  if (n.genre === "ajout")
    return reglage?.ajout && n.moment ? (
      <a
        href={reglage.ajout(n.moment)}
        className="diag-ajout"
        style={place}
        title={`Ajouter un contrôle ici (${MOMENTS[n.moment].toLowerCase()})`}
        aria-label={`Ajouter un contrôle ici (${MOMENTS[n.moment].toLowerCase()})`}
      >
        <Icone nom="plus" taille={14} />
      </a>
    ) : null;
  const r = n.reglage;
  // La naissance a trois réponses : un crayon ouvre son formulaire. Les autres réglages se
  // retirent ou se remettent d'un clic.
  const crayon = !r ? null : r.cle === "naissance" ? (
    reglage?.lienNaissance ? (
      <a
        href={reglage.lienNaissance}
        className="btn btn-ghost btn-icone btn-sm"
        title="Modifier la naissance d'une demande"
        aria-label={`Modifier la naissance d'une demande : ${n.titre ?? n.texte}`}
      >
        <Icone nom="pencil" taille={14} />
      </a>
    ) : null
  ) : (
    (reglage?.bascule?.(r.cle, r.actif) ?? null)
  );
  if (n.genre === "note")
    return (
      <div className="diag-note" style={{ left: n.x, top: n.y, maxWidth: n.l, height: n.h }}>
        <Icone nom="sliders-horizontal" taille={12} />
        <span title={n.texte}>{n.texte}</span>
        {crayon ? <span className="diag-actions">{crayon}</span> : null}
      </div>
    );
  if (n.genre === "debut" || n.genre === "fin")
    return (
      <div className="diag-borne" style={place}>
        {n.titre}
      </div>
    );
  if (n.genre === "decision")
    return (
      <div className="diag-question" style={place}>
        <span>{n.titre}</span>
        {crayon ? <span className="diag-actions">{crayon}</span> : null}
      </div>
    );
  if (n.genre === "action")
    return (
      <div className="diag-case diag-action" style={place}>
        {n.acteur ? (
          <span className="diag-tete">
            <span className="diag-acteur" title={acteurs[n.acteur]}>
              <Icone nom={n.acteur === "demandeur" ? "user-round" : "building-2"} taille={12} />
              <span>{acteurs[n.acteur]}</span>
            </span>
            {crayon ? <span className="diag-actions">{crayon}</span> : null}
          </span>
        ) : null}
        <strong title={n.titre}>{n.titre}</strong>
        {n.statuts?.length ? (
          <span className="diag-ligne">
            {n.statuts.map((s) => (
              <Chip key={s.label} teinte={s.teinte}>
                {s.label}
              </Chip>
            ))}
          </span>
        ) : n.texte ? (
          <span className="diag-ligne" title={n.texte}>
            {n.texte}
          </span>
        ) : null}
      </div>
    );
  const e = n.etape;
  if (!e) return null;
  const nature = NATURES[e.nature];
  const qui = libelleIntervenant(e.intervenant, referentiel);
  const details = [
    nature.bloquante ? `retient ${RETENU[e.moment]}` : "ne retient rien",
    e.reunion !== "un" ? REUNIONS[e.reunion].court : "",
    e.delaiJours ? `sous ${e.delaiJours} j` : "",
    e.aEcheance === "accord" ? A_ECHEANCE.accord.court : "",
    e.copie ? `en copie : ${libelleIntervenant(e.copie, referentiel)}` : "",
    e.consigne ? "avec consigne" : "",
    e.joindre ? "document joint" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const moment = MOMENTS[e.moment];
  const condition =
    (e.condition?.tests.length ?? 0) > 0 ? decrireCondition(e.condition, libelles) : "";
  return (
    <div
      className={`diag-case diag-controle${nature.bloquante ? " diag-bloque" : ""}`}
      style={place}
    >
      <span className="diag-tete">
        <span className="diag-acteur" title={qui}>
          <Icone nom="user-round" taille={12} />
          <span>{qui}</span>
        </span>
        {reglage?.actionsEtape ? (
          <span className="diag-actions">{reglage.actionsEtape(e)}</span>
        ) : null}
      </span>
      <strong title={e.libelle}>
        {reglage?.lienEtape ? <a href={reglage.lienEtape(e)}>{e.libelle}</a> : e.libelle}
        <PastilleNature nature={e.nature} />
      </strong>
      <span className="diag-ligne" title={moment}>
        {moment}
      </span>
      {details ? (
        <span className="diag-ligne" title={details}>
          {details}
        </span>
      ) : null}
      {condition ? (
        <span className="diag-condition" title={condition}>
          <Icone nom="filter" taille={12} />
          <span>Seulement si : {condition}</span>
        </span>
      ) : null}
    </div>
  );
}

/**
 * Le logigramme d'un circuit (`diagrammeDe`) : une colonne du « Début » à la « Fin », un
 * rectangle par action, un losange par question, les contrôles à leur place.
 * Avec `reglage`, c'est la fiche du circuit : l'aiguillage et chaque contrôle portent leurs
 * boutons, et l'on ajoute un contrôle avant ou après la décision.
 */
export function Logigramme({
  definition,
  referentiel,
  libelles,
  parDefaut,
  objet = "reservation",
  reglage,
}: {
  definition: Definition;
  referentiel: Referentiel;
  libelles: Libelles;
  parDefaut: boolean;
  objet?: Objet;
  reglage?: ReglageLogigramme;
}) {
  const pointe = useId();
  const service = definition.serviceId ? referentiel.services.get(definition.serviceId) : null;
  const sans = CYCLES[objet].sansService;
  const acteurs = {
    demandeur: DEMANDEURS[objet],
    service: service ? service.name : `${sans.charAt(0).toUpperCase()}${sans.slice(1)}`,
  };
  const d = diagrammeDe(objet, definition, { ajouts: Boolean(reglage?.ajout) });
  return (
    <div className="diag">
      <div className="logi-noeud logi-entree">
        <Icone nom="git-fork" taille={15} />
        <div>
          <strong>Aiguillage</strong>
          <span>
            {parDefaut
              ? "Tout dossier qu'aucun autre circuit ne prend"
              : decrireCondition(definition.condition, libelles, "Aucune règle : aucun dossier")}
          </span>
          {reglage?.entree?.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
        {reglage?.actionsEntree ? (
          <div className="logi-actions">{reglage.actionsEntree}</div>
        ) : null}
      </div>
      <div className="diag-cadre">
        <div className="diag-plan" style={{ width: d.largeur, height: d.hauteur }}>
          <svg
            className="diag-fleches"
            width={d.largeur}
            height={d.hauteur}
            viewBox={`0 0 ${d.largeur} ${d.hauteur}`}
            aria-hidden="true"
          >
            <defs>
              <marker
                id={pointe}
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M0 0 L8 4 L0 8 z" />
              </marker>
            </defs>
            {d.fleches.map((f) => (
              <polyline
                key={f.points.map((p) => p.join(",")).join(" ")}
                points={f.points.map((p) => p.join(",")).join(" ")}
                markerEnd={f.sansPointe ? undefined : `url(#${pointe})`}
              />
            ))}
            {d.noeuds
              .filter((n) => n.genre === "decision")
              .map((n) => (
                <polygon
                  key={n.id}
                  points={`${n.x + n.l / 2},${n.y} ${n.x + n.l},${n.y + n.h / 2} ${n.x + n.l / 2},${n.y + n.h} ${n.x},${n.y + n.h / 2}`}
                />
              ))}
          </svg>
          {d.fleches.map((f) =>
            f.garde ? (
              <span
                key={`${f.garde.texte}-${f.garde.x}-${f.garde.y}`}
                className={`diag-garde diag-garde-${f.garde.ancre} diag-${f.garde.texte}`}
                style={{ left: f.garde.x, top: f.garde.y }}
              >
                {f.garde.texte}
              </span>
            ) : null,
          )}
          {d.noeuds.map((n) => (
            <Case
              key={n.id}
              n={n}
              acteurs={acteurs}
              referentiel={referentiel}
              libelles={libelles}
              reglage={reglage}
            />
          ))}
        </div>
      </div>
      <p className="text-muted small mb-0 mt-2">{d.note}</p>
    </div>
  );
}
