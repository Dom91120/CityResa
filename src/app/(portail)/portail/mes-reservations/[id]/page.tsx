import { notFound } from "next/navigation";
import { FormDocument, ListeDocuments } from "@/components/documents";
import { BoutonOuvrir, FilRetour, Lu, Lus, ModalAction, Section } from "@/components/fiche";
import { Icone } from "@/components/icones";
import { Chip, Frise, StatutFacture, StatutResa } from "@/components/macros";
import { usagerDevis } from "@/lib/acompte";
import { fraisPrevus, lireBareme } from "@/lib/annulation";
import { lienApercu } from "@/lib/apercu-pdf";
import { decrireCaution } from "@/lib/caution";
import {
  DOCUMENTS_OFFICIELS,
  FACTURE_TYPES,
  RESERVATION_SOURCES,
  statutSocle,
} from "@/lib/constantes";
import { decrireRecurrence, lireRecurrence } from "@/lib/creneaux";
import {
  dateCourte,
  dateHeure,
  espaceEtSite,
  montant,
  periode,
  plage,
  pluriel,
} from "@/lib/libelles";
import { decrireOption, estOption } from "@/lib/options";
import { hm, parisParts } from "@/lib/paris-time";
import { payableEnLigne } from "@/lib/payfip";
import { resteDe } from "@/modules/paiements/server";
import {
  type Etape,
  historiqueVisible,
  marquerMessagesLus,
  messagesVisibles,
  peutAnnuler,
  prochaineEtape,
  reservationUsager,
} from "@/modules/portail/suivi";
import { BlocSignature, EncartEtape, FilMessages, Montants } from "@/modules/portail/vues";
import { getSettings } from "@/server/config-store";
import { forParent } from "@/server/documents";
import { payfipPourService } from "@/server/features";
import { idDeRoute } from "@/server/guards";
import { contexteUsager } from "@/server/page";
import { versionFaitSigner } from "@/server/parcours-circuit";
import { verrousDePaiement } from "@/server/payfip";
import { deviser } from "@/server/reservations";
import { numcliPayfipDe } from "@/server/services";

export const metadata = { title: "Ma réservation - CityRésa" };

export default async function DossierPage({ params }: { params: Promise<{ id: string }> }) {
  const id = idDeRoute((await params).id);
  const page = await contexteUsager();
  const { user, csrf, features } = page;
  const r = await reservationUsager(user, id);
  if (!r) notFound();
  const cfg = await getSettings();
  await marquerMessagesLus(r.id);
  const creneaux = r.creneaux.filter((c) => c.status === "prevu");
  const [messages, historique, pieces, devis] = await Promise.all([
    messagesVisibles(r.id),
    historiqueVisible(r.id),
    forParent("reservation", r.id),
    deviser(
      r.espaceId,
      usagerDevis(r.organisation),
      creneaux.length ? creneaux : r.creneaux,
      r.options.map((o) => ({ optionId: o.optionId, quantite: o.quantite })),
      r.materiels.map((m) => ({ materielId: m.materielId, quantite: m.quantite })),
      r.gratuit,
    ),
  ]);
  const ici = `/portail/mes-reservations/${r.id}`;
  // Paiement en ligne (PayFiP) : proposé sur chaque facture encore due, pour son reste.
  // … si la régie du service du dossier est raccordée à PayFiP.
  const enLigne = features.paiements && payfipPourService(cfg, await numcliPayfipDe(r.serviceId));
  const aPayerEnLigne = (f: (typeof r.factures)[number]) =>
    enLigne && payableEnLigne(f, resteDe(f));
  const unePayable = r.factures.some(aPayerEnLigne);
  // Un paiement ouvert il y a moins d'un quart d'heure, sans résultat : la facture est verrouillée.
  const verrous = unePayable
    ? await verrousDePaiement(r.factures.filter(aPayerEnLigne).map((f) => f.id))
    : new Map<number, Date>();
  // Un avenant ne se signe que sur un dossier vivant : annulé, refusé ou clos, il n'attend plus rien.
  const avenantASigner =
    features.signature && ["a_regler", "confirmee"].includes(statutSocle(r))
      ? (r.avenants.find((a) => !a.signedAt) ?? null)
      : null;
  const etape: Etape = avenantASigner
    ? {
        texte: "Les créneaux de votre réservation ont changé : il vous reste à signer l'avenant.",
        icone: "pen-line",
        teinte: "rose",
        action: "avenant",
        bouton: "Signer l'avenant",
      }
    : prochaineEtape(r, cfg);
  // Une étape du circuit en cours (visa, relecture) peut dire à l'usager où en est sa demande.
  if (statutSocle(r) === "a_traiter" && features.processus) {
    const { libelleUsagerEnCours } = await import("@/server/circuits");
    const libelle = await libelleUsagerEnCours(r.id);
    if (libelle) etape.texte = `${libelle.replace(/[.\s]+$/, "")}.`;
  }
  // La facture due se règle en ligne : le bandeau y conduit par son nom.
  if (unePayable && etape.action === "factures") etape.bouton = "Payer en ligne";
  const annulable = peutAnnuler(r, cfg);
  const frais = fraisPrevus(r, lireBareme(cfg.ANNULATION_BAREME));
  const aSigner = statutSocle(r) === "acceptee" && features.signature;
  const codeEnCours = Boolean(
    r.signatureCodeHash && r.signatureExpiresAt && r.signatureExpiresAt > new Date(),
  );
  const convention = r.conventionDocumentId
    ? pieces.find((d) => d.id === r.conventionDocumentId)
    : null;
  const documentsUsager = pieces.filter((d) => !DOCUMENTS_OFFICIELS.includes(d.kind));
  const recurrence = lireRecurrence(r.recurrence);
  const vivant = ["a_traiter", "en_traitement", "acceptee", "a_regler", "confirmee"].includes(
    statutSocle(r),
  );

  return (
    <>
      <div className="page-header fiche-entete">
        <div className="d-flex align-items-center" style={{ gap: 12, minWidth: 0 }}>
          <div style={{ minWidth: 0 }}>
            <FilRetour retour="/portail/mes-reservations" />
            <h1 className="page-title">
              {r.title}
              <StatutResa status={r.status} dossier={r} lg usager={features} />
            </h1>
            <p className="page-subtitle">
              N° {r.numero} · {espaceEtSite(r.espace)}
            </p>
          </div>
        </div>
        <div className="page-actions">
          {annulable ? (
            <BoutonOuvrir
              cible="modal-annuler"
              libelle="Annuler ma réservation"
              icone="calendar-x"
              classe="btn-outline-danger"
            />
          ) : null}
          {r.espace.icsToken || user.icsToken ? null : null}
        </div>
      </div>

      <div className="mb-3" style={{ maxWidth: 520 }}>
        <Frise status={r.status} dossier={r} grande />
      </div>

      <EncartEtape etape={etape} lien={etape.action ? `#${etape.action}` : undefined} />

      {aSigner ? (
        <BlocSignature
          id="signature"
          titre="Signer la convention"
          intro="Lisez la convention de mise à disposition, puis signez-la en deux étapes : recevez un code, saisissez-le avec votre nom. La signature vaut engagement."
          documentId={convention?.id ?? null}
          documentLibelle="Lire la convention (PDF)"
          enPreparation="La convention est en cours de préparation."
          codeEnCours={codeEnCours}
          canal={r.signatureChannel}
          sentAt={r.signatureSentAt}
          expiresAt={r.signatureExpiresAt}
          actionCode={`${ici}/signature/code`}
          actionSigner={`${ici}/signature/signer`}
          csrf={csrf}
          telephone={user.phone ?? r.organisation?.phone ?? ""}
          email={user.email}
          nom={user.name}
          libelleLu="J'ai lu la convention et j'en accepte les termes"
          libelleSigner="Signer la convention"
        />
      ) : null}

      {avenantASigner ? (
        <BlocSignature
          id="avenant"
          titre={`Signer l'avenant n°${avenantASigner.numero}`}
          intro="Les créneaux de votre réservation ont changé après la signature de la convention. Lisez l'avenant, puis signez-le en deux étapes : recevez un code, saisissez-le avec votre nom."
          documentId={avenantASigner.documentId}
          documentLibelle="Lire l'avenant (PDF)"
          enPreparation="L'avenant est en cours de préparation."
          codeEnCours={Boolean(
            avenantASigner.signatureCodeHash &&
              avenantASigner.signatureExpiresAt &&
              avenantASigner.signatureExpiresAt > new Date(),
          )}
          canal={avenantASigner.signatureChannel}
          sentAt={avenantASigner.signatureSentAt}
          expiresAt={avenantASigner.signatureExpiresAt}
          actionCode={`${ici}/avenant/${avenantASigner.id}/code`}
          actionSigner={`${ici}/avenant/${avenantASigner.id}/signer`}
          csrf={csrf}
          telephone={user.phone ?? r.organisation?.phone ?? ""}
          email={user.email}
          nom={user.name}
          libelleLu="J'ai lu l'avenant et j'en accepte les termes"
          libelleSigner="Signer l'avenant"
        />
      ) : null}

      <div className="data-card">
        <Section titre="Événement" icone="calendar-days">
          <Lus intitule="87px">
            <Lu label="Objet" valeur={r.title} />
            <Lu label="Type" valeur={r.nature?.label} />
            <Lu label="Espace" valeur={espaceEtSite(r.espace)} />
            <Lu
              label="Participants"
              valeur={r.participants ? `${r.participants} personnes` : null}
            />
            <Lu label="Public" valeur={r.isPublicEvent ? "Événement ouvert au public" : null} />
            <Lu label="Demandeur" valeur={r.organisation?.name ?? user.name} />
            <Lu
              label="Déposée le"
              valeur={`${dateHeure(r.createdAt)} (${RESERVATION_SOURCES[r.source] ?? r.source})`}
            />
            <Lu label="Précisions" valeur={r.description} pleine pre />
            {recurrence ? (
              <Lu label="Récurrence" valeur={decrireRecurrence(recurrence)} pleine />
            ) : null}
            {r.continu ? (
              <Lu
                label="Occupation"
                valeur={`Continue : l'espace vous reste réservé ${periode(r.startAt, r.endAt)}, entre les créneaux aussi.`}
                pleine
              />
            ) : null}
            {estOption(r) ? (
              <Lu
                label="Option"
                pleine
                valeur={
                  <>
                    <Chip teinte="amber">{decrireOption(r)}</Chip>{" "}
                    <span className="text-muted small">
                      {statutSocle(r) === "acceptee"
                        ? "Signez la convention avant cette date, sinon le créneau est libéré."
                        : "Sans confirmation à cette date, le créneau est libéré pour d'autres demandeurs."}
                    </span>
                  </>
                }
              />
            ) : null}
            <Lu
              label="Créneaux"
              pleine
              valeur={
                <ul className="list-unstyled mb-0">
                  {(creneaux.length ? creneaux : r.creneaux).map((c) => (
                    <li
                      key={c.id}
                      className={
                        c.status === "annule" ? "text-muted text-decoration-line-through" : ""
                      }
                    >
                      <Icone nom="calendar-days" taille={13} /> {plage(c.startAt, c.endAt)}
                    </li>
                  ))}
                </ul>
              }
            />
            {creneaux.length > 1 ? (
              <Lu label="Total" valeur={pluriel(creneaux.length, "créneau", "créneaux")} />
            ) : null}
            {r.refusalReason ? (
              <Lu label="Motif du refus" valeur={r.refusalReason} pleine pre />
            ) : null}
            {r.cancelReason ? (
              <Lu label="Motif d'annulation" valeur={r.cancelReason} pleine pre />
            ) : null}
            {r.signedAt ? (
              <Lu
                label="Signature"
                valeur={`Convention signée le ${dateHeure(r.signedAt)} par ${r.signerName ?? ""}`}
                pleine
              />
            ) : null}
            {r.service && features.processus ? (
              <Lu
                label="Votre interlocuteur"
                valeur={`${r.service.name}${
                  r.service.email || r.service.phone
                    ? ` · ${[r.service.email, r.service.phone].filter(Boolean).join(" · ")}`
                    : ""
                }`}
                pleine
              />
            ) : null}
          </Lus>
        </Section>

        <Section titre="Montants" icone="euro" ouverte={!aSigner}>
          <Montants
            devis={devis}
            gratuit={r.gratuit}
            signe={await versionFaitSigner(r.circuitVersionId)}
          />
          {r.espace.instructions && vivant ? (
            <div className="astuce mt-3">
              <Icone nom="info" taille={16} />
              <div>
                <strong>Consignes pour l'espace.</strong>
                <div style={{ whiteSpace: "pre-wrap" }}>{r.espace.instructions}</div>
              </div>
            </div>
          ) : null}
        </Section>

        {r.caution > 0 && r.cautionStatus !== "aucune" ? (
          <Section titre="Caution & états des lieux" icone="shield-euro" ouverte={false}>
            <Lus intitule="84px">
              <Lu label="Caution" valeur={decrireCaution(r)} pleine />
              {r.cautionMotif && ["retenue", "retenue_a_valider"].includes(r.cautionStatus) ? (
                <Lu label="Motif de la retenue" valeur={r.cautionMotif} pleine pre />
              ) : null}
              {r.etatsDesLieux.map((e) => (
                <Lu
                  key={e.id}
                  label={
                    e.kind === "entree" ? "État des lieux d'entrée" : "État des lieux de sortie"
                  }
                  pleine
                  valeur={
                    <>
                      {dateHeure(e.doneAt)} · {e.degats ? "dégâts constatés" : "sans dégât"}
                      {e.observations ? (
                        <div className="text-muted" style={{ whiteSpace: "pre-wrap" }}>
                          {e.observations}
                        </div>
                      ) : null}
                      {e.documents.length ? (
                        <div className="d-flex flex-wrap gap-2 mt-1">
                          {e.documents.map((d) => (
                            <a
                              key={d.id}
                              href={`/documents/${d.id}/view`}
                              target="_blank"
                              rel="noopener"
                            >
                              <img
                                src={`/documents/${d.id}/thumb`}
                                alt={d.filename}
                                style={{
                                  width: 96,
                                  height: 72,
                                  objectFit: "cover",
                                  borderRadius: 6,
                                }}
                                loading="lazy"
                              />
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </>
                  }
                />
              ))}
            </Lus>
          </Section>
        ) : null}

        <Section titre="Messages" icone="message-circle" id="messages" nb={messages.length || null}>
          <FilMessages
            messages={messages}
            action={`${ici}/message`}
            csrf={csrf}
            collectivite={cfg.COLLECTIVITE_NOM}
          />
        </Section>

        <Section titre="Documents" icone="paperclip" id="documents" nb={pieces.length || null}>
          {pieces.some((d) => DOCUMENTS_OFFICIELS.includes(d.kind)) ? (
            <>
              <div className="form-label">Convention, avenants et factures</div>
              <ListeDocuments
                documents={pieces.filter((d) => DOCUMENTS_OFFICIELS.includes(d.kind))}
                csrf={csrf}
                next={`${ici}#documents`}
                lecteur={user.id}
              />
              <hr />
            </>
          ) : null}
          <div className="form-label">Vos pièces (assurance, programme, justificatifs…)</div>
          <ListeDocuments
            documents={documentsUsager}
            csrf={csrf}
            next={`${ici}#documents`}
            peutSupprimer={(d) => d.uploadedById === user.id}
            lecteur={user.id}
            vide="Aucune pièce déposée. Une attestation d'assurance est généralement demandée avant l'événement."
          />
          {features.documents && vivant ? (
            <div className="mt-3">
              <FormDocument
                parentKind="reservation"
                parentId={r.id}
                csrf={csrf}
                next={`${ici}#documents`}
                kinds={[
                  ["assurance", "Attestation d'assurance"],
                  ["piece", "Pièce justificative"],
                  ["autre", "Autre"],
                ]}
              />
            </div>
          ) : null}
        </Section>

        {features.paiements ? (
          <Section
            titre="Factures & caution"
            icone="receipt"
            id="factures"
            nb={r.factures.length || null}
          >
            {r.factures.length ? (
              <div className="table-responsive">
                <table className="table mb-0">
                  <thead>
                    <tr>
                      <th>Numéro</th>
                      <th>Type</th>
                      <th className="text-end">Montant</th>
                      <th>Statut</th>
                      <th>Échéance</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {r.factures.map((f) => (
                      <tr key={f.id}>
                        <td className="fw-semibold">{f.numero}</td>
                        <td>
                          {FACTURE_TYPES[f.type] ?? f.type}
                          {f.origineId ? (
                            <small className="d-block text-muted">
                              annule {r.factures.find((x) => x.id === f.origineId)?.numero}
                            </small>
                          ) : null}
                        </td>
                        <td className="text-end">{montant(f.montantTtc)}</td>
                        <td>
                          <StatutFacture status={f.status} />
                          {verrous.has(f.id) ? (
                            <small className="d-block text-muted">
                              Paiement en ligne en cours de validation : nouveau paiement possible à{" "}
                              {hm(parisParts(verrous.get(f.id) ?? new Date()).min)} s'il n'aboutit
                              pas
                            </small>
                          ) : null}
                        </td>
                        <td>{f.dueAt ? dateCourte(f.dueAt) : "—"}</td>
                        <td className="text-end text-nowrap">
                          {verrous.has(f.id) ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-primary me-1"
                              disabled
                              title={`Un paiement en ligne est en cours pour cette facture. S'il n'aboutit pas, vous pourrez en ouvrir un autre à partir de ${hm(parisParts(verrous.get(f.id) ?? new Date()).min)}`}
                            >
                              <Icone nom="credit-card" taille={13} /> Payer en ligne
                            </button>
                          ) : aPayerEnLigne(f) ? (
                            <form
                              method="POST"
                              action={`${ici}/factures/${f.id}/payer`}
                              className="d-inline-block me-1"
                              data-double-envoi
                            >
                              <input type="hidden" name="csrf_token" value={csrf} />
                              <button
                                type="submit"
                                className="btn btn-sm btn-primary"
                                title={`Régler ${montant(resteDe(f))} par carte sur PayFiP, le site de paiement de la DGFiP`}
                              >
                                <Icone nom="credit-card" taille={13} /> Payer en ligne
                              </button>
                            </form>
                          ) : null}
                          <a
                            href={lienApercu(
                              `${ici}/factures/${f.id}/pdf`,
                              `${f.type === "caution" ? "Caution" : f.type === "avoir" ? "Avoir" : "Facture"} ${f.numero}`,
                              ici,
                            )}
                            className="btn btn-sm btn-outline-secondary"
                          >
                            <Icone nom="file-down" taille={13} /> PDF
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-muted small mt-2 mb-0">
                  {unePayable
                    ? "Payez en ligne par carte bancaire : vous êtes conduit sur PayFiP, le site de paiement sécurisé de la Direction générale des Finances publiques, et le règlement s'enregistre aussitôt sur votre dossier. Vous pouvez aussi régler"
                    : "Règlement"}{" "}
                  en régie auprès de la collectivité, par chèque à l'ordre du Trésor public ou par
                  virement (coordonnées sur le document).
                </p>
              </div>
            ) : (
              <p className="text-muted small mb-0">Aucune facture pour l'instant.</p>
            )}
          </Section>
        ) : null}

        <Section titre="Historique" icone="history" ouverte={false} nb={historique.length || null}>
          <ul className="historique list-unstyled mb-0">
            {historique.map((h) => (
              <li key={h.id}>
                <span className="text-muted">{dateHeure(h.performedAt)}</span>
                <span>
                  <strong>{h.action}</strong>
                  {h.comment ? <span className="text-muted"> · {h.comment}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {vivant && !annulable ? (
        <p className="text-muted small mt-3">
          <Icone nom="info" taille={13} /> L'annulation en ligne n'est plus possible : elle doit se
          faire au moins {cfg.DELAI_ANNULATION_JOURS} jour
          {cfg.DELAI_ANNULATION_JOURS > 1 ? "s" : ""} avant l'événement. Pour une annulation
          tardive, écrivez à la collectivité dans le <a href="#messages">fil de discussion</a>.
        </p>
      ) : null}

      {annulable ? (
        <ModalAction
          id="modal-annuler"
          titre="Annuler ma réservation"
          action={`${ici}/annuler`}
          csrf={csrf}
          bouton="Confirmer l'annulation"
          icone="calendar-x"
          danger
          aide={
            frais
              ? `L'annulation est définitive. À ${frais.jours} jour${frais.jours > 1 ? "s" : ""} du début, le barème de la collectivité prévoit des frais de ${montant(frais.montant)} (${frais.taux} % du montant), qui vous seront facturés.`
              : "L'annulation est définitive. La collectivité en sera informée."
          }
        >
          <label className="form-label" htmlFor="f-motif">
            Motif (facultatif)
          </label>
          <textarea name="motif" id="f-motif" className="form-control" rows={3} maxLength={1000} />
          <p className="text-muted small mt-2 mb-0">
            <Chip teinte="slate">N° {r.numero}</Chip> {plage(r.startAt, r.endAt)}
          </p>
        </ModalAction>
      ) : null}
    </>
  );
}
