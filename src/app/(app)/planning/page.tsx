import { BoutonOuvrir, ModalAction } from "@/components/fiche";
import { Icone } from "@/components/icones";
import { SegTabs, urlAvec, VideBloc } from "@/components/liste";
import { ScriptDiffere } from "@/components/scripts";
import { lienApercu } from "@/lib/apercu-pdf";
import { nomCourt } from "@/lib/libelles";
import { todayParisISO } from "@/lib/paris-time";
import {
  filtrerEvts,
  lireCouleur,
  lireFiltresEvts,
  lireGroupe,
  lireVuesEnregistrees,
  qsVue,
  resumeFiltres,
} from "@/lib/planning-vues";
import {
  FiltreChoix,
  FiltreCouleur,
  FiltreCreneaux,
  FiltreEspaces,
  FiltreSites,
  SelecteurPeriode,
} from "@/modules/planning/filtres";
import { VueListe } from "@/modules/planning/liste";
import {
  ETENDUES,
  espacesDuPerimetre,
  espacesPlanning,
  fenetreDemandee,
  lireFiltresPlanning,
  occupationsPlanning,
  periodeAffichee,
  type Vue,
} from "@/modules/planning/server";
import { LegendePlanning, VueJour, VueMois, VueSemaine } from "@/modules/planning/vues";
import { feriesEntre, vacancesEntre } from "@/server/calendrier";
import { contexteModule } from "@/server/module";
import { param } from "@/server/paging";
import { optionsServices } from "@/server/services";

export const metadata = { title: "Planning - CityRésa" };

const VUES: [Vue, string][] = [
  ["semaine", "Semaine"],
  ["mois", "Mois"],
  ["jour", "Jour"],
  ["liste", "Liste"],
];

export default async function PlanningPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const page = await contexteModule("planning");
  const params = await searchParams;
  const fen = fenetreDemandee(params);
  const filtres = lireFiltresPlanning(params);
  const filtresEvts = lireFiltresEvts(params);
  const couleur = lireCouleur(param(params, "couleur"));
  const groupe = lireGroupe(param(params, "groupe"));
  // Le regroupement vaut pour les grilles d'espaces (semaine, jour).
  const seGroupe = fen.vue === "semaine" || fen.vue === "jour";
  const vuesEnregistrees = lireVuesEnregistrees(page.user.listPrefs);
  const qsActuelle = qsVue(page.search);
  // Dates libres de la vue Liste : la période se saisit par ses deux jours, dans son cadre.
  const [texteDebut, texteFin] = periodeAffichee(fen).split(" au ");
  const periodeLibre =
    fen.vue === "liste" && fen.etendue === "libre" && fen.au && texteDebut && texteFin
      ? // Le premier jour porte son année : les deux dates se saisissent séparément.
        {
          texteDebut: `${texteDebut}/${fen.date.slice(0, 4)}`,
          texteFin: `au ${texteFin}`,
          au: fen.au,
        }
      : undefined;
  const [espaces, tous, services] = await Promise.all([
    espacesPlanning(page.user, filtres),
    espacesDuPerimetre(page.user, true),
    optionsServices(),
  ]);
  const occupations = await occupationsPlanning(
    espaces.map((e) => e.id),
    fen,
  );
  const blocages = occupations.blocages;
  const creneaux = filtrerEvts(occupations.creneaux, filtresEvts);
  const masques = occupations.creneaux.length - creneaux.length;
  const secteur = filtres.secteur ?? "";
  const resume = resumeFiltres(filtresEvts, secteur, services, page.features);
  const aujourdhui = todayParisISO();
  const peutEditer = page.user.canEdit("reservations");
  const retour = `${page.pathname}${page.search.toString() ? `?${page.search.toString()}` : ""}`;
  const lien = (modifs: Record<string, string | null>) =>
    urlAvec(page.pathname, page.search, modifs);
  const sites = [...new Map(tous.map((e) => [e.site.id, e.site])).values()];
  const unSeul = espaces.length === 1 ? espaces[0] : null;
  // Bouton à icône seule, comme ses voisins : le libellé passe en infobulle, le nombre reste.
  const libelleVues = vuesEnregistrees.length
    ? `Mes vues : ${vuesEnregistrees.length} enregistrée${vuesEnregistrees.length > 1 ? "s" : ""}`
    : "Mes vues : enregistrer ce réglage du planning";
  const qsFiltres = new URLSearchParams();
  for (const id of filtres.sites) qsFiltres.append("site", String(id));
  for (const id of filtres.espaces) qsFiltres.append("espace", String(id));
  const filtresQs = qsFiltres.toString();
  // Le PDF de la semaine reprend aussi le secteur et les filtres des créneaux.
  const qsPdf = new URLSearchParams(qsFiltres);
  if (secteur) qsPdf.set("secteur", secteur);
  for (const s of filtresEvts.statuts) qsPdf.append("statut", s);
  for (const t of filtresEvts.types) qsPdf.append("type", t);
  for (const s of filtresEvts.services ?? []) qsPdf.append("service", String(s));
  if (filtresEvts.q) qsPdf.set("q", filtresEvts.q);
  const filtresPdfQs = qsPdf.toString();
  // L'export Excel reprend la période affichée, quelle que soit la vue.
  const qsExport = new URLSearchParams(qsPdf);
  qsExport.set("date", fen.date);
  if (fen.vue !== "semaine") qsExport.set("vue", fen.vue);
  if (fen.etendue) qsExport.set("etendue", fen.etendue);
  if (fen.au) qsExport.set("au", fen.au);
  // Les éditions du bouton scindé : `valeur` se retient dans le navigateur, `libelle` s'affiche
  // dans la liste et sur le bouton ; la première est celle par défaut.
  const pdfSemaine = (format: "A4" | "A3") =>
    lienApercu(
      `/planning/semaine.pdf?date=${fen.date}${filtresPdfQs ? `&${filtresPdfQs}` : ""}&format=${format}`,
      `Planning de la semaine (${format})`,
      retour,
    );
  const editions: {
    valeur: string;
    libelle: string;
    icone: string;
    href: string;
    aide?: string;
  }[] = [
    { valeur: "PDF A4", libelle: "Semaine A4", icone: "printer", href: pdfSemaine("A4") },
    { valeur: "PDF A3", libelle: "Semaine A3", icone: "printer", href: pdfSemaine("A3") },
    ...(unSeul
      ? [
          {
            valeur: "Feuilles de salle",
            libelle: "Feuille de salle",
            icone: "qr-code",
            href: lienApercu(
              `/espaces/${unSeul.id}/feuille.pdf?date=${fen.date}`,
              `Feuille de salle · ${unSeul.name}`,
              retour,
            ),
            aide: "Programme de la semaine à afficher à la porte, avec QR code vers la version en ligne",
          },
        ]
      : espaces.length
        ? [
            {
              valeur: "Feuilles de salle",
              libelle: "Feuilles de salle",
              icone: "qr-code",
              href: lienApercu(
                `/planning/feuilles.pdf?date=${fen.date}${filtresQs ? `&${filtresQs}` : ""}${secteur ? `&secteur=${encodeURIComponent(secteur)}` : ""}`,
                `Feuilles de salle · ${espaces.length} espaces`,
                retour,
              ),
              aide: "Le programme de la semaine de chaque espace affiché, à poser à sa porte : une feuille par espace, avec son QR code",
            },
          ]
        : []),
    {
      valeur: "Excel",
      libelle: "Export Excel",
      icone: "download",
      href: `/planning/export.xlsx?${qsExport.toString()}`,
    },
  ];
  const secteurs = [...new Set(tous.map((e) => e.secteur))];
  const nbEvts = creneaux.length;
  // Les jours fériés de la période affichée : grisés comme un week-end, et nommés.
  const feries = await feriesEntre(fen.jours[0] ?? fen.date, fen.jours.at(-1) ?? fen.date);
  // Les vacances scolaires du calendrier des saisons : un filet de couleur sur le jour, et leur nom.
  const vacances = await vacancesEntre(fen.jours[0] ?? fen.date, fen.jours.at(-1) ?? fen.date);
  const props = {
    fen,
    feries,
    vacances,
    espaces,
    creneaux,
    blocages,
    peutEditer,
    aujourdhui,
    retour,
    couleur,
    suivi: page.features,
    groupe,
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Planning{" "}
            <span className="page-count">
              {fen.label}
              {fen.vue === "jour" && feries[fen.date] ? ` · ${feries[fen.date]}` : ""}
              {fen.vue === "jour" && vacances[fen.date] ? ` · ${vacances[fen.date]}` : ""}
            </span>
          </h1>
          <p className="page-subtitle">
            {espaces.length} espace{espaces.length > 1 ? "s" : ""} · {nbEvts} créneau
            {nbEvts > 1 ? "x" : ""} réservé
            {nbEvts > 1 ? "s" : ""}
            {masques ? ` (${masques} masqué${masques > 1 ? "s" : ""} par les filtres)` : ""}
            {blocages.length
              ? ` · ${blocages.length} blocage${blocages.length > 1 ? "s" : ""}`
              : ""}
            {peutEditer ? (
              <>
                <br />
                Cliquez sur une case pour réserver.
              </>
            ) : null}
          </p>
        </div>
        <div className="page-actions">
          <a
            href={`/planning/semaine-type${filtresQs ? `?${filtresQs}` : ""}`}
            className="btn btn-ghost btn-sm"
          >
            <Icone nom="repeat" taille={14} /> Semaine type
          </a>
          {peutEditer ? (
            <a
              href={`/planning/presences?date=${fen.date}${filtresQs ? `&${filtresQs}` : ""}`}
              className="btn btn-ghost btn-sm"
              title="Constater les présences et les heures réelles des créneaux passés"
            >
              <Icone nom="calendar-check" taille={14} /> Présences
            </a>
          ) : null}
          {/* Bouton scindé, le même que sur la semaine type : à gauche l'édition choisie en
              dernier ; à droite le choix de l'édition, qui ne génère rien (en gras dans la liste, retenu dans le
              navigateur par dom-actions.js). */}
          <div className="btn-group btn-scinde" data-choix-memorise="planning-edition">
            <a
              href={editions[0].href}
              className="btn btn-outline-secondary btn-sm"
              title="Générer l'édition choisie"
              data-choix-principal
            >
              <Icone nom={editions[0].icone} taille={14} />{" "}
              <span data-choix-libelle>{editions[0].libelle}</span>
            </a>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm dropdown-toggle-split"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              aria-label="Choisir l'édition"
              title="Choisir l'édition"
            >
              <Icone nom="chevron-down" taille={12} />
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
              {editions.map((e, i) => (
                <li key={e.valeur}>
                  <button
                    type="button"
                    className={`dropdown-item${i === 0 ? " est-retenu" : ""}`}
                    aria-current={i === 0 ? "true" : undefined}
                    data-choix-valeur={e.valeur}
                    data-choix-texte={e.libelle}
                    data-choix-icone={e.icone}
                    data-choix-href={e.href}
                    title={e.aide}
                  >
                    <Icone nom={e.icone} taille={14} /> {e.libelle}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {peutEditer ? (
            <>
              <BoutonOuvrir
                cible="modal-bloquer"
                libelle="Bloquer un créneau"
                icone="ban"
                classe="btn-outline-secondary btn-sm"
              />
              <a
                href={`/reservations/nouvelle?date=${fen.vue === "jour" ? fen.date : aujourdhui}${unSeul ? `&espace=${unSeul.id}` : ""}`}
                className="btn btn-primary btn-sm"
              >
                <Icone nom="plus" taille={14} /> Nouvelle réservation
              </a>
            </>
          ) : null}
        </div>
      </div>

      {/* Les deux envois de « Mes vues » : le menu vit dans le formulaire des filtres, qui ne
          peut pas contenir d'autre formulaire ; ses champs s'y rattachent par l'attribut form. */}
      <form id="vue-enregistrer" method="POST" action="/planning/vues" hidden>
        <input type="hidden" name="csrf_token" value={page.csrf} />
        <input type="hidden" name="action" value="enregistrer" />
        <input type="hidden" name="qs" value={qsActuelle} />
        <input type="hidden" name="next" value={retour} />
      </form>
      <form id="vue-supprimer" method="POST" action="/planning/vues" hidden>
        <input type="hidden" name="csrf_token" value={page.csrf} />
        <input type="hidden" name="action" value="supprimer" />
        <input type="hidden" name="next" value={retour} />
      </form>
      <div
        className={`planning-barre planning-barre--une-ligne${fen.vue === "liste" ? "-large" : ""}`}
      >
        <SegTabs
          tabs={VUES.map(([v, l]) => ({
            href: lien({ vue: v === "semaine" ? null : v }),
            label: l,
            active: fen.vue === v,
          }))}
        />
        <SelecteurPeriode
          texte={periodeAffichee(fen)}
          hrefPrecedent={lien({ date: fen.precedent, au: fen.precedentAu ?? null })}
          hrefSuivant={lien({ date: fen.suivant, au: fen.suivantAu ?? null })}
          hrefAujourdhui={lien({ date: null, au: null })}
          date={fen.date}
          formulaire="filtres-planning"
          fin={periodeLibre}
          dansCadre={
            fen.vue === "liste" ? (
              <FiltreChoix
                name="etendue"
                icone="calendar-range"
                titre="Période de la liste"
                options={ETENDUES}
                choisi={fen.etendue ?? ""}
                formulaire="filtres-planning"
              />
            ) : undefined
          }
        />
        <span className="planning-barre-vide" aria-hidden="true" />
        <form
          id="filtres-planning"
          method="GET"
          className="d-flex align-items-center gap-2"
          data-auto-submit
          data-auto-submit-natif
        >
          {fen.vue !== "semaine" ? <input type="hidden" name="vue" value={fen.vue} /> : null}
          <FiltreSites
            sites={sites}
            choisis={filtres.sites}
            hrefTous={lien({ site: null })}
            classes="ms-auto"
            reduit
          />
          <FiltreEspaces
            espaces={tous}
            sites={filtres.sites}
            choisis={filtres.espaces}
            hrefTous={lien({ espace: null })}
            reduit
          />
          <FiltreCreneaux
            filtres={filtresEvts}
            secteur={secteur}
            secteurs={secteurs}
            services={services}
            suivi={page.features}
            hrefAucun={lien({ secteur: null, statut: null, type: null, service: null, q: null })}
          />
          {!seGroupe && groupe ? <input type="hidden" name="groupe" value={groupe} /> : null}
          <FiltreCouleur choisie={couleur} groupe={seGroupe ? groupe : undefined} />
          <div className="dropdown">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              data-bs-toggle="dropdown"
              data-bs-auto-close="outside"
              aria-expanded="false"
              aria-label={libelleVues}
              title={libelleVues}
            >
              <Icone nom="bookmark" taille={14} />
              {vuesEnregistrees.length ? <span>{vuesEnregistrees.length}</span> : null}
              <Icone nom="chevron-down" taille={12} />
            </button>
            <div className="dropdown-menu dropdown-menu-end p-2" style={{ minWidth: 300 }}>
              {vuesEnregistrees.map((v) => (
                <div key={v.nom} className="d-flex align-items-center gap-1">
                  <a
                    href={`/planning${v.qs ? `?${v.qs}` : ""}`}
                    className="dropdown-item flex-grow-1"
                  >
                    <Icone nom="bookmark" taille={13} /> {v.nom}
                  </a>
                  <button
                    type="submit"
                    form="vue-supprimer"
                    name="nom"
                    value={v.nom}
                    className="btn btn-ghost btn-icone btn-sm"
                    title={`Supprimer la vue « ${v.nom} »`}
                    aria-label={`Supprimer la vue ${v.nom}`}
                  >
                    <Icone nom="x" taille={12} />
                  </button>
                </div>
              ))}
              {vuesEnregistrees.length ? <div className="dropdown-divider" /> : null}
              <div className="px-2 py-1 d-flex gap-1">
                <input
                  type="text"
                  name="nom"
                  form="vue-enregistrer"
                  className="form-control form-control-sm"
                  placeholder="Nom de la vue"
                  aria-label="Nom de la vue à enregistrer"
                  maxLength={60}
                  required
                />
                <button
                  type="submit"
                  form="vue-enregistrer"
                  className="btn btn-primary btn-sm text-nowrap"
                >
                  <Icone nom="save" taille={13} /> Enregistrer
                </button>
              </div>
              <div className="px-2 small text-muted">
                Mémorise la vue, les sites, les espaces, les filtres, la couleur et le regroupement
                ; la date reste celle du jour.
              </div>
            </div>
          </div>
          <noscript>
            <button type="submit" className="btn btn-sm btn-outline-secondary">
              Afficher
            </button>
          </noscript>
        </form>
      </div>
      {resume ? (
        <p className="small text-muted mb-2">
          <Icone nom="filter" taille={12} /> {resume} ·{" "}
          <a href={lien({ secteur: null, statut: null, type: null, service: null, q: null })}>
            Retirer ces filtres
          </a>
        </p>
      ) : null}
      {peutEditer ? <span data-planning-csrf={page.csrf} hidden /> : null}

      {!espaces.length ? (
        <div className="data-card">
          <VideBloc
            icone="calendar-days"
            titre="Aucun espace à afficher"
            texte={
              tous.length
                ? "Retirez un filtre pour voir les espaces du périmètre."
                : "Aucun espace actif : créez d'abord un site et ses espaces."
            }
            action={
              tous.length ? (
                <a href="/planning" className="btn btn-outline-secondary btn-sm">
                  Réinitialiser les filtres
                </a>
              ) : (
                <a href="/espaces" className="btn btn-primary btn-sm">
                  Gérer les espaces
                </a>
              )
            }
          />
        </div>
      ) : fen.vue === "liste" ? (
        <VueListe espaces={espaces} creneaux={creneaux} blocages={blocages} retour={retour} />
      ) : fen.vue === "mois" ? (
        <VueMois {...props} urlJour={(j) => lien({ vue: "jour", date: j })} />
      ) : fen.vue === "jour" ? (
        <VueJour {...props} />
      ) : (
        <VueSemaine {...props} />
      )}
      {espaces.length && fen.vue !== "liste" ? (
        <LegendePlanning couleur={couleur} suivi={page.features} vue={fen.vue} />
      ) : null}

      {peutEditer ? (
        <ModalAction
          id="modal-bloquer"
          titre="Bloquer un créneau"
          action="/planning/bloquer"
          csrf={page.csrf}
          bouton="Bloquer"
          icone="ban"
          aide="Travaux, usage interne, fermeture : l'espace devient indisponible sur la période, d'une heure à plusieurs mois. Si des réservations sont en place, un aperçu les liste avant de bloquer (annulation et courriel aux usagers au choix)."
        >
          <input type="hidden" name="next" value={retour} />
          {fen.vue !== "semaine" ? <input type="hidden" name="vue" value={fen.vue} /> : null}
          <div className="grille grille-2">
            <div style={{ gridColumn: "1 / -1" }}>
              <label className="form-label" htmlFor="bloc-espace">
                Espace <span className="req">*</span>
              </label>
              <select
                name="espace_id"
                id="bloc-espace"
                className="form-select"
                defaultValue={unSeul ? String(unSeul.id) : ""}
                required
              >
                <option value="">Choisir…</option>
                {tous.map((e) => (
                  <option key={e.id} value={e.id}>
                    {nomCourt(e)} · {e.site.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="bloc-date">
                Du <span className="req">*</span>
              </label>
              <input
                type="date"
                name="date"
                id="bloc-date"
                className="form-control"
                defaultValue={fen.vue === "jour" ? fen.date : aujourdhui}
                required
              />
            </div>
            <div>
              <label className="form-label" htmlFor="bloc-date-fin">
                Au
              </label>
              <input type="date" name="date_fin" id="bloc-date-fin" className="form-control" />
              <div className="form-text">Vide : le même jour.</div>
            </div>
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                name="journee_debut"
                id="bloc-journee-debut"
              />
              <label className="form-check-label" htmlFor="bloc-journee-debut">
                Premier jour entier
              </label>
            </div>
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                name="journee_fin"
                id="bloc-journee-fin"
              />
              <label className="form-check-label" htmlFor="bloc-journee-fin">
                Dernier jour entier
              </label>
            </div>
            <div className="si-heure-debut">
              <label className="form-label" htmlFor="bloc-debut">
                Début <span className="req">*</span>
              </label>
              <input
                type="time"
                name="heure_debut"
                id="bloc-debut"
                className="form-control"
                defaultValue="08:00"
                required
              />
            </div>
            <div className="si-heure-fin">
              <label className="form-label" htmlFor="bloc-fin">
                Fin <span className="req">*</span>
              </label>
              <input
                type="time"
                name="heure_fin"
                id="bloc-fin"
                className="form-control"
                defaultValue="22:00"
                required
              />
              <div className="form-text">Le même jour, une fin avant le début = le lendemain.</div>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label className="form-label" htmlFor="bloc-motif">
                Motif
              </label>
              <input
                type="text"
                name="motif"
                id="bloc-motif"
                className="form-control"
                maxLength={200}
                placeholder="Travaux, conseil municipal, fermeture annuelle…"
              />
            </div>
          </div>
        </ModalAction>
      ) : null}

      <ScriptDiffere src="/js/planning.js" nonce={page.nonce} />
      <ScriptDiffere src="/js/reservations.js" nonce={page.nonce} />
    </>
  );
}
