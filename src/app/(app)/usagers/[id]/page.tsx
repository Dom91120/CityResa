import { notFound } from "next/navigation";
import { FormDocument, ListeDocuments, PiecesAttendues } from "@/components/documents";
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
import { Champ, Grille } from "@/components/formulaire";
import { Icone } from "@/components/icones";
import {
  Chip,
  StatutFacture,
  StatutResa,
  StatutSubvention,
  TypeOrganisation,
} from "@/components/macros";
import { DOCUMENT_KINDS, SUBVENTION_TYPES } from "@/lib/constantes";
import {
  manquesDossier,
  manquesSur,
  nomRepresentant,
  phraseManques,
  qualiteRepresentant,
} from "@/lib/dossier-usager";
import {
  dateCourte,
  dateHeure,
  dateMoyenne,
  depuis,
  montant,
  montantAuCentime,
} from "@/lib/libelles";
import { etatInactivite, libelleEtat, reglesDe } from "@/lib/rgpd";
import { chargerOrganisation } from "@/modules/usagers/server";
import { nomComplet } from "@/modules/utilisateurs/server";
import { prisma } from "@/server/db";
import { docCategories, forParent } from "@/server/documents";
import { idDeRoute } from "@/server/guards";
import { contexteModule } from "@/server/module";
import { referenceDe } from "@/server/services";

export const metadata = { title: "Usager - CityRésa" };

const KINDS_ORG: [string, string][] = ["statuts", "assurance", "piece", "autre"].map((k) => [
  k,
  DOCUMENT_KINDS[k],
]);

export default async function UsagerPage({ params }: { params: Promise<{ id: string }> }) {
  const page = await contexteModule("usagers");
  const id = idDeRoute((await params).id);
  const org = await chargerOrganisation(id);
  if (!org) notFound();
  const { user, csrf, features } = page;
  const peutEditer = user.canEdit("usagers");
  const reference = await referenceDe(org);
  const peutAnonymiser = user.canDelete("usagers");
  const regles = reglesDe(user.settings);
  // Portail fermé, une fiche tenue sans compte n'a pas de contact de dépôt à renseigner : seules
  // les données de l'organisation comptent (l'agent saisit la demande, sans ce contrôle).
  const contact = org.users.find((u) => u.isActive) ?? null;
  const manques =
    !features.portail && !org.users.length
      ? manquesSur("organisation", org, null)
      : manquesDossier(org, contact);
  const [reservations, factures, subventions, documents, categories, historique, absences] =
    await Promise.all([
      prisma.reservation.findMany({
        where: { organisationId: id },
        include: { espace: { select: { name: true, shortName: true } } },
        orderBy: { startAt: "desc" },
        take: 50,
      }),
      features.paiements && user.canView("paiements")
        ? prisma.facture.findMany({
            where: { organisationId: id },
            orderBy: { createdAt: "desc" },
            take: 50,
          })
        : Promise.resolve([]),
      features.subventions && user.canView("subventions")
        ? prisma.subvention.findMany({
            where: { organisationId: id },
            orderBy: [{ exercice: "desc" }, { createdAt: "desc" }],
            take: 50,
          })
        : Promise.resolve([]),
      features.documents ? forParent("organisation", id) : Promise.resolve([]),
      features.documents ? docCategories() : Promise.resolve([]),
      prisma.actionLog.findMany({
        where: { OR: [{ detail: { contains: org.name } }, { detail: { contains: `#${id}` } }] },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.creneau.count({
        where: { presence: "absente", status: "prevu", reservation: { organisationId: id } },
      }),
    ]);
  const ici = `/usagers/${id}`;
  const adresse = [org.address, [org.postalCode, org.city].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
  return (
    <>
      <Entete
        titre={org.name}
        retour="/usagers"
        sousTitre={
          <>
            <TypeOrganisation type={org.type} />
            {org.profil ? <span className="ms-2">Profil : {org.profil.label}</span> : null}
            <span className="ms-2 text-muted">· créé le {dateCourte(org.createdAt)}</span>
          </>
        }
        badges={
          !org.isActive ? (
            <Chip teinte="slate" classes="ms-2">
              Inactif
            </Chip>
          ) : !org.validatedAt ? (
            <Chip teinte="amber" classes="ms-2">
              À valider
            </Chip>
          ) : null
        }
        actions={
          peutEditer ? (
            <>
              {!org.validatedAt && org.isActive && user.agitPour(reference?.id) ? (
                <form method="POST" action={`${ici}/valider`} className="d-inline">
                  <input type="hidden" name="csrf_token" value={csrf} />
                  <button type="submit" className="btn btn-primary">
                    <Icone nom="badge-check" taille={14} /> Valider
                  </button>
                </form>
              ) : null}
              <a href={`${ici}/modifier`} className="btn btn-outline-secondary js-modifier">
                <Icone nom="pencil" taille={14} /> Modifier
              </a>
            </>
          ) : null
        }
        menu={
          peutEditer
            ? [
                <MenuLien
                  key="membre"
                  url={`${ici}#membres`}
                  libelle="Voir les membres"
                  icone="users"
                />,
                <MenuSep key="sep" />,
                <MenuPost
                  key="actif"
                  url={`${ici}/actif`}
                  csrf={csrf}
                  libelle={org.isActive ? "Désactiver l'organisation" : "Réactiver l'organisation"}
                  icone={org.isActive ? "ban" : "refresh-cw"}
                  danger={org.isActive}
                  confirm={
                    org.isActive
                      ? "Désactiver cette organisation ? Ses membres ne pourront plus se connecter."
                      : undefined
                  }
                />,
              ]
            : undefined
        }
      />

      {manques.length ? (
        <div className="alert alert-warning d-flex gap-2 align-items-start mb-3">
          <Icone nom="triangle-alert" taille={16} />
          <span>
            <strong>
              {features.portail ? "Dossier incomplet pour réserver." : "Fiche incomplète."}
            </strong>{" "}
            {phraseManques(manques)}{" "}
            {peutEditer ? (
              <a href={`${ici}/modifier`}>Compléter la fiche</a>
            ) : (
              "L'usager sera invité à compléter sa fiche avant de déposer une demande."
            )}
          </span>
        </div>
      ) : null}

      {!org.validatedAt && org.isActive ? (
        <div className="astuce mb-3">
          <Icone nom="info" taille={16} />
          <span>
            Cette organisation n'a pas encore été validée : ses membres ne bénéficient pas des
            tarifs de leur profil et certains espaces leur restent inaccessibles.
            {peutEditer ? " Vérifiez les pièces et la fiche, puis cliquez sur « Valider »." : ""}
          </span>
        </div>
      ) : null}

      <div className="fiche-colonnes fiche-colonnes--6-5">
        <div className="data-card overflow-visible">
          <Section titre="Organisation" icone="building-2">
            <Lus>
              {/* Valeurs courtes en deux colonnes, valeurs longues (adresse, courriel, site) sur
                  toute la largeur pour ne pas être coupées en plein mot. */}
              <Lu label="Type" valeur={<TypeOrganisation type={org.type} />} />
              <Lu label="Profil tarifaire" valeur={org.profil?.label} tiret />
              <Lu label={qualiteRepresentant(org.type)} valeur={nomRepresentant(org)} tiret />
              {org.type === "association" ? (
                <>
                  <Lu label="AG de nomination" valeur={dateCourte(org.legalAppointedAt)} tiret />
                  <Lu
                    label="Conventionnée"
                    valeur={
                      org.conventionnee ? (
                        <Chip teinte="emerald">Oui · prioritaire</Chip>
                      ) : (
                        <span className="text-muted">Non</span>
                      )
                    }
                  />
                  <Lu
                    label="Sportive"
                    valeur={
                      org.sportive ? (
                        <Chip teinte="sky">Oui</Chip>
                      ) : (
                        <span className="text-muted">Non</span>
                      )
                    }
                  />
                </>
              ) : null}
              {org.paiementHorsAppli ? (
                <Lu
                  label="Règlement"
                  valeur={<Chip teinte="slate">Par virement, hors application</Chip>}
                />
              ) : null}
              <Lu
                label="Téléphone"
                valeur={org.phone ? <a href={`tel:${org.phone}`}>{org.phone}</a> : null}
                tiret
              />
              <Lu label="Statut" valeur={org.isActive ? "Active" : "Désactivée"} />
              {absences ? (
                <Lu
                  label="Absences non signalées"
                  valeur={
                    <Chip
                      teinte="red"
                      titre="Créneaux réservés où l'usager n'est pas venu sans prévenir"
                    >
                      {absences}
                    </Chip>
                  }
                />
              ) : null}
              <Lu label="Service de référence" valeur={reference?.name} />
              <Lu
                label="Validée le"
                valeur={
                  org.validatedAt ? (
                    dateHeure(org.validatedAt)
                  ) : (
                    <Chip teinte="amber">En attente de validation</Chip>
                  )
                }
              />
              <Lu label="SIRET" valeur={org.siret} />
              <Lu label="RNA" valeur={org.rna} />
              <Lu label="Adresse" valeur={adresse} tiret pleine />
              <Lu
                label="Courriel"
                valeur={org.email ? <a href={`mailto:${org.email}`}>{org.email}</a> : null}
                tiret
                pleine
              />
              <Lu
                label="Site web"
                valeur={
                  org.website ? (
                    <a href={org.website} target="_blank" rel="noopener">
                      {org.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                    </a>
                  ) : null
                }
                pleine
              />
              <Lu label="Notes internes" valeur={org.notes} pleine pre />
            </Lus>
          </Section>

          <Section
            titre="Membres"
            icone="users"
            nb={org.users.length}
            id="membres"
            droite={
              peutEditer && page.features.portail ? (
                <BoutonOuvrir
                  cible="modal-membre"
                  libelle="Ajouter un membre"
                  icone="user-plus"
                  classe="btn-outline-primary btn-sm"
                />
              ) : null
            }
          >
            {org.users.length ? (
              // Un membre sur trois lignes plutôt qu'un tableau : la colonne est étroite.
              <ul className="liste-lignes list-unstyled mb-0">
                {org.users.map((u) => (
                  <li key={u.id}>
                    <span className="d-flex align-items-center gap-2">
                      {/* L'administrateur ouvre la fiche du compte (journal, sessions, 2FA). */}
                      {user.isAdmin ? (
                        <a
                          href={`/utilisateurs/${u.id}`}
                          className="text-truncate"
                          title="Ouvrir la fiche du compte"
                        >
                          <strong>{nomComplet(u)}</strong>
                        </a>
                      ) : (
                        <strong className="text-truncate">{nomComplet(u)}</strong>
                      )}
                      {u.anonymiseAt ? (
                        <Chip teinte="slate">{libelleEtat("anonymise", u, regles)}</Chip>
                      ) : u.isActive ? (
                        <Chip teinte="emerald">Actif</Chip>
                      ) : (
                        <Chip teinte="slate">Désactivé</Chip>
                      )}
                      {user.isAdmin && u.twoFactorEnabled ? (
                        <Chip teinte="emerald" titre="Double authentification activée">
                          <Icone nom="shield-check" taille={12} /> 2FA
                        </Chip>
                      ) : null}
                      <span className="me-auto" />
                      {peutEditer ? (
                        <div className="row-actions flex-shrink-0">
                          {!u.anonymiseAt ? (
                            <BoutonOuvrir
                              cible={`modal-membre-${u.id}`}
                              libelle="Modifier le membre"
                              icone="pencil"
                              classe="btn-ghost btn-sm"
                              sansTexte
                            />
                          ) : null}
                          <a
                            href={`${ici}/membres/${u.id}/donnees.json`}
                            className="btn btn-ghost btn-icone btn-sm"
                            title="Exporter ses données (demande d'accès RGPD)"
                            aria-label="Exporter ses données"
                            download
                          >
                            <Icone nom="download" taille={14} />
                          </a>
                          <form method="POST" action={`${ici}/membres/${u.id}/reinitialiser`}>
                            <input type="hidden" name="csrf_token" value={csrf} />
                            <button
                              type="submit"
                              className="btn btn-ghost btn-icone btn-sm"
                              title="Envoyer un lien de réinitialisation du mot de passe"
                              aria-label="Envoyer un lien de réinitialisation"
                              disabled={!u.isActive || Boolean(u.anonymiseAt)}
                              data-confirm={`Envoyer un lien de réinitialisation du mot de passe à ${u.email} ?`}
                            >
                              <Icone nom="key-round" taille={14} />
                            </button>
                          </form>
                          <form method="POST" action={`${ici}/membres/${u.id}/actif`}>
                            <input type="hidden" name="csrf_token" value={csrf} />
                            <button
                              type="submit"
                              className={`btn btn-ghost btn-icone btn-sm${u.isActive ? " btn-ghost-danger" : ""}`}
                              disabled={Boolean(u.anonymiseAt)}
                              title={u.isActive ? "Désactiver le compte" : "Réactiver le compte"}
                              aria-label={
                                u.isActive ? "Désactiver le compte" : "Réactiver le compte"
                              }
                              data-confirm={
                                u.isActive
                                  ? `Désactiver le compte de ${nomComplet(u)} ?`
                                  : undefined
                              }
                            >
                              <Icone nom={u.isActive ? "ban" : "refresh-cw"} taille={14} />
                            </button>
                          </form>
                          {peutAnonymiser && !u.anonymiseAt ? (
                            <form method="POST" action={`${ici}/membres/${u.id}/anonymiser`}>
                              <input type="hidden" name="csrf_token" value={csrf} />
                              <button
                                type="submit"
                                className="btn btn-ghost btn-icone btn-sm btn-ghost-danger"
                                title="Anonymiser le compte (droit à l'effacement)"
                                aria-label="Anonymiser le compte"
                                data-confirm={`Anonymiser le compte de ${nomComplet(u)} ? Ses coordonnées sont effacées définitivement et la connexion devient impossible ; ses dossiers restent archivés.`}
                              >
                                <Icone nom="user-x" taille={14} />
                              </button>
                            </form>
                          ) : null}
                        </div>
                      ) : null}
                    </span>
                    <small>
                      <a href={`mailto:${u.email}`}>{u.email}</a>
                      {u.phone ? ` · ${u.phone}` : ""}
                      <br />
                      {u.fonction ? `${u.fonction} · ` : ""}
                      {u.lastLoginAt ? `connexion ${depuis(u.lastLoginAt)}` : "jamais connecté"}
                      {!u.anonymiseAt &&
                      u.isActive &&
                      libelleEtat(etatInactivite(u, regles), u, regles) ? (
                        <span className="text-warning-emphasis">
                          {" "}
                          · {libelleEtat(etatInactivite(u, regles), u, regles)}
                        </span>
                      ) : null}
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted small mb-0">
                {page.features.portail
                  ? "Aucun compte rattaché. Ajoutez un membre pour que l'organisation puisse déposer des demandes sur le portail."
                  : "Aucun compte : le portail est fermé, les agents saisissent les demandes de cette organisation. Son compte sera créé à l'ouverture du portail, d'après son courriel et le nom de son représentant."}
              </p>
            )}
          </Section>

          <Section
            titre="Réservations"
            icone="clipboard-list"
            nb={org._count.reservations}
            ouverte={reservations.length > 0}
          >
            {reservations.length ? (
              // Un dossier sur deux lignes plutôt qu'un tableau : la colonne est étroite.
              <div>
                <ul className="liste-lignes list-unstyled mb-0">
                  {reservations.map((r) => (
                    <li key={r.id}>
                      <span className="d-flex align-items-center gap-2">
                        <a href={`/reservations/${r.id}`} className="me-auto">
                          <strong>{r.numero}</strong>
                        </a>
                        <span className="tabular text-nowrap">
                          {r.gratuit ? "Gratuit" : montantAuCentime(r.montantTtc)}
                        </span>
                        <span className="pastille">
                          <StatutResa status={r.status} dossier={r} />
                        </span>
                      </span>
                      {/* Date et espace d'abord : c'est l'objet, en fin de ligne, qui se tronque. */}
                      <small
                        className="text-truncate"
                        title={`${dateMoyenne(r.startAt)} · ${r.espace.name} · ${r.title}`}
                      >
                        {dateCourte(r.startAt)} · {r.espace.shortName || r.espace.name} · {r.title}
                      </small>
                    </li>
                  ))}
                </ul>
                {org._count.reservations > reservations.length ? (
                  <p className="small text-muted mt-2 mb-0">
                    Les {reservations.length} plus récentes sur {org._count.reservations}.
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="text-muted small mb-0">Aucune réservation pour cet usager.</p>
            )}
          </Section>

          {features.paiements && user.canView("paiements") ? (
            <Section titre="Factures" icone="receipt" nb={org._count.factures} ouverte={false}>
              {factures.length ? (
                // Une facture sur deux lignes plutôt qu'un tableau : la colonne est étroite.
                <ul className="liste-lignes list-unstyled mb-0">
                  {factures.map((f) => (
                    <li key={f.id}>
                      <span className="d-flex align-items-center gap-2">
                        <a href={`/paiements/${f.id}`} className="me-auto">
                          <strong>{f.numero}</strong>
                        </a>
                        <span className="tabular text-nowrap">
                          {montantAuCentime(f.montantTtc)}
                        </span>
                        <span className="pastille">
                          <StatutFacture status={f.status} />
                        </span>
                      </span>
                      {/* « Nature · Salle » puis, à la ligne, la date, l'horaire et l'échéance. */}
                      <small>
                        {f.libelle.split(" · ").slice(0, 2).join(" · ")}
                        <br />
                        {[...f.libelle.split(" · ").slice(2), `éch. ${dateCourte(f.dueAt)}`].join(
                          " · ",
                        )}
                      </small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted small mb-0">Aucune facture.</p>
              )}
            </Section>
          ) : null}

          {features.subventions && user.canView("subventions") ? (
            <Section
              titre="Subventions"
              icone="hand-coins"
              nb={org._count.subventions}
              ouverte={false}
            >
              {subventions.length ? (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Dossier</th>
                        <th>Exercice</th>
                        <th>Type</th>
                        <th className="text-end">Demandé</th>
                        <th className="text-end">Accordé</th>
                        <th>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subventions.map((s) => (
                        <tr key={s.id}>
                          <td>
                            <a href={`/subventions/${s.id}`} className="cell2">
                              <strong>{s.numero}</strong>
                              <small>{s.objet}</small>
                            </a>
                          </td>
                          <td>{s.exercice}</td>
                          <td className="small">{SUBVENTION_TYPES[s.type] ?? s.type}</td>
                          <td className="text-end tabular">{montant(s.montantDemande)}</td>
                          <td className="text-end tabular">
                            {s.montantAccorde !== null ? montant(s.montantAccorde) : "—"}
                          </td>
                          <td>
                            <StatutSubvention status={s.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted small mb-0">Aucune demande de subvention.</p>
              )}
            </Section>
          ) : null}
        </div>

        <div className="data-card overflow-visible">
          {features.documents ? (
            <Section titre="Documents" icone="paperclip" nb={documents.length} id="documents">
              <PiecesAttendues
                type={org.type}
                pieces={documents}
                seuilJours={user.settings.ALERTE_PIECES_JOURS}
              />
              <ListeDocuments
                documents={documents}
                csrf={csrf}
                next={`${ici}#documents`}
                peutSupprimer={() => peutEditer}
                peutDater={(d) => peutEditer && d.kind !== "photo"}
                seuilJours={user.settings.ALERTE_PIECES_JOURS}
                vide="Aucun document : statuts, attestation d'assurance, justificatifs…"
              />
              {peutEditer ? (
                <div className="mt-3">
                  <FormDocument
                    parentKind="organisation"
                    parentId={id}
                    csrf={csrf}
                    next={`${ici}#documents`}
                    kinds={KINDS_ORG}
                    categories={categories}
                    compact
                    validite
                  />
                </div>
              ) : null}
            </Section>
          ) : null}

          <Section titre="Historique" icone="history" nb={historique.length} ouverte={false}>
            {historique.length ? (
              <ul className="historique list-unstyled mb-0">
                {historique.map((h) => (
                  <li key={h.id}>
                    <span className="quand">{dateHeure(h.createdAt)}</span>
                    <span>
                      {h.action}
                      {h.detail ? <span className="text-muted"> · {h.detail}</span> : null}
                      <span className="qui d-block">{h.username}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted small mb-0">Aucune action journalisée.</p>
            )}
          </Section>
        </div>
      </div>

      {peutEditer ? (
        <ModalAction
          id="modal-membre"
          titre="Ajouter un membre"
          action={`${ici}/membres`}
          csrf={csrf}
          bouton="Créer le compte"
          icone="user-plus"
          aide="Un compte usager rattaché à cette organisation. Un mot de passe provisoire sera généré et affiché une seule fois, à remplacer à la première connexion ; la personne recevra aussi le courriel de bienvenue."
        >
          <Grille colonnes={2}>
            <Champ label="Prénom" name="first_name" id="m-first" requis />
            <Champ label="Nom" name="last_name" id="m-last" requis />
            <Champ label="Courriel" name="email" id="m-email" type="email" requis pleine />
            <Champ label="Téléphone" name="phone" id="m-phone" type="tel" />
            <Champ label="Fonction" name="fonction" id="m-fonction" placeholder="Trésorier…" />
          </Grille>
        </ModalAction>
      ) : null}
      {peutEditer
        ? org.users
            .filter((u) => !u.anonymiseAt)
            .map((u) => (
              <ModalAction
                key={u.id}
                id={`modal-membre-${u.id}`}
                titre={`Modifier ${nomComplet(u)}`}
                action={`${ici}/membres/${u.id}/modifier`}
                csrf={csrf}
                icone="pencil"
                aide="Le courriel est l'identifiant de connexion : s'il change, la personne se connecte désormais avec la nouvelle adresse."
              >
                <Grille colonnes={2}>
                  <Champ
                    label="Prénom"
                    name="first_name"
                    id={`e-first-${u.id}`}
                    valeur={u.firstName}
                    requis
                  />
                  <Champ
                    label="Nom"
                    name="last_name"
                    id={`e-last-${u.id}`}
                    valeur={u.lastName}
                    requis
                  />
                  <Champ
                    label="Courriel"
                    name="email"
                    id={`e-email-${u.id}`}
                    type="email"
                    valeur={u.email}
                    requis
                    pleine
                  />
                  <Champ
                    label="Téléphone"
                    name="phone"
                    id={`e-phone-${u.id}`}
                    type="tel"
                    valeur={u.phone}
                  />
                  <Champ
                    label="Fonction"
                    name="fonction"
                    id={`e-fonction-${u.id}`}
                    valeur={u.fonction}
                  />
                </Grille>
              </ModalAction>
            ))
        : null}
    </>
  );
}
