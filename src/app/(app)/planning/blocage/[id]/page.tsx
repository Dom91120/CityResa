import { notFound } from "next/navigation";
import { BoutonOuvrir, Entete, Lu, Lus, ModalAction, Section } from "@/components/fiche";
import { Icone } from "@/components/icones";
import { VideBloc } from "@/components/liste";
import { Chip, PastilleEspace, StatutResa } from "@/components/macros";
import { dateHeure, dateMoyenne, duree, periode, plage } from "@/lib/libelles";
import { parisParts } from "@/lib/paris-time";
import { enJourneesEntieres, saisieDeBlocage } from "@/lib/planning-vues";
import { prisma } from "@/server/db";
import { apercuFermeture } from "@/server/fermetures";
import { idDeRoute } from "@/server/guards";
import { contexteModule } from "@/server/module";
import { familleEspace } from "@/server/reservations";
import { retourFiche } from "@/server/retour";

export const metadata = { title: "Blocage - CityRésa" };

/** Le détail d'un blocage du planning : l'espace fermé, la période, le motif, qui l'a posé. */
export default async function BlocagePage({ params }: { params: Promise<{ id: string }> }) {
  const page = await contexteModule("planning");
  const id = idDeRoute((await params).id);
  const b = await prisma.indisponibilite.findUnique({
    where: { id },
    include: {
      espace: { select: { id: true, name: true, color: true, site: { select: { name: true } } } },
    },
  });
  if (!b || !page.user.consulteEspace(b.espaceId)) notFound();

  const [famille, dossiers, auteur] = await Promise.all([
    familleEspace(b.espaceId),
    apercuFermeture(b.espaceId, b.startAt, b.endAt),
    b.createdBy
      ? prisma.user.findUnique({ where: { email: b.createdBy }, select: { name: true } })
      : null,
  ]);
  const autres = await prisma.espace.findMany({
    where: { id: { in: famille.filter((e) => e !== b.espaceId) } },
    select: { id: true, name: true, color: true },
    orderBy: { name: "asc" },
  });
  const maintenant = new Date();
  const etat =
    b.endAt <= maintenant
      ? { libelle: "Terminé", teinte: "slate" }
      : b.startAt <= maintenant
        ? { libelle: "En cours", teinte: "amber" }
        : { libelle: "À venir", teinte: "sky" };
  const peutLever = page.user.canEdit("reservations") && page.user.gereEspace(b.espaceId);
  const minutes = Math.round((b.endAt.getTime() - b.startAt.getTime()) / 60000);
  // De minuit à minuit : la période se lit en jours (le dernier est inclus), sans heures.
  const debutEntier = parisParts(b.startAt).min === 0;
  const finEntiere = parisParts(b.endAt).min === 0;
  const entier = enJourneesEntieres(b);
  const jours = Math.round(minutes / 1440);
  const saisie = saisieDeBlocage(b);

  return (
    <>
      <Entete
        titre={b.motif || "Espace indisponible"}
        sousTitre={`Blocage · ${b.espace.name} · ${periode(b.startAt, b.endAt)}`}
        retour="/planning"
        badges={
          <Chip teinte={etat.teinte} classes="ms-2">
            {etat.libelle}
          </Chip>
        }
        actions={
          peutLever ? (
            // Deux gestes : deux boutons, pas un menu.
            <>
              <BoutonOuvrir
                cible="modal-modifier-blocage"
                libelle="Modifier"
                icone="pencil"
                classe="btn-outline-secondary"
              />
              <form method="POST" action={`/planning/blocage/${b.id}/supprimer`}>
                <input type="hidden" name="csrf_token" value={page.csrf} />
                <input type="hidden" name="next" value={await retourFiche("/planning")} />
                <button
                  type="submit"
                  className="btn btn-outline-danger"
                  data-confirm="Lever ce blocage de l'espace ?"
                >
                  <Icone nom="x" taille={14} /> Lever ce blocage
                </button>
              </form>
            </>
          ) : null
        }
      />
      <div className="fiche-colonnes fiche-colonnes--50-50">
        <div className="data-card overflow-visible">
          <Section titre="Blocage" icone="ban">
            <Lus intitule="72px">
              <Lu
                label="Espace"
                valeur={
                  <span className="d-flex align-items-center gap-2">
                    <PastilleEspace couleur={b.espace.color} />
                    <a href={`/espaces/${b.espace.id}`}>{b.espace.name}</a>
                  </span>
                }
                pleine
              />
              <Lu label="Site" valeur={b.espace.site.name} pleine />
              {/* Une heure quand il y en a une ; rien pour un jour pris en entier. */}
              <Lu
                label="Du"
                valeur={debutEntier ? dateMoyenne(b.startAt) : dateHeure(b.startAt)}
                pleine
              />
              <Lu
                label="Au"
                valeur={
                  finEntiere ? dateMoyenne(new Date(b.endAt.getTime() - 1)) : dateHeure(b.endAt)
                }
                pleine
              />
              <Lu
                label="Durée"
                valeur={
                  entier
                    ? `${jours} journée${jours > 1 ? "s" : ""} entière${jours > 1 ? "s" : ""}`
                    : duree(minutes)
                }
                pleine
              />
              <Lu label="Motif" valeur={b.motif} pleine pre />
              <Lu
                label="Posé par"
                valeur={auteur?.name ? `${auteur.name} (${b.createdBy})` : b.createdBy}
                pleine
              />
              <Lu label="Posé le" valeur={dateHeure(b.createdAt)} pleine />
            </Lus>
            {autres.length ? (
              <p className="text-muted small mt-3 mb-0">
                <Icone nom="info" taille={14} /> Le blocage ferme aussi{" "}
                {autres.map((e, i) => (
                  <span key={e.id}>
                    {i ? ", " : ""}
                    <a href={`/espaces/${e.id}`}>{e.name}</a>
                  </span>
                ))}{" "}
                : la salle qui contient cet espace, ou ses sous-espaces.
              </p>
            ) : null}
          </Section>
        </div>
        <div className="data-card overflow-visible">
          <Section titre="Réservations sur la période" icone="clipboard-list" nb={dossiers.length}>
            {dossiers.length ? (
              <>
                <p className="text-muted small">
                  Ces créneaux sont restés en place malgré le blocage : annulez-les ou reportez-les
                  depuis leur dossier.
                </p>
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Dossier</th>
                        <th>Demandeur</th>
                        <th>Statut</th>
                        <th>Créneaux</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dossiers.map((d) => (
                        <tr key={d.reservationId}>
                          <td>
                            <a href={`/reservations/${d.reservationId}`}>{d.numero}</a>
                            <div className="text-muted small">{d.title}</div>
                          </td>
                          <td>{d.demandeur || <span className="text-faint">—</span>}</td>
                          <td>
                            <StatutResa status={d.status} dossier={d} dossierId={d.reservationId} />
                          </td>
                          <td className="small">
                            {d.occurrences.map((o) => (
                              <div key={o.creneauId} className="text-nowrap">
                                {plage(o.startAt, o.endAt)}
                              </div>
                            ))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <VideBloc
                icone="calendar-check"
                titre="Aucune réservation"
                texte="Aucun créneau ne tombe pendant ce blocage."
              />
            )}
          </Section>
        </div>
      </div>

      {peutLever ? (
        <ModalAction
          id="modal-modifier-blocage"
          titre="Modifier le blocage"
          action={`/planning/blocage/${b.id}/modifier`}
          csrf={page.csrf}
          icone="check"
          aide={`Changez la période ou le motif du blocage de ${b.espace.name}. Les réservations en place sur la nouvelle période ne sont pas annulées : elles s'affichent sur cette page. Pour bloquer un autre espace, levez ce blocage et posez-en un nouveau.`}
        >
          <div className="grille grille-2">
            <div>
              <label className="form-label" htmlFor="bloc-date">
                Du <span className="req">*</span>
              </label>
              <input
                type="date"
                name="date"
                id="bloc-date"
                className="form-control"
                defaultValue={saisie.du}
                required
              />
            </div>
            <div>
              <label className="form-label" htmlFor="bloc-date-fin">
                Au
              </label>
              <input
                type="date"
                name="date_fin"
                id="bloc-date-fin"
                className="form-control"
                defaultValue={saisie.au}
              />
              <div className="form-text">Vide : le même jour.</div>
            </div>
            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                name="journee_debut"
                id="bloc-journee-debut"
                defaultChecked={saisie.premierJourEntier}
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
                defaultChecked={saisie.dernierJourEntier}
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
                defaultValue={saisie.heureDebut}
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
                defaultValue={saisie.heureFin}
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
                defaultValue={b.motif ?? ""}
                placeholder="Travaux, conseil municipal, fermeture annuelle…"
              />
            </div>
          </div>
        </ModalAction>
      ) : null}
    </>
  );
}
