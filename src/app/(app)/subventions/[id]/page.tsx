import { notFound } from "next/navigation";
import { FormDocument } from "@/components/documents";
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
import { Icone } from "@/components/icones";
import { Chip, OuiNon, StatutSubvention, TypeOrganisation } from "@/components/macros";
import { lienApercu } from "@/lib/apercu-pdf";
import {
  AVIS_LABELS,
  SUBVENTION_NATURES,
  SUBVENTION_STATUS,
  SUBVENTION_TYPES,
} from "@/lib/constantes";
import { etatPieces, FICHES, fichesIncompletes, numeroFiche } from "@/lib/dossier-subvention";
import { nomRepresentant } from "@/lib/dossier-usager";
import { dateCourte, dateHeure, depuis, montant } from "@/lib/libelles";
import { todayParisISO } from "@/lib/paris-time";
import { planDe, ratioDemande, totaux } from "@/lib/plan-budget";
import {
  avisCommissionOuvert,
  jalonsSubvention,
  referenceDeliberation,
  transitionsSubvention,
} from "@/lib/subventions";
import { CarteCircuit } from "@/modules/processus/dossier";
import {
  ChipCampagne,
  LectureFiche,
  ListeManques,
  PiecesDossier,
} from "@/modules/subventions/dossier-vues";
import {
  chargerSubvention,
  peutInstruire,
  TRANSITION_LIBELLES,
} from "@/modules/subventions/server";
import { ChipAvis, TypeSubvention } from "@/modules/subventions/vues";
import { etatCircuit } from "@/server/circuits";
import { commissionDuDossier, consultation, porteurSubvention } from "@/server/circuits-subvention";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import { docCategories, forParent } from "@/server/documents";
import { idDeRoute } from "@/server/guards";
import { contexteModule } from "@/server/module";
import { estNumeroProvisoire } from "@/server/numerotation";
import { dossierDe, enRedaction, manquesDe, pourManques } from "@/server/subventions-dossier";

export const metadata = { title: "Dossier de subvention - CityRésa" };

function Frise({ status, commission }: { status: string; commission: boolean }) {
  const ETAPES = jalonsSubvention(commission);
  if (status === "refusee")
    return (
      <div className="frise frise--grande">
        <div className="frise-etape faite">
          <div className="pt" />
          Déposé
        </div>
        <div className="frise-etape faite">
          <div className="pt" />
          Instruit
        </div>
        <div className="frise-etape courante" style={{ color: "var(--danger)" }}>
          <div
            className="pt"
            style={{ background: "var(--danger)", boxShadow: "0 0 0 3px var(--danger-dim)" }}
          />
          Refusé
        </div>
      </div>
    );
  const index = Math.max(
    0,
    ETAPES.findIndex((e) => e.cle === status),
  );
  return (
    <div className="frise frise--grande">
      {ETAPES.map((e, i) => (
        <div
          key={e.cle}
          className={`frise-etape${i < index ? " faite" : i === index ? " courante" : ""}`}
        >
          <div className="pt" />
          {e.label}
        </div>
      ))}
    </div>
  );
}

export default async function SubventionPage({ params }: { params: Promise<{ id: string }> }) {
  const page = await contexteModule("subventions", "subventions");
  const id = idDeRoute((await params).id);
  const s = await chargerSubvention(id);
  if (!s) notFound();
  const [documents, categories, secteurs, manques] = await Promise.all([
    forParent("subvention", id),
    page.features.documents ? docCategories() : Promise.resolve([]),
    prisma.referential.findMany({
      where: { kind: "subvention_secteur", isActive: true },
      orderBy: [{ position: "asc" }, { label: "asc" }],
    }),
    manquesDe(s, true),
  ]);
  const { user } = page;
  const peutEditer = user.canEdit("subventions");
  const decide = peutInstruire(user, s);
  const circuit = page.features.processus ? await consultation(s) : null;
  // Le circuit dit si le dossier passe par la commission avant le vote.
  const commission = await commissionDuDossier(s);
  // Les étapes que le circuit place avant le vote (visa, relecture).
  const etapesVote = circuit ? await etatCircuit(porteurSubvention(s)) : null;
  const ici = `/subventions/${id}`;
  const org = s.organisation;
  const d = dossierDe(s);
  const plan = planDe(org.sportive);
  const seuilCertification = (await getSettings()).VALORISATION_SEUIL_CERTIFICATION;
  const ctx = { s, d, sportive: org.sportive, plan, seuilCertification };
  const pieces = documents.filter((x) => x.kind !== "dossier" && x.kind !== "deliberation");
  const deliberations = documents.filter((x) => x.kind === "deliberation");
  const votee = s.status === "votee" || s.status === "versee";
  const refDeliberation = referenceDeliberation({
    numero: s.deliberationNumero,
    date: s.deliberationDate ? dateCourte(s.deliberationDate) : null,
  });
  const pdfId = s.dossierDocumentId ?? documents.find((x) => x.kind === "dossier")?.id ?? null;
  const redaction = enRedaction(s);
  const incompletes = fichesIncompletes(manques);
  const transitions = decide && !redaction ? transitionsSubvention(s.status, commission) : [];
  // Le vote part du montant proposé par la commission, à défaut du montant demandé.
  const montantSuggere = s.commissionMontant ?? s.montantDemande;
  const t = totaux(plan, { ...d.budget.charges, ...d.budget.produits });
  const ratio = ratioDemande(s.montantDemande, t.produitsDirects);
  const contactOrg = [nomRepresentant(org), org.email, org.phone].filter(Boolean).join(" · ");
  // Un dossier renvoyé comme incomplet garde son numéro : seul un brouillon jamais déposé n'en a pas.
  const sansNumero = estNumeroProvisoire(s.numero);
  const titre = sansNumero
    ? `Dossier ${s.exercice} en rédaction`
    : `Dossier ${s.numero}${redaction ? " · en rédaction" : ""}`;
  return (
    <>
      <Entete
        titre={titre}
        sousTitre={
          <>
            <a href={`/usagers/${org.id}`}>{org.name}</a> · exercice {s.exercice} ·{" "}
            {SUBVENTION_NATURES[s.nature] ?? s.nature}
            {s.montantDemande ? ` · ${montant(s.montantDemande)} demandés` : ""}
          </>
        }
        retour="/subventions"
        badges={
          <>
            <TypeSubvention type={s.type} />
            <StatutSubvention status={s.status} />
            {org.sportive ? <Chip teinte="sky">Sportive</Chip> : null}
            {s.campagne ? <ChipCampagne c={s.campagne} /> : null}
          </>
        }
        actions={
          <>
            {decide && redaction ? (
              <a href={`${ici}/dossier/presentation`} className="btn btn-primary">
                <Icone nom="pencil" taille={14} /> Compléter le dossier
              </a>
            ) : null}
            {decide && !redaction && ["deposee", "instruction"].includes(s.status) ? (
              <BoutonOuvrir
                cible="modal-incomplet"
                libelle="Renvoyer comme incomplet"
                icone="rotate-ccw"
                classe="btn-outline-secondary"
              />
            ) : null}
            <a
              href={lienApercu(
                pdfId ? `/documents/${pdfId}/view` : `${ici}/dossier.pdf`,
                `Dossier ${sansNumero ? `${s.exercice} en rédaction` : s.numero} · ${s.organisation.name}`,
                ici,
              )}
              className="btn btn-outline-secondary"
            >
              <Icone nom="file-text" taille={14} /> PDF
            </a>
          </>
        }
        menu={[
          <MenuLien
            key="org"
            url={`/usagers/${org.id}`}
            libelle="Fiche de l'association"
            icone="building-2"
          />,
          <MenuLien
            key="fiches"
            url={`${ici}/dossier/presentation`}
            libelle="Parcourir les fiches"
            icone="file-text"
          />,
          <MenuLien
            key="campagnes"
            url="/subventions/campagnes"
            libelle="Campagnes de subventions"
            icone="calendar"
          />,
          decide && !redaction ? (
            <MenuLien
              key="modifier"
              url={`${ici}/modifier`}
              libelle="Modifier l'objet et le montant"
              icone="pencil"
            />
          ) : null,
          <MenuLien
            key="export"
            url={`/subventions/export.csv?exercice=${s.exercice}`}
            libelle={`Export CSV de l'exercice ${s.exercice}`}
            icone="download"
          />,
          user.canDelete("subventions") && ["brouillon", "deposee"].includes(s.status) ? (
            <MenuSep key="sep" />
          ) : null,
          user.canDelete("subventions") && ["brouillon", "deposee"].includes(s.status) ? (
            <MenuPost
              key="supprimer"
              url={`${ici}/supprimer`}
              libelle="Supprimer le dossier"
              icone="trash-2"
              csrf={page.csrf}
              danger
              confirm={`Supprimer définitivement le dossier ${s.numero} ?`}
            />
          ) : null,
        ]}
      />

      <div className="fiche-colonnes fiche-colonnes--50-50">
        <div className="data-card">
          <Section titre="Cadre réservé à l'administration" icone="clipboard-check">
            <Lus intitule="75px">
              <Lu label="Numéro" valeur={sansNumero ? null : s.numero} tiret />
              <Lu label="Reçu le" valeur={s.recuAt ? dateHeure(s.recuAt) : null} tiret />
              <Lu
                label="Campagne"
                valeur={
                  s.campagne
                    ? `${s.campagne.label} (dépôt jusqu'au ${dateCourte(s.campagne.clotureDate)})`
                    : null
                }
                tiret
              />
              <Lu label="Déposé par" valeur={s.depositedBy} />
              <Lu label="Instructeur" valeur={s.instructeur} />
              <Lu
                label="Signature"
                valeur={
                  s.signeAt
                    ? `${s.signeNom}${s.signeQualite ? `, ${s.signeQualite}` : ""}${s.signeMandataire ? " (mandataire)" : ""} · ${dateHeure(s.signeAt)}`
                    : redaction
                      ? null
                      : "Dossier papier signé"
                }
                tiret
              />
              <Lu
                label="Montant accordé"
                valeur={
                  s.montantAccorde !== null ? <strong>{montant(s.montantAccorde)}</strong> : null
                }
              />
              <Lu label="Décision le" valeur={s.decisionAt ? dateHeure(s.decisionAt) : null} />
              <Lu label="Délibération" valeur={votee ? refDeliberation || null : null} />
              <Lu label="Versée le" valeur={s.verseAt ? dateCourte(s.verseAt) : null} />
              <Lu label="Note de décision" valeur={s.decisionNote} pleine pre />
            </Lus>
            {decide ? (
              <form
                method="POST"
                action={`${ici}/secteur`}
                className="d-flex align-items-end gap-2 mt-3"
                data-auto-submit
              >
                <input type="hidden" name="csrf_token" value={page.csrf} />
                <div style={{ flex: "0 1 320px" }}>
                  <label className="form-label" htmlFor="f-secteur">
                    Secteur d'instruction
                  </label>
                  <select
                    name="secteur_id"
                    id="f-secteur"
                    className="form-select form-select-sm"
                    defaultValue={s.secteurId ?? ""}
                  >
                    <option value="">—</option>
                    {secteurs.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-sm btn-outline-secondary">
                  <Icone nom="check" taille={14} /> Enregistrer
                </button>
              </form>
            ) : (
              <Lus intitule="75px">
                <Lu label="Secteur" valeur={s.secteur?.label} />
              </Lus>
            )}
          </Section>

          <Section titre="Synthèse de la demande" icone="hand-coins">
            <Lus intitule="72px">
              <Lu label="Objet" valeur={s.objet} pleine />
              <Lu label="Type" valeur={SUBVENTION_TYPES[s.type] ?? s.type} />
              <Lu
                label="Montant demandé"
                valeur={s.montantDemande ? <strong>{montant(s.montantDemande)}</strong> : null}
                tiret
              />
              <Lu
                label="Total des produits prévus"
                valeur={t.produitsDirects ? montant(t.produitsDirects) : null}
              />
              <Lu
                label="Part de la subvention"
                valeur={ratio === null ? null : `${ratio.toLocaleString("fr-FR")} %`}
              />
              <Lu
                label={`Subvention ${s.exercice - 1}`}
                valeur={
                  d.bilan.subventionPrecedente !== null
                    ? montant(d.bilan.subventionPrecedente)
                    : null
                }
              />
              <Lu
                label="Adhérents"
                valeur={
                  d.effectifs.exercicePrecedent.total !== null
                    ? `${d.effectifs.exercicePrecedent.total}${d.effectifs.exercicePrecedent.chatillonnais !== null ? ` dont ${d.effectifs.exercicePrecedent.chatillonnais} Châtillonnais` : ""}`
                    : null
                }
              />
              <Lu
                label="Bénévoles / salariés"
                valeur={
                  d.effectifs.benevoles !== null || d.effectifs.salaries !== null
                    ? `${d.effectifs.benevoles ?? 0} / ${d.effectifs.salaries ?? 0}`
                    : null
                }
              />
            </Lus>
            {redaction ? (
              <div className="mt-3">
                <ListeManques manques={manques} base={`${ici}/dossier`} />
              </div>
            ) : null}
          </Section>

          {FICHES.filter((f) => f.cle !== "pieces" && f.cle !== "attestation").map((f) => (
            <Section
              key={f.cle}
              titre={`${numeroFiche(f.cle)}. ${f.titre}`}
              icone={f.icone}
              ouverte={false}
              droite={
                incompletes.has(f.cle) ? (
                  <Chip teinte="amber">incomplète</Chip>
                ) : decide && redaction ? (
                  <a href={`${ici}/dossier/${f.cle}`} className="small">
                    modifier
                  </a>
                ) : undefined
              }
            >
              <LectureFiche cle={f.cle as Exclude<typeof f.cle, "pieces">} ctx={ctx} org={org} />
            </Section>
          ))}

          <Section titre="Association" icone="building-2" ouverte={false}>
            <Lus intitule="62px">
              <Lu
                label="Nom"
                valeur={
                  <span className="d-inline-flex align-items-center gap-2">
                    <a href={`/usagers/${org.id}`}>{org.name}</a>
                    <TypeOrganisation type={org.type} />
                  </span>
                }
              />
              <Lu label="Validée" valeur={<OuiNon v={Boolean(org.validatedAt)} />} />
              <Lu label="Sportive" valeur={<OuiNon v={org.sportive} />} />
              <Lu label="Contact" valeur={contactOrg} pleine />
              <Lu label="RNA" valeur={org.rna} />
              <Lu label="SIRET" valeur={org.siret} />
              <Lu
                label="Comptes du portail"
                valeur={
                  org.users.length
                    ? org.users
                        .map((u) => `${u.firstName} ${u.lastName}`.trim() || u.email)
                        .join(", ")
                    : "aucun compte : l'association n'a pas accès au portail"
                }
                pleine
              />
            </Lus>
          </Section>

          <Section titre={`${numeroFiche("pieces")}. Pièces`} icone="paperclip" nb={pieces.length}>
            <PiecesDossier
              seuilCertification={seuilCertification}
              etats={etatPieces(
                pourManques(s, d),
                pieces.map((p) => p.kind),
              )}
              documents={pieces}
              csrf={page.csrf}
              next={ici}
              // Les pièces se déposent et se retirent dans le service qui instruit le dossier.
              peutSupprimer={() => decide}
            />
            {page.features.documents && decide ? (
              <div className="mt-3">
                <FormDocument
                  parentKind="subvention"
                  parentId={id}
                  csrf={page.csrf}
                  next={ici}
                  categories={categories}
                  kinds={[
                    ...etatPieces(pourManques(s, d), []).map(
                      (e) => [e.piece.kind, e.piece.libelle] as [string, string],
                    ),
                    ["piece", "Autre pièce justificative"],
                    ["autre", "Autre"],
                  ]}
                />
              </div>
            ) : null}
          </Section>

          {FICHES.filter((f) => f.cle === "attestation").map((f) => (
            <Section
              key={f.cle}
              titre={`${numeroFiche(f.cle)}. ${f.titre}`}
              icone={f.icone}
              ouverte={false}
              droite={
                incompletes.has(f.cle) ? (
                  <Chip teinte="amber">incomplète</Chip>
                ) : decide && redaction ? (
                  <a href={`${ici}/dossier/${f.cle}`} className="small">
                    modifier
                  </a>
                ) : undefined
              }
            >
              <LectureFiche cle={f.cle as Exclude<typeof f.cle, "pieces">} ctx={ctx} org={org} />
            </Section>
          ))}
        </div>

        <div className="d-flex flex-column gap-3">
          <div className="data-card">
            <Section titre="Instruction" icone="gavel">
              <div className="mb-3">
                <Frise status={s.status} commission={commission || s.status === "avis"} />
              </div>
              <p className="text-muted small mb-3">
                {redaction
                  ? `Dossier en rédaction${s.campagne ? ` pour la ${s.campagne.label.toLowerCase()}` : ""} : l'association (ou un agent) le complète puis le dépose.`
                  : s.status === "deposee"
                    ? "Dossier reçu : vérifiez les pièces, renvoyez-le s'il est incomplet, sinon prenez-le en instruction."
                    : s.status === "instruction"
                      ? `En instruction${s.instructeur ? ` par ${s.instructeur}` : ""} : vérifiez le dossier puis ${commission ? "soumettez-le à la commission" : "enregistrez le vote du conseil municipal (ce circuit ne passe pas par la commission)"}.`
                      : s.status === "avis"
                        ? s.commissionAvis
                          ? "La commission a rendu son avis : enregistrez le vote du conseil municipal, ou refusez."
                          : "Soumis à la commission : reportez son avis ci-dessous, puis enregistrez le vote du conseil municipal."
                        : s.status === "votee"
                          ? `Voté${s.decisionAt ? ` le ${dateCourte(s.decisionAt)}` : ""} pour ${montant(s.montantAccorde ?? 0)} : marquez-le versé une fois le paiement effectué.`
                          : s.status === "versee"
                            ? `Subvention versée${s.verseAt ? ` le ${dateCourte(s.verseAt)}` : ""} : dossier clos.`
                            : s.status === "refusee"
                              ? `Refusé${s.decisionAt ? ` le ${dateCourte(s.decisionAt)}` : ""}.`
                              : SUBVENTION_STATUS[s.status]?.label}
              </p>
              {transitions.length ? (
                <div className="d-flex flex-wrap gap-2">
                  {transitions.map((tr) => {
                    const lib = TRANSITION_LIBELLES[tr];
                    if (tr === "votee" || tr === "refusee" || tr === "versee")
                      return (
                        <BoutonOuvrir
                          key={tr}
                          cible={`modal-${tr}`}
                          libelle={lib.label}
                          icone={lib.icone}
                          classe={tr === "refusee" ? "btn-outline-danger" : "btn-primary"}
                        />
                      );
                    return (
                      <form key={tr} method="POST" action={`${ici}/statut`}>
                        <input type="hidden" name="csrf_token" value={page.csrf} />
                        <input type="hidden" name="statut" value={tr} />
                        <input type="hidden" name="next" value={ici} />
                        <button
                          type="submit"
                          className="btn btn-primary"
                          data-confirm={`${lib.label} : ${lib.aide} Continuer ?`}
                        >
                          <Icone nom={lib.icone} taille={14} /> {lib.label}
                        </button>
                      </form>
                    );
                  })}
                </div>
              ) : redaction && decide ? (
                <a href={`${ici}/dossier/attestation`} className="btn btn-outline-primary">
                  <Icone nom="send" taille={14} /> Vérifier et déposer
                </a>
              ) : !peutEditer && user.agitPour(s.serviceId) && s.serviceId ? (
                <p className="text-faint small mb-0">
                  <Icone nom="lock" taille={13} /> Votre service instruit ce dossier, mais votre
                  rôle n'a pas l'écriture sur les subventions : demandez-la à un administrateur.
                </p>
              ) : !decide && s.serviceId && peutEditer ? (
                <p className="text-faint small mb-0">
                  <Icone nom="lock" taille={13} /> Ce dossier est instruit par{" "}
                  {s.service?.name ?? "un autre service"} : vous le consultez.
                </p>
              ) : !decide ? (
                <p className="text-faint small mb-0">Vous consultez ce dossier en lecture seule.</p>
              ) : null}
            </Section>
          </div>

          {circuit ? (
            <div className="data-card circuit" id="circuit">
              <h5>
                <Icone nom="workflow" taille={16} /> Circuit
                <small>
                  {circuit.circuit
                    ? `${circuit.circuit.name} · v${circuit.circuit.numero}`
                    : "Aucun circuit"}
                </small>
              </h5>
              {circuit.service ? (
                <p className="circuit-service">
                  Dossier instruit par <strong>{circuit.service.name}</strong>
                  {circuit.service.email || circuit.service.phone
                    ? ` (${[circuit.service.email, circuit.service.phone].filter(Boolean).join(" · ")})`
                    : ""}
                </p>
              ) : null}
              <p className="text-muted small mb-0">
                {circuit.commission
                  ? "Ce circuit passe par la commission : son avis est reporté sur le dossier avant le vote du conseil municipal."
                  : "Ce circuit ne passe pas par la commission : de l'instruction au vote du conseil municipal."}
              </p>
              {etapesVote ? (
                <CarteCircuit
                  etat={etapesVote}
                  dossier={s}
                  csrf={page.csrf}
                  peutDecider={decide}
                  userId={user.id}
                  base={ici}
                  sansEntete
                />
              ) : null}
            </div>
          ) : null}
          {commission || s.commissionAvis || s.status === "avis" ? (
            <div className="data-card" id="commission">
              <Section
                titre="Avis de la commission"
                icone="users"
                droite={s.commissionAvis ? <ChipAvis avis={s.commissionAvis} /> : undefined}
              >
                {s.commissionAvis ? (
                  <Lus intitule="90px">
                    <Lu
                      label="Séance du"
                      valeur={s.commissionDate ? dateCourte(s.commissionDate) : null}
                      tiret
                    />
                    <Lu
                      label="Montant proposé"
                      valeur={s.commissionMontant !== null ? montant(s.commissionMontant) : null}
                      tiret
                    />
                    <Lu label="Observations" valeur={s.commissionNote} pleine pre />
                  </Lus>
                ) : (
                  <p className="text-muted small">
                    {s.status === "avis"
                      ? "La commission n'a pas encore rendu son avis, ou il n'est pas encore reporté ici."
                      : votee || s.status === "refusee"
                        ? "Aucun avis de la commission n'a été reporté sur ce dossier."
                        : "L'avis se reporte une fois le dossier soumis à la commission."}
                  </p>
                )}
                {decide && avisCommissionOuvert(s) ? (
                  <form method="POST" action={`${ici}/avis`} className="mt-2" data-double-envoi>
                    <input type="hidden" name="csrf_token" value={page.csrf} />
                    <input type="hidden" name="next" value={`${ici}#commission`} />
                    <div className="form-label">
                      {s.commissionAvis
                        ? "Corriger l'avis reporté"
                        : "Reporter l'avis de la commission"}
                    </div>
                    <div className="grille grille-3">
                      <div>
                        <label className="form-label" htmlFor="a-avis">
                          Avis <span className="req">*</span>
                        </label>
                        <select
                          name="avis"
                          id="a-avis"
                          className="form-select form-select-sm"
                          defaultValue={s.commissionAvis ?? ""}
                          required
                        >
                          <option value="" disabled>
                            Choisir…
                          </option>
                          {Object.entries(AVIS_LABELS).map(([v, l]) => (
                            <option key={v} value={v}>
                              {l.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="form-label" htmlFor="a-date">
                          Séance du <span className="req">*</span>
                        </label>
                        <input
                          type="date"
                          name="date"
                          id="a-date"
                          className="form-control form-control-sm"
                          defaultValue={
                            s.commissionDate
                              ? s.commissionDate.toISOString().slice(0, 10)
                              : todayParisISO()
                          }
                          max={todayParisISO()}
                          required
                        />
                      </div>
                      <div>
                        <label className="form-label" htmlFor="a-montant">
                          Montant proposé (€)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          name="montant"
                          id="a-montant"
                          className="form-control form-control-sm"
                          defaultValue={s.commissionMontant ?? ""}
                          placeholder={String(s.montantDemande)}
                        />
                      </div>
                      <div style={{ gridColumn: "1 / -1" }}>
                        <label className="form-label" htmlFor="a-note">
                          Observations de la commission
                        </label>
                        <textarea
                          name="note"
                          id="a-note"
                          className="form-control form-control-sm"
                          rows={3}
                          defaultValue={s.commissionNote ?? ""}
                          style={{ minHeight: 64 }}
                        />
                      </div>
                    </div>
                    <div className="d-flex justify-content-end">
                      <button type="submit" className="btn btn-sm btn-primary">
                        <Icone nom="check" taille={14} />{" "}
                        {s.commissionAvis ? "Corriger l'avis" : "Enregistrer l'avis"}
                      </button>
                    </div>
                  </form>
                ) : null}
              </Section>
            </div>
          ) : null}

          {votee ? (
            <div className="data-card" id="deliberation">
              <Section titre="Délibération du conseil municipal" icone="gavel">
                <Lus intitule="90px">
                  <Lu
                    label="Séance du"
                    valeur={s.deliberationDate ? dateCourte(s.deliberationDate) : null}
                    tiret
                  />
                  <Lu label="Numéro" valeur={s.deliberationNumero} tiret />
                  <Lu
                    label="Montant accordé"
                    valeur={s.montantAccorde !== null ? montant(s.montantAccorde) : null}
                  />
                  <Lu
                    label="Document"
                    pleine
                    valeur={
                      deliberations.length ? (
                        <span className="d-flex flex-column gap-1">
                          {deliberations.map((doc) => (
                            <a
                              key={doc.id}
                              href={lienApercu(
                                `/documents/${doc.id}/view`,
                                refDeliberation || "Délibération",
                                ici,
                              )}
                            >
                              <Icone nom="file-text" taille={13} /> {doc.filename}
                            </a>
                          ))}
                        </span>
                      ) : (
                        <span className="text-faint">aucun PDF joint</span>
                      )
                    }
                  />
                </Lus>
                {decide ? (
                  <>
                    <form
                      method="POST"
                      action={`${ici}/deliberation`}
                      className="d-flex gap-2 align-items-end flex-wrap mt-3"
                      data-double-envoi
                    >
                      <input type="hidden" name="csrf_token" value={page.csrf} />
                      <input type="hidden" name="next" value={`${ici}#deliberation`} />
                      <div>
                        <label className="form-label" htmlFor="d-date">
                          Séance du <span className="req">*</span>
                        </label>
                        <input
                          type="date"
                          name="deliberation_date"
                          id="d-date"
                          className="form-control form-control-sm"
                          defaultValue={
                            s.deliberationDate ? s.deliberationDate.toISOString().slice(0, 10) : ""
                          }
                          required
                        />
                      </div>
                      <div style={{ flex: "1 1 140px" }}>
                        <label className="form-label" htmlFor="d-numero">
                          Numéro de la délibération
                        </label>
                        <input
                          type="text"
                          name="deliberation_numero"
                          id="d-numero"
                          className="form-control form-control-sm"
                          maxLength={40}
                          defaultValue={s.deliberationNumero ?? ""}
                        />
                      </div>
                      <button type="submit" className="btn btn-sm btn-outline-secondary">
                        <Icone nom="check" taille={14} /> Enregistrer
                      </button>
                    </form>
                    {page.features.documents ? (
                      <form
                        method="POST"
                        action="/documents/upload"
                        encType="multipart/form-data"
                        className="d-flex gap-2 align-items-end flex-wrap mt-3"
                        data-double-envoi
                      >
                        <input type="hidden" name="csrf_token" value={page.csrf} />
                        <input type="hidden" name="parent_kind" value="subvention" />
                        <input type="hidden" name="parent_id" value={id} />
                        <input type="hidden" name="kind" value="deliberation" />
                        <input type="hidden" name="next" value={`${ici}#deliberation`} />
                        <div style={{ flex: "1 1 200px" }}>
                          <label className="form-label" htmlFor="d-fichier">
                            Joindre le PDF de la délibération
                          </label>
                          <input
                            type="file"
                            name="file"
                            id="d-fichier"
                            accept="application/pdf"
                            className="form-control form-control-sm"
                            required
                          />
                        </div>
                        <button type="submit" className="btn btn-sm btn-outline-secondary">
                          <Icone nom="paperclip" taille={14} /> Joindre
                        </button>
                      </form>
                    ) : null}
                  </>
                ) : null}
              </Section>
            </div>
          ) : null}

          <div className="data-card">
            <Section
              titre="Historique"
              icone="history"
              nb={s.histories.length || null}
              ouverte={false}
            >
              {s.histories.length ? (
                <ul className="liste-simple mb-0" style={{ margin: "0 -18px" }}>
                  {s.histories.map((h) => (
                    <li key={h.id}>
                      <span className="cell2" style={{ flex: 1, whiteSpace: "normal" }}>
                        <span>{h.action}</span>
                        <small>{[h.performedBy, h.comment].filter(Boolean).join(" · ")}</small>
                      </span>
                      <span className="quand" title={dateHeure(h.performedAt)}>
                        {depuis(h.performedAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted small mb-0">Aucun événement.</p>
              )}
            </Section>
          </div>
        </div>
      </div>

      {decide && !redaction && ["deposee", "instruction"].includes(s.status) ? (
        <ModalAction
          id="modal-incomplet"
          titre={`Renvoyer le dossier ${s.numero} comme incomplet`}
          action={`${ici}/incomplet`}
          csrf={page.csrf}
          bouton="Renvoyer à l'association"
          icone="rotate-ccw"
          aide="Le dossier repasse en rédaction : l'association reçoit un courriel avec vos remarques et doit le déposer à nouveau avant la clôture de la campagne."
        >
          <label className="form-label" htmlFor="inc-motif">
            Ce qui manque ou est à corriger <span className="req">*</span>
          </label>
          <textarea
            name="motif"
            id="inc-motif"
            className="form-control"
            rows={5}
            required
            defaultValue={manques.length ? manques.map((m) => `- ${m.libelle}`).join("\n") : ""}
          />
        </ModalAction>
      ) : null}
      {transitions.includes("votee") ? (
        <ModalAction
          id="modal-votee"
          titre={`Vote de la subvention ${s.numero}`}
          action={`${ici}/statut`}
          csrf={page.csrf}
          bouton="Enregistrer le vote"
          icone="gavel"
          aide={`Reportez la délibération du conseil municipal. Montant demandé : ${montant(s.montantDemande)}${s.commissionMontant !== null ? ` · proposé par la commission : ${montant(s.commissionMontant)}` : ""}. L'association recevra un courriel.`}
        >
          <input type="hidden" name="statut" value="votee" />
          <input type="hidden" name="next" value={ici} />
          <div className="mb-3">
            <label className="form-label" htmlFor="v-montant">
              Montant accordé (€) <span className="req">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              name="montant_accorde"
              id="v-montant"
              className="form-control"
              defaultValue={montantSuggere.toFixed(2)}
              required
            />
            <div className="form-text">0 pour un vote sans attribution.</div>
          </div>
          <div className="grille grille-2 mb-3">
            <div>
              <label className="form-label" htmlFor="v-date">
                Séance du conseil municipal <span className="req">*</span>
              </label>
              <input
                type="date"
                name="deliberation_date"
                id="v-date"
                className="form-control"
                defaultValue={todayParisISO()}
                max={todayParisISO()}
                required
              />
            </div>
            <div>
              <label className="form-label" htmlFor="v-numero">
                Numéro de la délibération
              </label>
              <input
                type="text"
                name="deliberation_numero"
                id="v-numero"
                className="form-control"
                maxLength={40}
              />
              <div className="form-text">
                Peut se compléter plus tard, avec le PDF, sur le dossier voté.
              </div>
            </div>
          </div>
          <div>
            <label className="form-label" htmlFor="v-note">
              Note (conditions, motifs…)
            </label>
            <textarea name="note" id="v-note" className="form-control" rows={3} />
          </div>
        </ModalAction>
      ) : null}
      {transitions.includes("refusee") ? (
        <ModalAction
          id="modal-refusee"
          titre={`Refuser le dossier ${s.numero}`}
          action={`${ici}/statut`}
          csrf={page.csrf}
          bouton="Refuser"
          icone="ban"
          danger
          aide="Le motif est transmis à l'association par courriel."
        >
          <input type="hidden" name="statut" value="refusee" />
          <input type="hidden" name="next" value={ici} />
          <label className="form-label" htmlFor="r-note">
            Motif du refus <span className="req">*</span>
          </label>
          <textarea name="note" id="r-note" className="form-control" rows={4} required />
        </ModalAction>
      ) : null}
      {transitions.includes("versee") ? (
        <ModalAction
          id="modal-versee"
          titre={`Versement de ${montant(s.montantAccorde ?? 0)} · ${s.numero}`}
          action={`${ici}/statut`}
          csrf={page.csrf}
          bouton="Marquer versée"
          icone="banknote"
          aide="Clôt le dossier. Les membres de l'association sont prévenus."
        >
          <input type="hidden" name="statut" value="versee" />
          <input type="hidden" name="next" value={ici} />
          <label className="form-label" htmlFor="ve-date">
            Date du versement
          </label>
          <input
            type="date"
            name="date_versement"
            id="ve-date"
            className="form-control"
            defaultValue={todayParisISO()}
            max={todayParisISO()}
          />
        </ModalAction>
      ) : null}
    </>
  );
}
