import { notFound } from "next/navigation";
import { BoutonOuvrir, Entete, MenuLien, MenuPost, ModalAction, Section } from "@/components/fiche";
import { Champ, Grille, Interrupteur } from "@/components/formulaire";
import { Icone } from "@/components/icones";
import { Chip } from "@/components/macros";
import { CYCLES, comparer, controler, OBJETS, voisinDe } from "@/lib/circuits";
import { BASCULES } from "@/lib/diagramme-circuit";
import { dateHeure } from "@/lib/libelles";
import { parcoursEffectif, reglagesDeParcours } from "@/lib/parcours-circuit";
import { chargerCircuit } from "@/modules/processus/server";
import { Logigramme } from "@/modules/processus/vues";
import { libellesDe, optionsCriteres, referentiel } from "@/server/circuits";
import { prisma } from "@/server/db";
import { idDeRoute } from "@/server/guards";
import { contexteModule } from "@/server/module";

export const metadata = { title: "Circuit - CityRésa" };

const STATUTS: Record<string, [string, string]> = {
  brouillon: ["Brouillon", "amber"],
  publiee: ["En service", "emerald"],
  archivee: ["Archivée", "slate"],
};

export default async function CircuitPage({ params }: { params: Promise<{ id: string }> }) {
  const page = await contexteModule("processus", "processus");
  if (!page.features.processus) notFound();
  const ecrit = page.user.canEdit("processus");
  const id = idDeRoute((await params).id);
  const c = await chargerCircuit(id);
  if (!c) notFound();
  const [ref, options, autres, nbDossiers] = await Promise.all([
    referentiel(),
    optionsCriteres(),
    prisma.circuit.findMany({
      where: { objet: c.objet, id: { not: c.id }, isActive: true },
      select: { name: true, parDefaut: true },
    }),
    c.objet === "subvention"
      ? prisma.subvention.count({ where: { circuitVersion: { circuitId: c.id } } })
      : c.objet === "campagne"
        ? prisma.campagne.count({ where: { circuitVersion: { circuitId: c.id } } })
        : prisma.reservation.count({ where: { circuitVersion: { circuitId: c.id } } }),
  ]);
  const libelles = libellesDe(options);
  const def = c.definition;
  const parcours = parcoursEffectif(def.parcours);
  const reglages = reglagesDeParcours(parcours);
  const ici = `/circuits-et-services/circuits/${c.id}`;
  const erreurs = controler(c, def, ref, autres);
  const changements =
    c.brouillon && c.definitionPubliee ? comparer(c.definitionPubliee, def, ref) : [];
  const service = def.serviceId ? ref.services.get(def.serviceId) : null;
  // Un parcours venu d'un import peut ne correspondre à aucun réglage de l'écran.
  const personnalise = c.objet === "reservation" && !reglages;
  const bouton = (action: string, cle: string, icone: string, titre: string, danger = false) =>
    !ecrit ? null : (
      <form method="POST" action={ici} className="d-inline">
        <input type="hidden" name="csrf_token" value={page.csrf} />
        <input type="hidden" name="action" value={action} />
        <input type="hidden" name="cle" value={cle} />
        <button
          type="submit"
          className={`btn btn-ghost btn-icone btn-sm${danger ? " btn-ghost-danger" : ""}`}
          title={titre}
          aria-label={titre}
          data-confirm={danger ? `${titre} ?` : undefined}
        >
          <Icone nom={icone} taille={14} />
        </button>
      </form>
    );

  return (
    <>
      <Entete
        retour="/circuits-et-services"
        titre={c.name}
        badges={
          <>
            <Chip
              teinte={c.objet === "subvention" ? "lime" : c.objet === "campagne" ? "rose" : "sky"}
            >
              {OBJETS[c.objet]}
            </Chip>
            {c.parDefaut ? <Chip teinte="slate">Par défaut</Chip> : null}
            {c.publiee ? (
              <Chip teinte="emerald">v{c.publiee.numero} en service</Chip>
            ) : (
              <Chip teinte="amber">Jamais publié</Chip>
            )}
            {c.brouillon ? <Chip teinte="amber">Brouillon v{c.brouillon.numero}</Chip> : null}
            {c.isActive ? null : <Chip teinte="slate">Inactif</Chip>}
          </>
        }
        sousTitre={c.description ?? CYCLES[c.objet].sousTitre}
        actions={
          !ecrit ? null : (
            <>
              <BoutonOuvrir
                cible="modal-identite"
                libelle="Modifier"
                icone="pencil"
                classe="btn-outline-secondary"
              />
              {c.brouillon ? (
                <BoutonOuvrir cible="modal-publier" libelle="Publier" icone="send" />
              ) : null}
            </>
          )
        }
        menu={[
          <MenuLien
            key="export"
            url={`${ici}/export.json`}
            libelle={c.brouillon ? "Exporter le brouillon (fichier)" : "Exporter (fichier)"}
            icone="download"
          />,
          !ecrit ? null : (
            <li key="import">
              <button
                type="button"
                className="dropdown-item"
                data-bs-toggle="modal"
                data-bs-target="#modal-importer"
              >
                <Icone nom="upload" taille={14} />
                Importer un fichier…
              </button>
            </li>
          ),
          <MenuLien
            key="sim"
            url={`/circuits-et-services/simulation?brouillons=1`}
            libelle="Simuler avec les brouillons"
            icone="flask-conical"
          />,
          ecrit && c.brouillon && c.publiee ? (
            <MenuPost
              key="abandon"
              url={ici}
              champs={{ action: "abandonner" }}
              libelle="Abandonner le brouillon"
              icone="rotate-ccw"
              csrf={page.csrf}
              confirm="Abandonner les modifications en cours et revenir à la version en service ?"
            />
          ) : null,
          nbDossiers === 0 && page.user.canDelete("processus") ? (
            <MenuPost
              key="sup"
              url={ici}
              champs={{ action: "supprimer" }}
              libelle="Supprimer le circuit"
              icone="trash-2"
              csrf={page.csrf}
              danger
              confirm={`Supprimer le circuit « ${c.name} » et ses versions ?`}
            />
          ) : null,
        ]}
      />

      {c.brouillon ? (
        <div className={`astuce mb-3${erreurs.length ? " astuce-alerte" : ""}`}>
          <Icone nom={erreurs.length ? "triangle-alert" : "info"} taille={16} />
          <div>
            {erreurs.length ? (
              <>
                <strong>Ce brouillon ne peut pas encore être publié.</strong>
                <ul className="mb-0 ps-3">
                  {erreurs.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <strong>Brouillon prêt à être publié.</strong>{" "}
                {c.publiee
                  ? "Les dossiers en cours gardent la version en service ; les nouvelles demandes suivront celle-ci."
                  : "Tant qu'il n'est pas publié, ce circuit ne reçoit aucun dossier."}
              </>
            )}
            {changements.length ? (
              <div className="small text-muted mt-1">
                Depuis la v{c.publiee?.numero} : {changements.join(" ")}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="data-card">
        <Section
          titre={
            c.brouillon
              ? `Parcours du dossier · brouillon v${c.brouillon.numero}`
              : "Parcours du dossier"
          }
          icone="workflow"
          droite={
            ecrit && c.objet === "reservation" ? (
              <a href={`${ici}/naissance`} className="btn btn-sm btn-outline-secondary">
                <Icone nom="pencil" taille={13} /> Naissance d'une demande
              </a>
            ) : undefined
          }
        >
          <Logigramme
            definition={def}
            referentiel={ref}
            libelles={libelles}
            parDefaut={c.parDefaut}
            objet={c.objet}
            reglage={{
              entree: [
                ...(c.parDefaut ? [] : [`Ordre d'examen : ${c.position}`]),
                service
                  ? `Confié à : ${service.name}`
                  : `Aucun service : ${CYCLES[c.objet].sansService}`,
                ...(personnalise
                  ? [
                      "Parcours personnalisé, venu d'un import : il ne se règle pas sur le dessin. Enregistrer « Naissance d'une demande » le remplace par le cycle complet.",
                    ]
                  : []),
              ],
              actionsEntree: ecrit ? (
                <a href={`${ici}/aiguillage`} className="btn btn-sm btn-outline-secondary">
                  <Icone nom="pencil" taille={13} /> Modifier
                </a>
              ) : null,
              lienNaissance: ecrit && c.objet === "reservation" ? `${ici}/naissance` : undefined,
              lienEtape: ecrit ? (e) => `${ici}/etape?cle=${e.cle}` : undefined,
              actionsEtape: ecrit
                ? (e) => (
                    <>
                      {voisinDe(def.etapes, e.cle, "monter") >= 0
                        ? bouton("monter", e.cle, "chevron-up", `Monter « ${e.libelle} »`)
                        : null}
                      {voisinDe(def.etapes, e.cle, "descendre") >= 0
                        ? bouton("descendre", e.cle, "chevron-down", `Descendre « ${e.libelle} »`)
                        : null}
                      <a
                        href={`${ici}/etape?cle=${e.cle}`}
                        className="btn btn-ghost btn-icone btn-sm"
                        title={`Modifier « ${e.libelle} »`}
                        aria-label={`Modifier « ${e.libelle} »`}
                      >
                        <Icone nom="pencil" taille={14} />
                      </a>
                      {bouton(
                        "etape-supprimer",
                        e.cle,
                        "trash-2",
                        `Retirer « ${e.libelle} »`,
                        true,
                      )}
                    </>
                  )
                : undefined,
              bascule:
                ecrit && !personnalise
                  ? (cle, actif) =>
                      bouton(
                        "parcours-bascule",
                        cle,
                        actif ? "trash-2" : "plus",
                        actif ? BASCULES[cle].retirer : BASCULES[cle].remettre,
                        actif,
                      )
                  : undefined,
              ajout: ecrit ? (m) => `${ici}/etape?moment=${m}` : undefined,
            }}
          />
          <p className="text-muted small mb-0 mt-3">
            {def.etapes.length ? "" : `${CYCLES[c.objet].sansEtape} `}
            {nbDossiers} dossier(s) ont suivi ce circuit.
          </p>
        </Section>

        <Section titre="Versions" icone="history" nb={c.versions.length} ouverte={false}>
          <ul className="liste-simple mb-0" style={{ margin: "0 -18px" }}>
            {c.versions.map((v) => (
              <li key={v.id}>
                <span className="cell2" style={{ flex: 1, whiteSpace: "normal" }}>
                  <span>
                    Version {v.numero}{" "}
                    <Chip teinte={STATUTS[v.status]?.[1] ?? "slate"}>
                      {STATUTS[v.status]?.[0] ?? v.status}
                    </Chip>
                  </span>
                  <small>
                    {v.publieAt
                      ? `publiée le ${dateHeure(v.publieAt)} par ${v.publiePar ?? "—"}`
                      : `créée le ${dateHeure(v.createdAt)} par ${v.createdBy ?? "—"}`}
                    {v.note ? ` · ${v.note}` : ""}
                  </small>
                </span>
                {ecrit && v.status === "archivee" && !c.brouillon ? (
                  <form method="POST" action={ici}>
                    <input type="hidden" name="csrf_token" value={page.csrf} />
                    <input type="hidden" name="action" value="reprendre" />
                    <input type="hidden" name="version" value={v.id} />
                    <button type="submit" className="btn btn-sm btn-outline-secondary">
                      Reprendre en brouillon
                    </button>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {ecrit ? (
        <>
          <ModalAction
            id="modal-identite"
            titre="Modifier le circuit"
            action={ici}
            csrf={page.csrf}
          >
            <input type="hidden" name="action" value="identite" />
            <Grille colonnes={2}>
              <Champ label="Nom" name="name" id="ci-name" requis pleine valeur={c.name} />
              <Champ
                label="Description"
                name="description"
                id="ci-desc"
                pleine
                valeur={c.description}
              />
              <Champ
                label="Ordre d'examen"
                name="position"
                id="ci-pos"
                type="number"
                min={0}
                valeur={c.position}
                aide="Du plus petit au plus grand ; le premier circuit dont la règle s'applique reçoit le dossier."
              />
              <div>
                <Interrupteur
                  label="Circuit par défaut"
                  name="par_defaut"
                  id="ci-defaut"
                  coche={c.parDefaut}
                  aide="Reçoit ce qu'aucune règle ne prend. Un seul par type de dossier."
                />
                <Interrupteur
                  label="Circuit actif"
                  name="is_active"
                  id="ci-actif"
                  coche={c.isActive}
                />
              </div>
            </Grille>
          </ModalAction>

          {c.brouillon ? (
            <ModalAction
              id="modal-publier"
              titre={`Publier la version ${c.brouillon.numero}`}
              action={ici}
              csrf={page.csrf}
              bouton="Publier"
              icone="send"
              aide="La version publiée s'applique aux demandes créées à partir de maintenant. Les dossiers en cours gardent la leur."
            >
              <input type="hidden" name="action" value="publier" />
              <Champ
                label="Note de version"
                name="note"
                id="cp-note"
                placeholder="Ce qui change, et pourquoi"
              />
            </ModalAction>
          ) : null}
          <ModalAction
            id="modal-importer"
            titre="Importer un circuit"
            action={ici}
            csrf={page.csrf}
            bouton="Importer dans le brouillon"
            icone="upload"
            multipart
            aide="Le fichier remplace l'aiguillage et les contrôles du brouillon (créé au besoin). Rien ne s'applique aux dossiers avant la publication ; services et délégations sont retrouvés par leur nom."
          >
            <input type="hidden" name="action" value="importer" />
            <div>
              <label className="form-label" htmlFor="ci-fichier">
                Fichier exporté (JSON)
              </label>
              <input
                type="file"
                name="fichier"
                id="ci-fichier"
                className="form-control"
                accept="application/json,.json"
                required
              />
            </div>
          </ModalAction>
        </>
      ) : null}
    </>
  );
}
