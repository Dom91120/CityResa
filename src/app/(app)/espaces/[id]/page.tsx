import { notFound } from "next/navigation";
import { Galerie } from "@/components/documents";
import {
  BoutonOuvrir,
  Entete,
  Lu,
  Lus,
  MenuLien,
  MenuPost,
  MenuSep,
  ModalAction,
  Section,
} from "@/components/fiche";
import { Champ, Coches, Grille, Interrupteur, Select, Zone } from "@/components/formulaire";
import { Icone } from "@/components/icones";
import { VideBloc } from "@/components/liste";
import { Avatar, Chip, OuiNon, PastilleEspace, StatutResa } from "@/components/macros";
import { CarteStat } from "@/components/stats";
import { lienApercu } from "@/lib/apercu-pdf";
import { ESPACE_SECTEURS, OPTION_UNITES, TARIF_UNITES } from "@/lib/constantes";
import { lireHoraires } from "@/lib/creneaux";
import { dateCourte, montantOuGratuit, periode, plage } from "@/lib/libelles";
import { aPartirDe, grilleEnVigueur } from "@/lib/tarification";
import {
  agentsDisponibles,
  chargerEspace,
  decrireRegles,
  indisponibilitesAVenir,
  libellesProfils,
  occupation30Jours,
  prochainsCreneaux,
  ROLES_GESTIONNAIRE,
  referentielsEspaces,
} from "@/modules/espaces/server";
import { Onglets, OuvertA, PastilleVisibilite, StatutEspace, Volet } from "@/modules/espaces/vues";
import { SemaineHoraires } from "@/modules/personnel/vues";
import { forParent } from "@/server/documents";
import { idDeRoute } from "@/server/guards";
import { entreesEspace } from "@/server/liste-attente";
import { contexteModule } from "@/server/module";
import { retourFiche } from "@/server/retour";

export const metadata = { title: "Espace - CityRésa" };

export default async function EspacePage({ params }: { params: Promise<{ id: string }> }) {
  // La page d'où l'on vient (planning…), retenue le temps qu'on travaille sur la fiche.
  const retour = await retourFiche("/espaces");
  const page = await contexteModule("espaces");
  const id = idDeRoute((await params).id);
  const e = await chargerEspace(id);
  if (!e || !page.user.consulteEspace(id)) notFound();
  const enVigueur = new Set(grilleEnVigueur(e.tarifs, new Date()).map((t) => t.id));
  const attente = await entreesEspace(id);
  const [photos, refs, prochains, blocages, occupation] = await Promise.all([
    forParent("espace", id, { kinds: ["photo"] }),
    referentielsEspaces(),
    prochainsCreneaux(id, 10),
    indisponibilitesAVenir(id),
    occupation30Jours(id),
  ]);
  // Hors du périmètre de gestion (service qui « voit tous les espaces »), la fiche se lit.
  const peutEditer = page.user.canEdit("espaces") && page.user.voitEspace(id);
  // Un blocage agit sur les réservations : même droit qu'au planning (écriture sur les
  // réservations et espace géré), et non celui de modifier la fiche de l'espace.
  const peutBloquer = page.user.gereEspace(id);
  const peutSupprimer = page.user.canDelete("espaces") && page.user.voitEspace(id);
  const agents = peutEditer
    ? await agentsDisponibles(
        e.gestionnaires.map((g) => g.userId),
        e.secteur,
      )
    : [];
  const libelles = libellesProfils(refs.profils);
  const fiche = `/espaces/${id}`;
  const csrf = page.csrf;
  const base = page.user.settings.APP_BASE_URL.replace(/\/+$/, "");
  const urlIcs = e.icsToken ? `${base}/ics/espace/${e.icsToken}` : null;
  const urlPortail = e.isPublic && page.features.portail ? `/portail/espaces/${e.slug}` : null;
  const equipementsCoches = e.equipements.map((x) => x.equipementId);
  const bloque = e.status !== "actif" || !e.isActive;

  return (
    <>
      <Entete
        titre={
          <span className="d-inline-flex align-items-center gap-2">
            <PastilleEspace couleur={e.color} />
            {e.name}
          </span>
        }
        sousTitre={
          <>
            <a href={`/sites/${e.siteId}`}>{e.site.name}</a>
            {e.nature ? ` · ${e.nature.label}` : ""}
            {e.parent ? (
              <>
                {" · sous-espace de "}
                <a href={`/espaces/${e.parent.id}`}>{e.parent.name}</a>
              </>
            ) : null}
          </>
        }
        retour={retour}
        badges={
          <span className="ms-2 d-inline-flex gap-1 align-items-center">
            <StatutEspace status={e.status} isActive={e.isActive} />
          </span>
        }
        actions={
          <>
            <a href={`/planning?espace=${id}`} className="btn btn-outline-secondary">
              <Icone nom="calendar-days" taille={14} /> Planning
            </a>
            {peutEditer ? (
              <a href={`${fiche}/modifier`} className="btn btn-primary js-modifier">
                <Icone nom="pencil" taille={14} /> Modifier
              </a>
            ) : null}
          </>
        }
        menu={[
          <MenuLien
            key="feuille"
            url={lienApercu(`${fiche}/feuille.pdf`, `Feuille de salle · ${e.name}`, fiche)}
            libelle="Feuille de salle (PDF, QR code)"
            icone="qr-code"
          />,
          peutEditer && !bloque ? (
            <MenuLien
              key="resa"
              url={`/reservations/nouveau?espace=${id}`}
              libelle="Nouvelle réservation"
              icone="calendar-plus"
            />
          ) : null,
          urlPortail ? (
            <MenuLien
              key="portail"
              url={urlPortail}
              libelle="Voir sur le portail"
              icone="globe"
              cible="_blank"
            />
          ) : null,
          peutEditer ? (
            <MenuLien
              key="sous"
              url={`/espaces/nouveau?site=${e.siteId}`}
              libelle="Ajouter un espace sur ce site"
              icone="plus"
            />
          ) : null,
          peutSupprimer ? <MenuSep key="sep" /> : null,
          peutSupprimer ? (
            <MenuPost
              key="suppr"
              url={`${fiche}/supprimer`}
              libelle={e._count.reservations ? "Désactiver l'espace" : "Supprimer l'espace"}
              icone="trash-2"
              csrf={csrf}
              danger
              confirm={
                e._count.reservations
                  ? `Cet espace a ${e._count.reservations} réservation(s) : il sera désactivé, pas supprimé. Continuer ?`
                  : "Supprimer définitivement cet espace ?"
              }
            />
          ) : null,
        ]}
      />

      <Onglets
        // Les icônes reprennent la couleur du menu pour le même sujet ; l'euro est doré.
        onglets={[
          { id: "synthese", label: "Synthèse", icone: "door-open", teinte: "amber" },
          { id: "photos", label: "Photos", icone: "image", teinte: "sky", nb: photos.length },
          {
            id: "equipements",
            label: "Équipements",
            icone: "wifi",
            teinte: "lime",
            nb: e.equipements.length,
          },
          { id: "tarifs", label: "Tarifs", icone: "euro", teinte: "or", nb: e.tarifs.length },
          {
            id: "options",
            label: "Prestations",
            icone: "sparkles",
            teinte: "violet",
            nb: e.options.length,
          },
          {
            id: "gestionnaires",
            label: "Gestionnaires",
            icone: "users",
            teinte: "rose",
            nb: e.gestionnaires.length,
          },
          {
            id: "indisponibilites",
            label: "Blocages",
            icone: "ban",
            teinte: "red",
            nb: blocages.length,
          },
          {
            id: "reservations",
            label: "Réservations",
            icone: "clipboard-list",
            teinte: "emerald",
            nb: prochains.length,
          },
          { id: "ics", label: "Flux ICS", icone: "calendar", teinte: "violet" },
          { id: "activite", label: "Activité", icone: "activity", teinte: "lime" },
        ]}
      />

      <div className="tab-content">
        {/* ── Synthèse ── */}
        <Volet id="synthese" premier>
          <div className="fiche-colonnes fiche-colonnes--6-5">
            <div className="data-card overflow-visible">
              <Section titre="Identité" icone="door-open">
                <Lus intitule="92px">
                  <Lu label="Site" valeur={<a href={`/sites/${e.siteId}`}>{e.site.name}</a>} />
                  <Lu label="Nature" valeur={e.nature?.label} />
                  <Lu label="Secteur" valeur={ESPACE_SECTEURS[e.secteur]?.label ?? e.secteur} />
                  <Lu label="Libellé court" valeur={e.shortName} />
                  <Lu label="Étage" valeur={e.floor} />
                  <Lu
                    label="Capacité"
                    valeur={
                      e.capacityStanding || e.capacitySeated
                        ? [
                            e.capacityStanding ? `${e.capacityStanding} debout` : null,
                            e.capacitySeated ? `${e.capacitySeated} assis` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        : null
                    }
                  />
                  <Lu
                    label="Surface"
                    valeur={e.surface ? `${String(e.surface).replace(".", ",")} m²` : null}
                  />
                  <Lu label="Visibilité" valeur={<PastilleVisibilite isPublic={e.isPublic} />} />
                  <Lu
                    label="Ouvert à"
                    valeur={<OuvertA allowedProfiles={e.allowedProfiles} libelles={libelles} />}
                  />
                  <Lu label="Tarif" valeur={aPartirDe(e.tarifs)} />
                  <Lu
                    label="Portail"
                    valeur={
                      urlPortail ? (
                        <span className="d-inline-flex align-items-center gap-2 flex-wrap">
                          <a href={urlPortail} target="_blank" rel="noopener">
                            Voir sur le portail
                          </a>
                          <button
                            type="button"
                            className="btn btn-link btn-sm p-0 text-muted"
                            data-copier={`${base}${urlPortail}`}
                            title={`Copier le lien : ${base}${urlPortail}`}
                            aria-label="Copier le lien du portail"
                          >
                            <Icone nom="copy" taille={14} />
                          </button>
                        </span>
                      ) : e.isPublic ? (
                        "Portail désactivé"
                      ) : (
                        "Non publié"
                      )
                    }
                    tiret
                    pleine
                  />
                  <Lu label="Description" valeur={e.description} pleine pre />
                  {e.enfants.length ? (
                    <Lu
                      label="Sous-espaces"
                      pleine
                      valeur={
                        <span className="d-inline-flex flex-wrap gap-1">
                          {e.enfants.map((s) => (
                            <a key={s.id} href={`/espaces/${s.id}`} className="chip chip-slate">
                              <PastilleEspace couleur={s.color} /> {s.name}
                            </a>
                          ))}
                        </span>
                      }
                    />
                  ) : null}
                  <Lu label="Créé le" valeur={dateCourte(e.createdAt)} />
                </Lus>
              </Section>
              <Section titre="Règlement et consignes" icone="scroll-text">
                <Lus intitule="83px" colonnes={1}>
                  <Lu label="Règlement et conditions" valeur={e.rules} pre tiret />
                  <Lu label="Consignes pratiques" valeur={e.instructions} pre tiret />
                </Lus>
              </Section>
            </div>
            <div className="data-card overflow-visible">
              <Section titre="Règles de réservation" icone="clock">
                <ul className="liste-simple liste-simple--nue">
                  {decrireRegles(e).map((r) => (
                    <li key={r}>
                      <Icone nom="check" taille={14} classes="text-primary" /> {r}
                    </li>
                  ))}
                </ul>
              </Section>
              <Section titre="Horaires d'ouverture" icone="calendar-clock">
                {[
                  {
                    cle: "base",
                    titre: e.horairesSaisons.length ? "Hors saison particulière" : null,
                    json: e.openHours,
                  },
                  ...e.horairesSaisons.map((h) => ({
                    cle: `s${h.id}`,
                    titre: `Saison ${h.saison.label}`,
                    json: h.openHours,
                  })),
                ].map((bloc) => (
                  <div key={bloc.cle}>
                    {bloc.titre ? <div className="form-label mt-2">{bloc.titre}</div> : null}
                    {/* Le même tableau de semaine que sur la fiche d'une personne. */}
                    <SemaineHoraires
                      horaires={lireHoraires(bloc.json)}
                      compacte
                      axe
                      motRepos="Fermé"
                      vide="Pas d'horaires déclarés : réservable à toute heure"
                    />
                  </div>
                ))}
              </Section>
            </div>
          </div>
        </Volet>

        {/* ── Photos ── */}
        <Volet id="photos">
          <div className="data-card">
            <div className="card-header-custom">
              <h6>Galerie de photos</h6>
              <span className="text-muted small">
                La première photo est la vignette de l'espace.
              </span>
            </div>
            <div className="card-body-custom">
              <Galerie
                photos={photos}
                parentKind="espace"
                parentId={id}
                csrf={csrf}
                next={`${fiche}#photos`}
                peutEditer={peutEditer && page.features.documents}
              />
            </div>
          </div>
        </Volet>

        {/* ── Équipements ── */}
        <Volet id="equipements">
          <div className="data-card">
            <div className="card-header-custom">
              <h6>Équipements disponibles</h6>
              <span className="text-muted small">
                Affichés sur le portail et dans la convention.
              </span>
            </div>
            <div className="card-body-custom">
              {peutEditer ? (
                refs.equipements.length ? (
                  <form method="POST" action={`${fiche}/equipements`} data-double-envoi>
                    <input type="hidden" name="csrf_token" value={csrf} />
                    <Coches
                      name="equipement"
                      options={refs.equipements.map((r) => ({
                        value: r.id,
                        label: r.label,
                        icone: r.icon ?? undefined,
                      }))}
                      cochees={equipementsCoches}
                    />
                    <div className="mt-3">
                      <button type="submit" className="btn btn-primary btn-sm">
                        <Icone nom="check" taille={14} /> Enregistrer les équipements
                      </button>
                    </div>
                  </form>
                ) : (
                  <VideBloc
                    icone="wifi"
                    titre="Aucun équipement défini"
                    texte="La liste des équipements se gère dans les référentiels."
                    action={
                      page.user.isAdmin ? (
                        <a
                          href="/referentiels#equipement"
                          className="btn btn-sm btn-outline-primary"
                        >
                          Ouvrir les référentiels
                        </a>
                      ) : null
                    }
                  />
                )
              ) : e.equipements.length ? (
                <ul className="equipements list-unstyled mb-0">
                  {e.equipements.map((x) => (
                    <li key={x.equipementId}>
                      <Icone nom={x.equipement.icon ?? "check"} taille={14} /> {x.equipement.label}
                      {x.quantity ? ` × ${x.quantity}` : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted small mb-0">Aucun équipement renseigné.</p>
              )}
            </div>
          </div>
        </Volet>

        {/* ── Tarifs ── */}
        <Volet id="tarifs">
          <div className="data-card">
            <div className="card-header-custom">
              <h6>
                Grille tarifaire
                <span className="chip chip-primary ms-2">{aPartirDe(e.tarifs)}</span>
              </h6>
              {peutEditer ? (
                <BoutonOuvrir
                  cible="modal-tarif"
                  libelle="Ajouter un tarif"
                  icone="plus"
                  classe="btn-primary btn-sm"
                />
              ) : null}
            </div>
            {e.tarifs.length ? (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Profil</th>
                      <th>Unité</th>
                      <th className="text-end">Montant</th>
                      <th>Libellé</th>
                      <th>En vigueur</th>
                      <th>Délibération</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {e.tarifs.map((t) => (
                      <tr key={t.id} className={enVigueur.has(t.id) ? undefined : "text-muted"}>
                        <td>
                          {t.profil ? (
                            <Chip teinte="violet">{t.profil.label}</Chip>
                          ) : (
                            <Chip teinte="sky">Tous profils</Chip>
                          )}
                        </td>
                        <td>{TARIF_UNITES[t.unite] ?? t.unite}</td>
                        <td className="text-end tabular fw-medium">
                          {montantOuGratuit(t.montant)}
                        </td>
                        <td>{t.label ?? <span className="text-faint">—</span>}</td>
                        <td className="text-nowrap">
                          {t.validFrom ? `dès le ${dateCourte(t.validFrom)}` : "depuis toujours"}{" "}
                          {enVigueur.has(t.id) ? (
                            <Chip teinte="emerald">En vigueur</Chip>
                          ) : t.validFrom && t.validFrom > new Date() ? (
                            <Chip teinte="amber">À venir</Chip>
                          ) : (
                            <Chip teinte="slate">Remplacé</Chip>
                          )}
                        </td>
                        <td>{t.deliberation ?? <span className="text-faint">—</span>}</td>
                        <td className="actions">
                          {peutEditer ? (
                            <form method="POST" action={`${fiche}/tarifs`} className="d-inline">
                              <input type="hidden" name="csrf_token" value={csrf} />
                              <input type="hidden" name="faire" value="supprimer" />
                              <input type="hidden" name="tarif_id" value={t.id} />
                              <button
                                type="submit"
                                className="btn btn-ghost btn-ghost-danger btn-icone btn-sm"
                                title="Supprimer ce tarif"
                                aria-label="Supprimer ce tarif"
                                data-confirm="Supprimer ce tarif ?"
                              >
                                <Icone nom="trash-2" taille={14} />
                              </button>
                            </form>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <VideBloc
                icone="euro"
                titre="Aucun tarif"
                texte="Sans tarif, l'espace est proposé « sur demande ». Un montant de 0 € signifie la gratuité."
                action={
                  peutEditer ? (
                    <BoutonOuvrir
                      cible="modal-tarif"
                      libelle="Ajouter un tarif"
                      icone="plus"
                      classe="btn-primary btn-sm"
                    />
                  ) : null
                }
              />
            )}
            <div className="card-pied text-muted small">
              Pour un profil, ses lignes propres s'appliquent ; sinon celles « Tous profils ». À
              chaque créneau, l'unité la moins chère pour l'usager est retenue.
            </div>
          </div>
        </Volet>

        {/* ── Prestations ── */}
        <Volet id="options">
          <div className="data-card">
            <div className="card-header-custom">
              <h6>Options et prestations</h6>
              {peutEditer ? (
                <BoutonOuvrir
                  cible="modal-option"
                  libelle="Ajouter une prestation"
                  icone="plus"
                  classe="btn-primary btn-sm"
                />
              ) : null}
            </div>
            {e.options.length ? (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Prestation</th>
                      <th className="text-end">Montant</th>
                      <th>Unité</th>
                      <th>Obligatoire</th>
                      <th>Active</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {e.options.map((o) => (
                      <tr key={o.id} className={o.isActive ? "" : "text-muted"}>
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
                              <form method="POST" action={`${fiche}/options`} className="d-inline">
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
            ) : (
              <VideBloc
                icone="sparkles"
                titre="Aucune prestation"
                texte="Ménage, montage, sonorisation… proposées en option (ou imposées) lors d'une demande."
                action={
                  peutEditer ? (
                    <BoutonOuvrir
                      cible="modal-option"
                      libelle="Ajouter une prestation"
                      icone="plus"
                      classe="btn-primary btn-sm"
                    />
                  ) : null
                }
              />
            )}
          </div>
        </Volet>

        {/* ── Gestionnaires ── */}
        <Volet id="gestionnaires">
          <div className="data-card">
            <div className="card-header-custom">
              <h6>Agents en charge de l'espace</h6>
              {peutEditer ? (
                <BoutonOuvrir
                  cible="modal-gestionnaire"
                  libelle="Ajouter un agent"
                  icone="user-plus"
                  classe="btn-primary btn-sm"
                />
              ) : null}
            </div>
            {e.gestionnaires.length ? (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Agent</th>
                      <th>Rôle sur l'espace</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {e.gestionnaires.map((g) => {
                      const nom = `${g.user.firstName} ${g.user.lastName}`.trim() || g.user.email;
                      const r = ROLES_GESTIONNAIRE[g.role];
                      return (
                        <tr key={g.userId}>
                          <td>
                            <span className="d-flex align-items-center gap-2">
                              <Avatar nom={nom} taille="sm" agent />
                              <span className="cell2">
                                <span className="fw-medium">{nom}</span>
                                <small>
                                  {[g.user.fonction, g.user.email].filter(Boolean).join(" · ")}
                                </small>
                              </span>
                            </span>
                          </td>
                          <td>
                            <Chip teinte={r?.teinte ?? "slate"} titre={r?.aide}>
                              {r?.label ?? g.role}
                            </Chip>
                          </td>
                          <td className="actions">
                            {peutEditer ? (
                              <form
                                method="POST"
                                action={`${fiche}/gestionnaires`}
                                className="d-inline"
                              >
                                <input type="hidden" name="csrf_token" value={csrf} />
                                <input type="hidden" name="faire" value="supprimer" />
                                <input type="hidden" name="user_id" value={g.userId} />
                                <button
                                  type="submit"
                                  className="btn btn-ghost btn-ghost-danger btn-icone btn-sm"
                                  title="Retirer"
                                  aria-label="Retirer"
                                  data-confirm={`Retirer ${nom} des gestionnaires de cet espace ?`}
                                >
                                  <Icone nom="x" taille={14} />
                                </button>
                              </form>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <VideBloc
                icone="users"
                titre="Aucun agent rattaché"
                texte="Sans gestionnaire, tous les agents habilités traitent les demandes de cet espace."
                action={
                  peutEditer ? (
                    <BoutonOuvrir
                      cible="modal-gestionnaire"
                      libelle="Ajouter un agent"
                      icone="user-plus"
                      classe="btn-primary btn-sm"
                    />
                  ) : null
                }
              />
            )}
            <div className="card-pied text-muted small">
              {Object.values(ROLES_GESTIONNAIRE)
                .map((r) => `${r.label} : ${r.aide}`)
                .join(" ")}
            </div>
          </div>
        </Volet>

        {/* ── Blocages (ancre « indisponibilites » conservée) ── */}
        <Volet id="indisponibilites">
          <div className="data-card">
            <div className="card-header-custom">
              <h6>Blocages à venir</h6>
              {peutBloquer ? (
                <BoutonOuvrir
                  cible="modal-blocage"
                  libelle="Bloquer un créneau"
                  icone="ban"
                  classe="btn-primary btn-sm"
                />
              ) : null}
            </div>
            {blocages.length ? (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Période</th>
                      <th>Motif</th>
                      <th>Posé par</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {blocages.map((b) => (
                      <tr key={b.id}>
                        <td className="text-nowrap">
                          <a href={`/planning/blocage/${b.id}`}>{periode(b.startAt, b.endAt)}</a>
                        </td>
                        <td>{b.motif ?? <span className="text-faint">—</span>}</td>
                        <td className="text-muted small">{b.createdBy ?? "—"}</td>
                        <td className="actions">
                          {peutBloquer ? (
                            <form
                              method="POST"
                              action={`${fiche}/indisponibilites`}
                              className="d-inline"
                            >
                              <input type="hidden" name="csrf_token" value={csrf} />
                              <input type="hidden" name="faire" value="supprimer" />
                              <input type="hidden" name="indisponibilite_id" value={b.id} />
                              <button
                                type="submit"
                                className="btn btn-ghost btn-ghost-danger btn-icone btn-sm"
                                title="Lever ce blocage"
                                aria-label="Lever ce blocage"
                                data-confirm="Lever ce blocage ?"
                              >
                                <Icone nom="trash-2" taille={14} />
                              </button>
                            </form>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <VideBloc
                icone="ban"
                titre="Aucun blocage à venir"
                texte="Travaux, usage interne, jours fériés : une période bloquée refuse toute demande."
                action={
                  peutBloquer ? (
                    <BoutonOuvrir
                      cible="modal-blocage"
                      libelle="Bloquer un créneau"
                      icone="ban"
                      classe="btn-primary btn-sm"
                    />
                  ) : null
                }
              />
            )}
          </div>
        </Volet>

        {/* ── Réservations ── */}
        <Volet id="reservations">
          <div className="data-card">
            <div className="card-header-custom">
              <h6>Les 10 prochains créneaux</h6>
              <a href={`/reservations?espace=${id}`} className="btn btn-ghost btn-sm">
                Toutes les réservations <Icone nom="arrow-right" taille={14} />
              </a>
            </div>
            {prochains.length ? (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Créneau</th>
                      <th>Dossier</th>
                      <th>Demandeur</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prochains.map((c) => (
                      <tr key={c.id}>
                        <td className="text-nowrap">{plage(c.startAt, c.endAt)}</td>
                        <td>
                          <span className="cell2">
                            <a
                              href={`/reservations/${c.reservation.id}`}
                              className="fw-medium"
                              style={{ color: "var(--strong)" }}
                            >
                              {c.reservation.title}
                            </a>
                            <small>{c.reservation.numero}</small>
                          </span>
                        </td>
                        <td>
                          {c.reservation.organisation?.name ??
                            (c.reservation.user
                              ? `${c.reservation.user.firstName} ${c.reservation.user.lastName}`
                              : "—")}
                        </td>
                        <td>
                          <StatutResa status={c.reservation.status} dossier={c.reservation} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <VideBloc
                icone="calendar-check"
                titre="Rien de prévu"
                texte="Aucun créneau à venir sur cet espace."
                action={
                  peutEditer && !bloque ? (
                    <a
                      href={`/reservations/nouveau?espace=${id}`}
                      className="btn btn-sm btn-primary"
                    >
                      <Icone nom="calendar-plus" taille={14} /> Nouvelle réservation
                    </a>
                  ) : null
                }
              />
            )}
          </div>
          <div className="data-card">
            <div className="card-header-custom">
              <h6>
                Liste d'attente{" "}
                {attente.length ? (
                  <span className="chip chip-amber ms-1">{attente.length}</span>
                ) : null}
              </h6>
            </div>
            {attente.length ? (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Créneau souhaité</th>
                      <th>Demandeur</th>
                      <th>Inscrit le</th>
                      <th>Prévenu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attente.map((a) => (
                      <tr key={a.id}>
                        <td>
                          {plage(a.startAt, a.endAt)}
                          {a.title ? <div className="text-muted small">{a.title}</div> : null}
                        </td>
                        <td>
                          {a.organisation ? (
                            <a href={`/usagers/${a.organisation.id}`}>{a.organisation.name}</a>
                          ) : (
                            `${a.user.firstName} ${a.user.lastName}`.trim()
                          )}
                          <div className="text-muted small">{a.user.email}</div>
                        </td>
                        <td>{dateCourte(a.createdAt)}</td>
                        <td>
                          {a.notifiedAt ? (
                            <Chip teinte="emerald">le {dateCourte(a.notifiedAt)}</Chip>
                          ) : (
                            <span className="text-faint">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-muted small p-3 mb-0">
                Personne n'attend un créneau de cet espace. Les usagers s'inscrivent depuis le
                portail quand le créneau qu'ils demandent est occupé.
              </p>
            )}
          </div>
        </Volet>

        {/* ── Flux ICS ── */}
        <Volet id="ics">
          <div className="data-card">
            <div className="card-header-custom">
              <h6>Abonnement au calendrier (ICS)</h6>
            </div>
            <div className="card-body-custom">
              <p className="text-muted small">
                Le flux publie les créneaux fermes de l'espace (30 jours passés et à venir) dans
                Outlook, Google Agenda ou Thunderbird. L'adresse contient un jeton secret : toute
                personne qui la connaît peut lire l'agenda. Révoquez-la pour en changer.
              </p>
              {urlIcs ? (
                <>
                  <div className="d-flex gap-2 align-items-center flex-wrap">
                    <input
                      type="text"
                      className="form-control"
                      readOnly
                      value={urlIcs}
                      aria-label="Adresse du flux ICS"
                      style={{ maxWidth: 560 }}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      data-copier={urlIcs}
                    >
                      <Icone nom="copy" taille={14} /> Copier
                    </button>
                    <a
                      href={urlIcs}
                      className="btn btn-outline-secondary"
                      target="_blank"
                      rel="noopener"
                    >
                      <Icone nom="download" taille={14} /> Ouvrir
                    </a>
                  </div>
                  {peutEditer ? (
                    <form method="POST" action={`${fiche}/ics`} className="mt-3">
                      <input type="hidden" name="csrf_token" value={csrf} />
                      <input type="hidden" name="faire" value="revoquer" />
                      <button
                        type="submit"
                        className="btn btn-ghost btn-ghost-danger btn-sm"
                        data-confirm="Révoquer ce flux ? Les calendriers abonnés cesseront de se mettre à jour."
                      >
                        <Icone nom="ban" taille={14} /> Révoquer le flux
                      </button>
                    </form>
                  ) : null}
                </>
              ) : (
                <VideBloc
                  icone="calendar"
                  titre="Aucun flux actif"
                  texte="Générez une adresse d'abonnement pour suivre cet espace depuis un agenda."
                  action={
                    peutEditer ? (
                      <form method="POST" action={`${fiche}/ics`}>
                        <input type="hidden" name="csrf_token" value={csrf} />
                        <input type="hidden" name="faire" value="generer" />
                        <button type="submit" className="btn btn-sm btn-primary">
                          <Icone nom="link" taille={14} /> Générer le flux
                        </button>
                      </form>
                    ) : null
                  }
                />
              )}
            </div>
          </div>
        </Volet>

        {/* ── Activité ── */}
        <Volet id="activite">
          <div className="data-card">
            <div className="card-header-custom">
              <h6>Occupation des 30 derniers jours</h6>
              <a href="/statistiques" className="btn btn-ghost btn-sm">
                Statistiques <Icone nom="arrow-right" taille={14} />
              </a>
            </div>
            <div className="card-body-custom">
              {occupation ? (
                <>
                  <div className="stat-grid">
                    <CarteStat
                      icone="percent"
                      teinte="emerald"
                      label="Taux d'occupation"
                      valeur={`${String(occupation.taux).replace(".", ",")} %`}
                    />
                    <CarteStat
                      icone="clock"
                      teinte="sky"
                      label="Heures réservées"
                      valeur={`${String(occupation.heures).replace(".", ",")} h`}
                    />
                    <CarteStat
                      icone="calendar-check"
                      teinte="violet"
                      label="Créneaux fermes"
                      valeur={occupation.nb}
                    />
                    <CarteStat
                      icone="clipboard-list"
                      teinte="amber"
                      label="Réservations"
                      valeur={occupation.dossiers}
                    />
                  </div>
                  <div className="occupation-ligne mt-3">
                    <span className="small text-muted">Heures réservées / heures d'ouverture</span>
                    <span className="barre">
                      <span style={{ width: `${occupation.taux}%`, background: e.color }} />
                    </span>
                    <span className="taux">{String(occupation.taux).replace(".", ",")} %</span>
                  </div>
                </>
              ) : (
                <p className="text-muted small mb-0">
                  Cet espace est désactivé : l'occupation n'est plus calculée.
                </p>
              )}
            </div>
          </div>
        </Volet>
      </div>

      {peutEditer ? (
        <>
          <ModalAction
            id="modal-tarif"
            titre="Ajouter un tarif"
            action={`${fiche}/tarifs`}
            csrf={csrf}
            bouton="Ajouter"
            icone="plus"
            aide="Un montant par profil et par unité. 0 € = gratuit pour ce profil."
          >
            <Grille colonnes={2}>
              <Select
                label="Profil"
                name="profil_id"
                options={refs.profils.map((p) => [String(p.id), p.label])}
                blank="Tous profils"
              />
              <Select
                label="Unité"
                name="unite"
                options={Object.entries(TARIF_UNITES)}
                valeur="heure"
                requis
              />
              <Champ
                label="Montant (€)"
                name="montant"
                id="tarif-montant"
                type="number"
                min={0}
                step="0.01"
                requis
                valeur={0}
              />
              <Champ label="Libellé" name="label" id="tarif-label" placeholder="facultatif" />
              <Champ
                label="Date d'effet"
                name="valid_from"
                id="tarif-valid-from"
                type="date"
                aide="Vide = applicable dès maintenant. Une date future prépare la grille de l'année suivante : elle s'applique aux créneaux à partir de ce jour."
              />
              <Champ
                label="Délibération"
                name="deliberation"
                id="tarif-deliberation"
                placeholder="Ex. : DEL-2026-042 du 15/06/2026"
              />
            </Grille>
          </ModalAction>

          <ModalAction
            id="modal-option"
            titre="Ajouter une prestation"
            action={`${fiche}/options`}
            csrf={csrf}
            bouton="Ajouter"
            icone="plus"
          >
            <input type="hidden" name="faire" value="ajouter" />
            <FormOption option={null} suffixe="new" />
          </ModalAction>
          {e.options.map((o) => (
            <ModalAction
              key={o.id}
              id={`modal-option-${o.id}`}
              titre={`Modifier « ${o.label} »`}
              action={`${fiche}/options`}
              csrf={csrf}
            >
              <input type="hidden" name="faire" value="modifier" />
              <input type="hidden" name="option_id" value={o.id} />
              <FormOption option={o} suffixe={String(o.id)} />
            </ModalAction>
          ))}

          <ModalAction
            id="modal-gestionnaire"
            titre="Ajouter un agent"
            action={`${fiche}/gestionnaires`}
            csrf={csrf}
            bouton="Ajouter"
            icone="user-plus"
            aide="Un agent déjà rattaché voit son rôle mis à jour."
          >
            {agents.length ? (
              <Grille colonnes={2}>
                <Select
                  label="Agent"
                  name="user_id"
                  options={agents.map((a) => [
                    a.id,
                    `${`${a.firstName} ${a.lastName}`.trim() || a.email} (${a.role})`,
                  ])}
                  blank="— Choisir —"
                  requis
                  pleine
                />
                <Select
                  label="Rôle sur l'espace"
                  name="role"
                  options={Object.entries(ROLES_GESTIONNAIRE).map(([k, v]) => [k, v.label])}
                  valeur="gestionnaire"
                  pleine
                />
              </Grille>
            ) : (
              <p className="text-muted small mb-0">
                Tous les agents actifs sont déjà rattachés à cet espace.
              </p>
            )}
          </ModalAction>
        </>
      ) : null}
      {peutBloquer ? (
        <ModalAction
          id="modal-blocage"
          titre="Bloquer un créneau"
          action={`${fiche}/indisponibilites`}
          csrf={csrf}
          bouton="Bloquer"
          icone="ban"
          aide="Heure de Paris. Si des réservations tombent sur la période, un aperçu les liste avant de bloquer : annulation des créneaux et courriel aux usagers au choix."
        >
          <Grille colonnes={2}>
            <Champ label="Du" name="date_debut" type="date" requis />
            <Champ label="Au" name="date_fin" type="date" aide="Vide : le même jour." />
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                name="journee_debut"
                id="f-blocage-journee-debut"
              />
              <label className="form-check-label" htmlFor="f-blocage-journee-debut">
                Premier jour entier
              </label>
            </div>
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                name="journee_fin"
                id="f-blocage-journee-fin"
              />
              <label className="form-check-label" htmlFor="f-blocage-journee-fin">
                Dernier jour entier
              </label>
            </div>
            <div className="si-heure-debut">
              <Champ label="Début" name="heure_debut" type="time" requis valeur="08:00" />
            </div>
            <div className="si-heure-fin">
              <Champ
                label="Fin"
                name="heure_fin"
                type="time"
                requis
                valeur="22:00"
                aide="Le même jour, une fin avant le début = le lendemain."
              />
            </div>
            <Zone
              label="Motif"
              name="motif"
              rows={2}
              maxLength={200}
              placeholder="Travaux, usage interne…"
            />
          </Grille>
        </ModalAction>
      ) : null}
    </>
  );
}

/** Les champs d'une prestation ; `suffixe` distingue les identifiants d'une modale à l'autre. */
function FormOption({
  option,
  suffixe,
}: {
  option: {
    label: string;
    description: string | null;
    montant: number;
    unite: string;
    mandatory: boolean;
    isActive: boolean;
  } | null;
  suffixe: string;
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
        aide="Imposée à toute réservation de l'espace."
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
