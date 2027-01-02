/**
 * Processus et circuits : éléments d'écran partagés (saisie d'une condition, logigramme,
 * pastilles de contrôle).
 */
import { Fragment } from "react";
import { Icone } from "@/components/icones";
import { Chip } from "@/components/macros";
import {
  A_ECHEANCE,
  type Condition,
  type Critere,
  CYCLES,
  casesDe,
  criteresDe,
  type Definition,
  decrireCondition,
  type Emplacement,
  type Etape,
  type EtatEtape,
  emplacementDe,
  type Libelles,
  libelleIntervenant,
  MOMENTS,
  type Moment,
  momentsDe,
  NATURES,
  type Nature,
  type Objet,
  passeEnCommission,
  RETENU,
  REUNIONS,
  type Referentiel,
} from "@/lib/circuits";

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
  /** Réglages de parcours, dits dans la case qu'ils touchent (par clé de case). */
  notes?: Record<string, string[] | undefined>;
  /** Les boutons d'un contrôle. */
  actionsEtape?: (e: Etape) => React.ReactNode;
  /** L'adresse du formulaire d'un contrôle. */
  lienEtape?: (e: Etape) => string;
  /** L'adresse d'un nouveau contrôle à ce moment : un bouton d'ajout par emplacement. */
  ajout?: (moment: Moment) => string;
};

/**
 * Le logigramme d'un circuit : son cycle (celui de son parcours), et les contrôles qu'il y
 * insère. Avec `reglage`, chaque case porte ses boutons : c'est la fiche du circuit.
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
  const service = definition.serviceId ? referentiel.services.get(definition.serviceId) : null;
  const cases = casesDe(objet, definition.parcours, passeEnCommission(definition));
  // Les contrôles d'une annulation ou d'une réquisition viennent après l'acceptation.
  const avant = definition.etapes.filter((e) => emplacementDe(e.moment) === "avant");
  const apres = definition.etapes.filter((e) => emplacementDe(e.moment) === "apres");
  const notes = (l?: string[]) => l?.map((n) => <span key={n}>{n}</span>);
  const ajout = (ou: Emplacement) => {
    const moments = momentsDe(objet, ou);
    if (!reglage?.ajout || !moments.length) return null;
    const quand =
      moments.length === 1
        ? MOMENTS[moments[0]].toLowerCase()
        : ou === "avant"
          ? "avant la décision"
          : "après la décision";
    return (
      <li key={`ajout-${ou}`} className="logi-noeud logi-etape logi-ajout">
        <a href={reglage.ajout(moments[0])}>
          <Icone nom="plus" taille={14} /> Ajouter un contrôle {quand}
        </a>
      </li>
    );
  };
  const noeud = (e: Etape) => {
    const n = NATURES[e.nature];
    // Un contrôle sous condition est un détour : les autres dossiers passent tout droit.
    const detour = (e.condition?.tests.length ?? 0) > 0;
    const details = [
      e.reunion !== "un" ? REUNIONS[e.reunion].court : "",
      e.delaiJours ? `sous ${e.delaiJours} j` : "",
      e.aEcheance === "accord" ? A_ECHEANCE.accord.court : "",
      e.copie ? `en copie : ${libelleIntervenant(e.copie, referentiel)}` : "",
      e.consigne ? "avec consigne" : "",
      e.joindre ? "document joint" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    return (
      <li
        key={e.cle}
        className={`logi-noeud logi-etape logi-${n.bloquante ? "bloque" : "libre"}${detour ? " logi-detour" : ""}`}
      >
        <Icone nom={n.icone} taille={15} />
        <div>
          <span className="logi-tete">
            <span className="logi-acteur">
              <Icone nom="user-round" taille={12} />
              {libelleIntervenant(e.intervenant, referentiel)}
            </span>
            {detour ? (
              <span className="logi-garde">
                <Icone nom="filter" taille={12} />
                Seulement si : {decrireCondition(e.condition, libelles)}
              </span>
            ) : null}
          </span>
          <strong>
            {reglage?.lienEtape ? <a href={reglage.lienEtape(e)}>{e.libelle}</a> : e.libelle}{" "}
            <PastilleNature nature={e.nature} />
          </strong>
          <span>
            {MOMENTS[e.moment]}
            {detour ? "" : " · pour tous les dossiers"}
            {n.bloquante ? ` · retient ${RETENU[e.moment]}` : " · ne retient rien"}
          </span>
          {details ? <span>{details}</span> : null}
        </div>
        {reglage?.actionsEtape ? (
          <div className="logi-actions">{reglage.actionsEtape(e)}</div>
        ) : null}
      </li>
    );
  };
  return (
    <ol className="logigramme">
      <li className="logi-noeud logi-entree">
        <Icone nom="git-fork" taille={15} />
        <div>
          <strong>Aiguillage</strong>
          <span>
            {parDefaut
              ? "Tout dossier qu'aucun autre circuit ne prend"
              : decrireCondition(definition.condition, libelles, "Aucune règle : aucun dossier")}
          </span>
          {notes(reglage?.entree)}
        </div>
        {reglage?.actionsEntree ? (
          <div className="logi-actions">{reglage.actionsEntree}</div>
        ) : null}
      </li>
      {cases.map((k) => (
        <Fragment key={k.cle}>
          <li className="logi-noeud logi-socle">
            <Icone nom={k.icone} taille={15} />
            <div>
              <strong>
                {k.titre}
                {k.statuts.map((s) => (
                  <Chip key={s.label} teinte={s.teinte}>
                    {s.label}
                  </Chip>
                ))}
              </strong>
              <span>
                {k.instruit
                  ? `Instruction par ${service ? service.name : CYCLES[objet].sansService} : ${k.texte}`
                  : k.texte}
              </span>
              {notes(reglage?.notes?.[k.cle])}
              {k.sorties.length ? (
                <span className="logi-sorties">
                  Peut aussi finir :
                  {k.sorties.map((s) => (
                    <Chip key={s.label} teinte={s.teinte}>
                      {s.label}
                    </Chip>
                  ))}
                </span>
              ) : null}
            </div>
          </li>
          {k.suivi === "avant" ? [...avant.map(noeud), ajout("avant")] : null}
          {k.suivi === "apres" ? [...apres.map(noeud), ajout("apres")] : null}
        </Fragment>
      ))}
    </ol>
  );
}
