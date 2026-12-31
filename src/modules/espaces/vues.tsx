/**
 * Sous-composants du module Espaces : formulaire complet, pastilles de statut et de
 * visibilité, avatars des gestionnaires, onglets de fiche.
 */

import { BoutonOuvrir, ModalAction } from "@/components/fiche";
import {
  Champ,
  Coches,
  Grille,
  Interrupteur,
  SectionForm,
  Select,
  Zone,
} from "@/components/formulaire";
import { Icone } from "@/components/icones";
import { Avatar, Chip, OuiNon } from "@/components/macros";
import type { Espace, Referential } from "@/generated/prisma/client";
import {
  COULEURS_ESPACE,
  ESPACE_SECTEURS,
  ESPACE_STATUS,
  JOURS_ISO,
  OPTION_UNITES,
} from "@/lib/constantes";
import { HORAIRES_DEFAUT, type Horaires, lireHoraires } from "@/lib/creneaux";
import { montantOuGratuit } from "@/lib/libelles";
import { MOTS_OUVERTURE, SaisieSemaine } from "@/modules/personnel/vues";
import type { SaisonHoraires } from "@/server/horaires";

/** La pastille de statut d'un espace (un espace désactivé est toujours « Inactif »). */
export function StatutEspace({ status, isActive }: { status: string; isActive: boolean }) {
  if (!isActive) return <Chip teinte="slate">Inactif</Chip>;
  const s = ESPACE_STATUS[status];
  return <Chip teinte={s?.teinte ?? "slate"}>{s?.label ?? status}</Chip>;
}

/** Public / interne, et les profils autorisés. */
/** Qui voit l'espace : sur le portail public, ou seulement en back-office. */
export function PastilleVisibilite({ isPublic }: { isPublic: boolean }) {
  return isPublic ? (
    <Chip teinte="emerald" titre="Visible sur le portail public">
      <Icone nom="globe" taille={11} /> Public
    </Chip>
  ) : (
    <Chip teinte="slate" titre="Réservé au back-office">
      <Icone nom="eye-off" taille={11} /> Interne
    </Chip>
  );
}

/**
 * Qui peut demander l'espace : tous les profils, ou une liste. En `resume` (listes), une seule
 * pastille « 3 profils » avec les noms au survol ; sinon une pastille par profil.
 */
export function OuvertA({
  allowedProfiles,
  libelles,
  resume = false,
}: {
  allowedProfiles: string[];
  libelles: Map<string, string>;
  resume?: boolean;
}) {
  const noms = allowedProfiles.map((c) => libelles.get(c) ?? c);
  if (!allowedProfiles.length)
    return (
      <Chip teinte="sky" titre="Tous les profils peuvent demander">
        Tous les profils
      </Chip>
    );
  if (resume)
    return (
      <Chip teinte="violet" titre={`Profils autorisés à demander : ${noms.join(", ")}`}>
        {noms.length === 1 ? noms[0] : `${noms.length} profils`}
      </Chip>
    );
  return (
    <span className="d-inline-flex flex-wrap gap-1">
      {noms.map((n) => (
        <Chip key={n} teinte="violet" titre="Profil autorisé à demander">
          {n}
        </Chip>
      ))}
    </span>
  );
}

/** Les gestionnaires en avatars empilés. */
export function PileGestionnaires({
  gestionnaires,
}: {
  gestionnaires: { user: { firstName: string; lastName: string }; role: string }[];
}) {
  if (!gestionnaires.length) return <span className="text-faint small">—</span>;
  const visibles = gestionnaires.slice(0, 4);
  return (
    <span className="avatar-pile">
      {visibles.map((g, i) => {
        const nom = `${g.user.firstName} ${g.user.lastName}`.trim();
        return <Avatar key={i} nom={nom} taille="sm" agent titre={`${nom} · ${g.role}`} />;
      })}
      {gestionnaires.length > 4 ? (
        <span className="avatar avatar-sm" title={`${gestionnaires.length - 4} de plus`}>
          +{gestionnaires.length - 4}
        </span>
      ) : null}
    </span>
  );
}

/** La barre d'onglets d'une fiche (Bootstrap Tab + public/js/onglets.js). */
export function Onglets({
  onglets,
}: {
  /** `teinte` : la couleur de l'icône (« amber », « or »…), celle du menu pour le même sujet. */
  onglets: { id: string; label: string; icone: string; nb?: number | null; teinte?: string }[];
}) {
  return (
    <div className="nav nav-onglets" data-onglets role="tablist">
      {onglets.map((o, i) => (
        <button
          key={o.id}
          type="button"
          className={`nav-link${i === 0 ? " active" : ""}`}
          id={`ong-${o.id}`}
          data-bs-toggle="tab"
          data-bs-target={`#vol-${o.id}`}
          role="tab"
          aria-controls={`vol-${o.id}`}
          aria-selected={i === 0 ? "true" : "false"}
          style={
            o.teinte
              ? ({
                  "--ico": `var(--${o.teinte}-text)`,
                  "--ico-fond": `var(--${o.teinte}-dim)`,
                  "--ico-nb": `var(--${o.teinte}-fort, var(--${o.teinte}-text))`,
                } as React.CSSProperties)
              : undefined
          }
        >
          <Icone nom={o.icone} taille={14} />
          {o.label}
          {o.nb !== undefined && o.nb !== null ? (
            <span className={o.nb > 0 ? "nb nb--teinte" : "nb"}>{o.nb}</span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

export function Volet({
  id,
  premier = false,
  children,
}: {
  id: string;
  premier?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`tab-pane fade${premier ? " show active" : ""}`}
      id={`vol-${id}`}
      role="tabpanel"
      aria-labelledby={`ong-${id}`}
    >
      {children}
    </div>
  );
}

/**
 * La saisie des horaires d'ouverture : la même que les horaires de travail du personnel (aperçu
 * où l'on dessine les plages, grille au clavier, deux plages par jour). `prefixe` : une saison.
 */
function GrilleHoraires({
  openHours,
  prefixe = "",
  titre = MOTS_OUVERTURE.titre,
}: {
  openHours: unknown;
  prefixe?: string;
  titre?: string | null;
}) {
  const h = lireHoraires(openHours) ?? HORAIRES_DEFAUT;
  const saisie: Horaires = Object.fromEntries(
    JOURS_ISO.map((j) => [String(j.iso), h[String(j.iso)] ?? []]),
  );
  return (
    <div style={{ gridColumn: "1 / -1" }}>
      <SaisieSemaine saisie={saisie} prefixe={prefixe} mots={MOTS_OUVERTURE} titre={titre} />
    </div>
  );
}

/**
 * Les horaires particuliers par saison : pour chaque saison en cours ou à venir, un
 * interrupteur et, s'il est coché, une grille propre à la saison (sinon ceux de l'espace).
 */
function HorairesSaisons({ saisons, base }: { saisons: SaisonHoraires[]; base: unknown }) {
  if (!saisons.length) return null;
  return (
    <div style={{ gridColumn: "1 / -1" }}>
      <div className="form-label">Horaires particuliers par saison</div>
      <div className="form-text mb-2">
        Pendant une saison cochée, ces horaires remplacent ceux de l'espace (période scolaire plus
        longue, été réduit…). Les saisons se gèrent dans Administration › Calendrier des saisons.
      </div>
      {saisons.map((s) => (
        <div key={s.id} className="mb-2">
          <Interrupteur
            label={`Saison ${s.label}`}
            name={`saison_${s.id}_actif`}
            coche={s.openHours !== null}
            attrs={{ "data-recurrence": `#horaires-saison-${s.id}` }}
          />
          <div id={`horaires-saison-${s.id}`} className="ms-4 mt-1">
            <GrilleHoraires openHours={s.openHours ?? base} prefixe={`s${s.id}_`} titre={null} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ChoixCouleur({ valeur }: { valeur: string }) {
  const actuelle = COULEURS_ESPACE.includes(valeur) ? valeur : COULEURS_ESPACE[0];
  return (
    <div>
      <div className="form-label">Couleur dans le planning</div>
      <div className="choix-couleur">
        {COULEURS_ESPACE.map((c) => (
          <span key={c}>
            <input
              type="radio"
              name="color"
              value={c}
              id={`couleur-${c.slice(1)}`}
              defaultChecked={c === actuelle}
            />
            <label
              htmlFor={`couleur-${c.slice(1)}`}
              style={{ background: c, display: "inline-block" }}
              title={c}
              aria-label={`Couleur ${c}`}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

export function FormulaireEspace({
  espace,
  action,
  csrf,
  sites,
  parents,
  natures,
  profils,
  siteParDefaut,
  saisons = [],
  secteurImpose = null,
}: {
  espace: Espace | null;
  action: string;
  csrf: string;
  sites: [string, string][];
  parents: { id: number; name: string; siteName: string }[];
  natures: Referential[];
  profils: Referential[];
  siteParDefaut?: number | null;
  /** Secteur de l'agent qui saisit : il ne crée et ne garde que des espaces de son secteur. */
  secteurImpose?: string | null;
  /** Les saisons en cours ou à venir, avec leurs horaires particuliers éventuels. */
  saisons?: SaisonHoraires[];
}) {
  return (
    <form method="POST" id="form-principal" action={action} data-double-envoi>
      <input type="hidden" name="csrf_token" value={csrf} />
      <SectionForm titre="Identité" icone="door-open">
        <Grille colonnes={3}>
          <Champ
            label="Nom de l'espace"
            name="name"
            valeur={espace?.name}
            requis
            autoComplete="off"
          />
          <Champ
            label="Libellé court"
            name="short_name"
            valeur={espace?.shortName}
            aide="Affiché dans le planning et les zones étroites, à côté du site. Vide = le nom."
            autoComplete="off"
          />
          <Champ
            label="Adresse courte (slug)"
            name="slug"
            valeur={espace?.slug}
            aide="Proposée d'après le nom ; adresse de l'espace sur le portail."
            attrs={{ "data-slug-de": "#f-name", pattern: "[a-z0-9\\-]+" }}
          />
          <Select
            label="Nature"
            name="nature_id"
            options={natures.map((n) => [String(n.id), n.label])}
            valeur={espace?.natureId}
            blank="— Non précisée —"
          />
          <Select
            label="Secteur"
            name="secteur"
            options={Object.entries(ESPACE_SECTEURS)
              .filter(([k]) => !secteurImpose || k === secteurImpose)
              .map(([k, v]) => [k, v.label])}
            valeur={espace?.secteur ?? secteurImpose ?? "salle"}
            requis
            aide="Sélections, statistiques et périmètre des agents : seuls les agents du même secteur, ou transversaux, s'y rattachent. Sans effet sur les règles de réservation."
          />
          <Select
            label="Site"
            name="site_id"
            options={sites}
            valeur={espace?.siteId ?? siteParDefaut ?? null}
            blank="— Choisir un site —"
            requis
          />
          <Select
            label="Espace parent"
            name="parent_id"
            options={parents.map((p) => [String(p.id), `${p.name} · ${p.siteName}`])}
            valeur={espace?.parentId}
            blank="— Aucun (espace entier) —"
            aide="Pour un sous-espace d'une salle modulable : réserver le parent bloque les sous-espaces."
          />
          <Champ
            label="Étage / niveau"
            name="floor"
            valeur={espace?.floor}
            placeholder="RDC, 1er…"
          />
          <Champ
            label="Capacité debout"
            name="capacity_standing"
            type="number"
            min={0}
            valeur={espace?.capacityStanding}
          />
          <Champ
            label="Capacité assise"
            name="capacity_seated"
            type="number"
            min={0}
            valeur={espace?.capacitySeated}
          />
          <Champ
            label="Surface (m²)"
            name="surface"
            type="number"
            min={0}
            step="0.1"
            valeur={espace?.surface}
          />
          <Zone
            label="Description"
            name="description"
            valeur={espace?.description}
            rows={4}
            placeholder="Présentation de l'espace, affichée sur le portail."
          />
          <ChoixCouleur valeur={espace?.color ?? COULEURS_ESPACE[0]} />
        </Grille>
      </SectionForm>

      <SectionForm
        titre="Visibilité"
        icone="eye"
        aide="Qui voit cet espace et qui peut le demander."
      >
        <Grille colonnes={2}>
          <Interrupteur
            label="Visible sur le portail public"
            name="is_public"
            coche={espace ? espace.isPublic : true}
            aide="Sinon, seuls les agents peuvent y créer des réservations."
          />
          <Interrupteur
            label="Demandes à valider par un agent"
            name="requires_validation"
            coche={espace ? espace.requiresValidation : true}
            aide="Décoché : une demande conforme est confirmée automatiquement."
          />
          <Coches
            label="Ouvert à : profils autorisés à demander (aucun coché = tous les profils)"
            name="profil"
            options={profils
              .filter((p) => p.code)
              .map((p) => ({ value: p.code as string, label: p.label }))}
            cochees={espace?.allowedProfiles ?? []}
          />
        </Grille>
      </SectionForm>

      <SectionForm
        titre="Règles de réservation"
        icone="clock"
        aide="Ces règles s'appliquent à chaque créneau demandé ; un agent peut passer outre le délai."
      >
        <Grille colonnes={4}>
          <GrilleHoraires openHours={espace?.openHours} />
          <HorairesSaisons saisons={saisons} base={espace?.openHours} />
          <Champ
            label="Pas des créneaux (min)"
            name="slot_step_min"
            type="number"
            min={5}
            step={5}
            valeur={espace?.slotStepMin ?? 30}
          />
          <Champ
            label="Durée minimale (min)"
            name="min_duration_min"
            type="number"
            min={0}
            step={5}
            valeur={espace?.minDurationMin ?? 60}
          />
          <Champ
            label="Durée maximale (min)"
            name="max_duration_min"
            type="number"
            min={0}
            step={5}
            valeur={espace?.maxDurationMin}
            aide="Vide = sans limite."
          />
          <Champ
            label="Caution (€)"
            name="caution_amount"
            type="number"
            min={0}
            step="0.01"
            valeur={espace?.cautionAmount ?? 0}
            aide="0 = aucune caution."
          />
          <Champ
            label="Valeur de référence (€/h)"
            name="valorisation_horaire"
            type="number"
            min={0}
            step="0.01"
            valeur={espace?.valorisationHoraire}
            aide="Pour la valorisation des avantages en nature (coût de revient ou valeur locative). Vide = grille tarifaire « tous profils »."
          />
          <Champ
            label="Délai minimal (jours)"
            name="delay_min_days"
            type="number"
            min={0}
            valeur={espace?.delayMinDays ?? 7}
            aide="Entre la demande et l'événement."
          />
          <Champ
            label="Horizon maximal (jours)"
            name="horizon_max_days"
            type="number"
            min={1}
            valeur={espace?.horizonMaxDays ?? 365}
            aide="Jusqu'où l'on peut réserver."
          />
          <Champ
            label="Montage avant (min)"
            name="buffer_before_min"
            type="number"
            min={0}
            step={5}
            valeur={espace?.bufferBeforeMin ?? 0}
          />
          <Champ
            label="Démontage après (min)"
            name="buffer_after_min"
            type="number"
            min={0}
            step={5}
            valeur={espace?.bufferAfterMin ?? 0}
          />
          <Champ
            label="Occupations simultanées"
            name="capacite_simultanee"
            type="number"
            min={1}
            valeur={espace?.capaciteSimultanee ?? 1}
            aide="1 = exclusif. Plus : espace partageable (pistes, couloirs de bassin, terrain multisport) ; un créneau est refusé seulement quand ce nombre de réservations se recouvrent déjà."
          />
          <Select
            label="Statut"
            name="status"
            options={Object.entries(ESPACE_STATUS).map(([k, v]) => [k, v.label])}
            valeur={espace?.status ?? "actif"}
            aide="« En travaux » et « Inactif » bloquent les nouvelles demandes."
          />
        </Grille>
        <Grille colonnes={2}>
          <Zone
            label="Règlement et conditions"
            name="rules"
            valeur={espace?.rules}
            rows={5}
            pleine={false}
            placeholder="Règles d'usage affichées à l'usager avant sa demande."
          />
          <Zone
            label="Consignes pratiques"
            name="instructions"
            valeur={espace?.instructions}
            rows={5}
            pleine={false}
            placeholder="Remise des clés, alarme, ménage… envoyées avec la confirmation."
          />
        </Grille>
      </SectionForm>
    </form>
  );
}

type Prestation = {
  id: number;
  label: string;
  description: string | null;
  montant: number;
  unite: string;
  mandatory: boolean;
  isActive: boolean;
};

/**
 * Le tableau des prestations, d'un espace ou de tous (`commune`). `action` est l'adresse
 * POST qui reçoit `faire` (ajouter · modifier · supprimer · ordonner) ; les modales viennent de
 * `ModalesPrestations`, à placer hors de tout formulaire.
 */
export function TablePrestations({
  options,
  action,
  csrf,
  peutEditer,
}: {
  options: Prestation[];
  action: string;
  csrf: string;
  peutEditer: boolean;
}) {
  // Une seule ligne ne se range pas.
  const triable = peutEditer && options.length > 1;
  return (
    <div className="table-responsive">
      {triable ? (
        <form method="POST" action={action} id="form-ordre-prestations" className="d-none">
          <input type="hidden" name="csrf_token" value={csrf} />
          <input type="hidden" name="faire" value="ordonner" />
          <input type="hidden" name="ordre" />
        </form>
      ) : null}
      <table className="table table-hover">
        <thead>
          <tr>
            {triable ? <th className="col-poignee" aria-label="Ordre" /> : null}
            <th>Prestation</th>
            <th className="text-end">Montant</th>
            <th>Unité</th>
            <th>Obligatoire</th>
            <th>Active</th>
            <th />
          </tr>
        </thead>
        <tbody data-tri={triable ? "#form-ordre-prestations" : undefined}>
          {options.map((o) => (
            <tr key={o.id} className={o.isActive ? "" : "text-muted"} data-tri-id={o.id}>
              {triable ? (
                <td className="col-poignee">
                  <button
                    type="button"
                    className="poignee"
                    data-tri-poignee
                    title="Glisser pour déplacer"
                    aria-label={`Déplacer « ${o.label} » : glissez, ou flèches haut et bas`}
                  >
                    <Icone nom="grip-vertical" taille={16} />
                  </button>
                </td>
              ) : null}
              <td>
                <span className="cell2">
                  <span className="fw-medium">{o.label}</span>
                  {o.description ? <small>{o.description}</small> : null}
                </span>
              </td>
              <td className="text-end tabular">{montantOuGratuit(o.montant)}</td>
              <td>{OPTION_UNITES[o.unite] ?? o.unite}</td>
              <td>
                <OuiNon v={o.mandatory} />
              </td>
              <td>
                <OuiNon v={o.isActive} />
              </td>
              <td className="actions">
                {peutEditer ? (
                  <div className="row-actions">
                    <BoutonOuvrir
                      cible={`modal-option-${o.id}`}
                      libelle="Modifier"
                      icone="pencil"
                      classe="btn-ghost btn-sm"
                      sansTexte
                    />
                    <form method="POST" action={action} className="d-inline">
                      <input type="hidden" name="csrf_token" value={csrf} />
                      <input type="hidden" name="faire" value="supprimer" />
                      <input type="hidden" name="option_id" value={o.id} />
                      <button
                        type="submit"
                        className="btn btn-ghost btn-ghost-danger btn-icone btn-sm"
                        title="Supprimer"
                        aria-label="Supprimer"
                        data-confirm={`Supprimer la prestation « ${o.label} » ? Si des dossiers l'utilisent, elle sera seulement désactivée.`}
                      >
                        <Icone nom="trash-2" taille={14} />
                      </button>
                    </form>
                  </div>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Les modales d'ajout (`modal-option`) et de modification (`modal-option-<id>`). */
export function ModalesPrestations({
  options,
  action,
  csrf,
  commune = false,
}: {
  options: Prestation[];
  action: string;
  csrf: string;
  commune?: boolean;
}) {
  return (
    <>
      <ModalAction
        id="modal-option"
        titre="Ajouter une prestation"
        action={action}
        csrf={csrf}
        bouton="Ajouter"
        icone="plus"
      >
        <input type="hidden" name="faire" value="ajouter" />
        <FormPrestation option={null} suffixe="new" commune={commune} />
      </ModalAction>
      {options.map((o) => (
        <ModalAction
          key={o.id}
          id={`modal-option-${o.id}`}
          titre={`Modifier « ${o.label} »`}
          action={action}
          csrf={csrf}
        >
          <input type="hidden" name="faire" value="modifier" />
          <input type="hidden" name="option_id" value={o.id} />
          <FormPrestation option={o} suffixe={String(o.id)} commune={commune} />
        </ModalAction>
      ))}
    </>
  );
}

/** Les champs d'une prestation ; `suffixe` distingue les identifiants d'une modale à l'autre. */
function FormPrestation({
  option,
  suffixe,
  commune,
}: {
  option: Omit<Prestation, "id"> | null;
  suffixe: string;
  commune: boolean;
}) {
  return (
    <Grille colonnes={2}>
      <Champ
        label="Libellé"
        name="label"
        id={`opt-label-${suffixe}`}
        valeur={option?.label}
        requis
        pleine
      />
      <Zone
        label="Description"
        name="description"
        id={`opt-desc-${suffixe}`}
        valeur={option?.description}
        rows={2}
        maxLength={300}
      />
      <Champ
        label="Montant (€)"
        name="montant"
        id={`opt-montant-${suffixe}`}
        type="number"
        min={0}
        step="0.01"
        valeur={option?.montant ?? 0}
      />
      <Select
        label="Unité"
        name="unite"
        id={`opt-unite-${suffixe}`}
        options={Object.entries(OPTION_UNITES)}
        valeur={option?.unite ?? "forfait"}
      />
      <Interrupteur
        label="Obligatoire"
        name="mandatory"
        id={`opt-mandatory-${suffixe}`}
        coche={option?.mandatory ?? false}
        aide={
          commune
            ? "Imposée à toute réservation, quel que soit l'espace."
            : "Imposée à toute réservation de l'espace."
        }
      />
      <Interrupteur
        label="Active"
        name="is_active"
        id={`opt-active-${suffixe}`}
        coche={option?.isActive ?? true}
      />
    </Grille>
  );
}
