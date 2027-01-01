import { notFound } from "next/navigation";
import {
  BoutonOuvrir,
  Entete,
  Lu,
  Lus,
  MenuLien,
  MenuOuvrir,
  MenuPost,
  MenuSep,
  ModalAction,
  Section,
} from "@/components/fiche";
import { Icone } from "@/components/icones";
import { Avatar, Chip, StatutFacture, StatutResa } from "@/components/macros";
import { lienApercu } from "@/lib/apercu-pdf";
import { FACTURE_TYPES, PAIEMENT_MODES, PAIEMENT_MODES_SAISIE } from "@/lib/constantes";
import {
  annulableParAvoir,
  annulableSimplement,
  aRembourser,
  montantRemboursement,
  recuDe,
} from "@/lib/factures";
import {
  dateCourte,
  dateHeure,
  espaceEtSite,
  heure,
  montant,
  plage,
  pluriel,
} from "@/lib/libelles";
import { todayParisISO } from "@/lib/paris-time";
import { PAIEMENT_EN_LIGNE_STATUS, relisible } from "@/lib/payfip";
import { aujourdhuiUtc, enRetard, payeDe, resteDe } from "@/modules/paiements/server";
import { Echeance, TypeFacture } from "@/modules/paiements/vues";
import { prisma } from "@/server/db";
import { chargerFacture } from "@/server/factures";
import { idDeRoute } from "@/server/guards";
import { contexteModule } from "@/server/module";

/** L'onglet nomme la pièce : « Caution », « Avoir » ou « Facture ». */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const f = Number.isInteger(id)
    ? await prisma.facture.findUnique({ where: { id }, select: { type: true } })
    : null;
  const nom = f?.type === "caution" ? "Caution" : f?.type === "avoir" ? "Avoir" : "Facture";
  return { title: `${nom} - CityRésa` };
}

export default async function FacturePage({ params }: { params: Promise<{ id: string }> }) {
  const page = await contexteModule("paiements", "paiements");
  const id = idDeRoute((await params).id);
  const f = await chargerFacture(id);
  if (!f) notFound();
  const auj = aujourdhuiUtc();
  const paye = payeDe(f);
  const recu = recuDe(f);
  const reste = resteDe(f);
  const retard = enRetard(f, auj);
  const peutEditer = page.user.canEdit("paiements");
  const r = f.reservation;
  const client = f.organisation ?? r?.organisation ?? null;
  const contact = r?.user ?? null;
  const autresFactures = r
    ? await prisma.facture.findMany({
        where: { reservationId: r.id, id: { not: f.id } },
        orderBy: { createdAt: "asc" },
        select: { id: true, numero: true, type: true, status: true, montantTtc: true },
      })
    : [];
  const enLigne = await prisma.paiementEnLigne.findMany({
    where: { factureId: f.id },
    orderBy: { createdAt: "desc" },
  });
  const courrielConnu = Boolean(contact?.email ?? client?.email);
  const ici = `/paiements/${f.id}`;
  // Une caution n'est pas une facture : la fiche la nomme par son nom.
  const depot = f.type === "caution";
  const nom = f.type === "avoir" ? "Avoir" : depot ? "Caution" : "Facture";
  const laPiece = depot ? "la caution" : f.type === "avoir" ? "l'avoir" : "la facture";
  // Une facture s'annule par un avoir (motif demandé) ; une caution ou un avoir, sans.
  const parAvoir = peutEditer && annulableParAvoir(f);
  const sansAvoir = peutEditer && annulableSimplement(f);
  const retour = montantRemboursement(f);
  return (
    <>
      <Entete
        titre={`${nom} ${f.numero}`}
        sousTitre={f.libelle}
        retour="/paiements"
        badges={
          <>
            {depot ? null : <TypeFacture type={f.type} />}
            <StatutFacture status={f.status} />
            {retard ? (
              <Chip teinte="red" dot>
                Échéance dépassée
              </Chip>
            ) : null}
          </>
        }
        actions={
          <>
            {peutEditer && f.status === "a_payer" && client?.paiementHorsAppli && reste > 0 ? (
              <form method="POST" action={`${ici}/paiement`}>
                <input type="hidden" name="csrf_token" value={page.csrf} />
                <input type="hidden" name="next" value={ici} />
                <input type="hidden" name="montant" value={reste.toFixed(2)} />
                <input type="hidden" name="mode" value="virement" />
                <input type="hidden" name="date" value={todayParisISO()} />
                <button
                  type="submit"
                  className="btn btn-primary"
                  title={`Règlement par virement reçu hors application : ${montant(reste)} à la date du jour`}
                >
                  <Icone nom="check" taille={15} /> Marquer payée
                </button>
              </form>
            ) : null}
            {peutEditer && f.status === "a_payer" ? (
              <BoutonOuvrir
                cible="modal-paiement"
                libelle="Enregistrer un paiement"
                icone="banknote"
              />
            ) : null}
            {peutEditer && aRembourser(f) ? (
              <form method="POST" action={`${ici}/rembourser`}>
                <input type="hidden" name="csrf_token" value={page.csrf} />
                <button
                  type="submit"
                  className="btn btn-primary"
                  data-confirm={`Marquer l'avoir ${f.numero} (${montant(retour)}) comme remboursé à l'usager ?`}
                >
                  <Icone nom="banknote" taille={14} /> Marquer remboursé
                </button>
              </form>
            ) : null}
            <a
              href={lienApercu(`${ici}/pdf`, `${nom} ${f.numero}`, ici)}
              className="btn btn-outline-secondary"
            >
              <Icone nom="file-text" taille={14} /> PDF
            </a>
          </>
        }
        menu={[
          peutEditer && f.status !== "annulee" ? (
            <MenuPost
              key="renvoyer"
              url={`${ici}/renvoyer`}
              libelle={courrielConnu ? "Renvoyer à l'usager" : "Renvoyer (aucun courriel connu)"}
              icone="send"
              csrf={page.csrf}
              confirm={`Renvoyer ${laPiece} ${f.numero} par courriel, avec le PDF en pièce jointe ?`}
            />
          ) : null,
          r ? (
            <MenuLien
              key="dossier"
              url={`/reservations/${r.id}`}
              libelle={`Ouvrir le dossier ${r.numero}`}
              icone="clipboard-list"
            />
          ) : null,
          client ? (
            <MenuLien
              key="usager"
              url={`/usagers/${client.id}`}
              libelle="Fiche de l'organisation"
              icone="building-2"
            />
          ) : null,
          parAvoir || sansAvoir ? <MenuSep key="sep" /> : null,
          parAvoir ? (
            <MenuOuvrir
              key="annuler-avoir"
              cible="modal-annuler"
              libelle="Annuler par un avoir"
              icone="ban"
              danger
            />
          ) : null,
          sansAvoir ? (
            <MenuPost
              key="annuler"
              url={`${ici}/annuler`}
              libelle={`Annuler ${laPiece}`}
              icone="ban"
              csrf={page.csrf}
              danger
              confirm={
                f.paiements.length
                  ? "Cette caution porte déjà un règlement : l'annulation sera refusée. Continuer ?"
                  : `Annuler ${laPiece} ${f.numero} ? ${depot ? "Elle restera visible, marquée « Annulée »" : "Il restera visible, marqué « Annulée »"}.`
              }
            />
          ) : null,
        ]}
      />

      <div className="fiche-colonnes fiche-colonnes--50-50">
        <div className="data-card">
          <Section titre={nom} icone={depot ? "shield-euro" : "receipt"}>
            <Lus intitule="65px">
              <Lu label="Numéro" valeur={f.numero} />
              <Lu label="Type" valeur={FACTURE_TYPES[f.type] ?? f.type} />
              <Lu label="Émise le" valeur={dateCourte(f.createdAt)} />
              <Lu label="Échéance" valeur={<Echeance f={f} aujourdhui={auj} enLigne />} tiret />
              <Lu
                label={f.type === "avoir" ? "Bénéficiaire" : "Débiteur"}
                valeur={
                  client ? (
                    <a href={`/usagers/${client.id}`}>{client.name}</a>
                  ) : contact ? (
                    `${contact.firstName} ${contact.lastName}`.trim()
                  ) : null
                }
                tiret
              />
              <Lu label="Créée par" valeur={f.createdBy} />
              <Lu
                label={f.type === "avoir" ? "Remboursé le" : "Payée le"}
                valeur={f.paidAt ? dateHeure(f.paidAt) : null}
                pleine
              />
              <Lu
                label="Contact"
                valeur={
                  contact ? (
                    <>
                      {`${contact.firstName} ${contact.lastName}`.trim()}
                      {contact.email ? (
                        <>
                          {" · "}
                          <a href={`mailto:${contact.email}`}>{contact.email}</a>
                        </>
                      ) : null}
                    </>
                  ) : client?.email ? (
                    <a href={`mailto:${client.email}`}>{client.email}</a>
                  ) : null
                }
                pleine
              />
              <Lu label="Libellé" valeur={f.libelle} pleine />
              {f.origine ? (
                <Lu
                  label="Annule"
                  valeur={
                    <>
                      la facture <a href={`/paiements/${f.origine.id}`}>{f.origine.numero}</a> du{" "}
                      {dateCourte(f.origine.createdAt)}
                    </>
                  }
                  pleine
                />
              ) : null}
              {f.origine ? <Lu label="Motif" valeur={f.motif} pleine /> : null}
              {f.avoir ? (
                <Lu
                  label="Annulée"
                  valeur={
                    <>
                      par l'avoir <a href={`/paiements/${f.avoir.id}`}>{f.avoir.numero}</a> du{" "}
                      {dateCourte(f.avoir.createdAt)}
                      {f.avoir.motif ? ` : ${f.avoir.motif}` : ""}
                    </>
                  }
                  pleine
                />
              ) : null}
            </Lus>
            <table className="montants w-100 mt-3">
              <tbody>
                <tr>
                  <td>{f.libelle}</td>
                  <td className="text-end tabular">{montant(f.montantHt)}</td>
                </tr>
                {f.tva ? (
                  <tr>
                    <td className="text-muted">TVA</td>
                    <td className="text-end tabular text-muted">{montant(f.tva)}</td>
                  </tr>
                ) : null}
                <tr className="total">
                  <td>Montant TTC</td>
                  <td className="text-end tabular">{montant(f.montantTtc)}</td>
                </tr>
                {recu ? (
                  <tr>
                    <td className="text-muted">
                      {paye ? "Déjà réglé" : "Reçu (constaté par l'agent)"}
                    </td>
                    <td className="text-end tabular text-muted">{montant(recu)}</td>
                  </tr>
                ) : null}
                {f.origine && retour > 0 ? (
                  <tr className="total">
                    <td>{f.status === "remboursee" ? "Remboursé à l'usager" : "À rembourser"}</td>
                    <td className="text-end tabular">{montant(retour)}</td>
                  </tr>
                ) : null}
                {f.status === "a_payer" ? (
                  <tr className="total">
                    <td>Reste dû</td>
                    <td className={`text-end tabular${reste ? " text-danger" : ""}`}>
                      {montant(reste)}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </Section>

          <Section titre="Dossier lié" icone="clipboard-list" ouverte={Boolean(r)}>
            {r ? (
              <>
                <Lus intitule="60px">
                  <Lu
                    label="Dossier"
                    valeur={
                      <a href={`/reservations/${r.id}`}>
                        {r.numero} · {r.title}
                      </a>
                    }
                    pleine
                  />
                  <Lu label="Espace" valeur={espaceEtSite(r.espace)} pleine />
                  <Lu label="Dates" valeur={plage(r.startAt, r.endAt)} pleine />
                  <Lu
                    label="Statut"
                    valeur={<StatutResa status={r.status} dossier={r} dossierId={r.id} />}
                  />
                  <Lu label="Montant" valeur={montant(r.montantTtc)} />
                  <Lu label="Acompte" valeur={r.acompte ? montant(r.acompte) : null} />
                  <Lu label="Caution" valeur={r.caution ? montant(r.caution) : null} />
                </Lus>
                {autresFactures.length ? (
                  <div className="mt-3">
                    <div className="form-label">Autres factures du dossier</div>
                    <ul className="liste-simple" style={{ fontSize: ".82rem" }}>
                      {autresFactures.map((x) => (
                        <li key={x.id} style={{ padding: "6px 0" }}>
                          <a href={`/paiements/${x.id}`}>{x.numero}</a>
                          <TypeFacture type={x.type} />
                          <StatutFacture status={x.status} />
                          <strong className="ms-auto tabular">{montant(x.montantTtc)}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="text-muted small mb-0">
                Facture libre, émise hors dossier de réservation
                {client ? (
                  <>
                    {" "}
                    pour <a href={`/usagers/${client.id}`}>{client.name}</a>
                  </>
                ) : null}
                .
              </p>
            )}
          </Section>
        </div>

        <div className="data-card" id="encaisser">
          <Section
            titre="Paiements"
            icone="banknote"
            nb={f.paiements.length}
            droite={
              peutEditer && f.status === "a_payer" ? (
                <BoutonOuvrir
                  cible="modal-paiement"
                  libelle="Enregistrer un paiement"
                  icone="plus"
                  classe="btn-outline-primary btn-sm"
                />
              ) : undefined
            }
          >
            {f.paiements.length ? (
              <div className="table-responsive">
                <table className="table table-serree table-courte">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th className="text-end">Montant</th>
                      <th>Mode</th>
                      <th>Saisi par</th>
                    </tr>
                  </thead>
                  <tbody>
                    {f.paiements.map((p) => (
                      <tr key={p.id}>
                        <td className="text-nowrap">
                          <span className="cell2">
                            <span>{dateCourte(p.paidAt)}</span>
                            <small>{heure(p.paidAt)}</small>
                          </span>
                        </td>
                        <td className="text-end tabular fw-medium">{montant(p.montant)}</td>
                        <td>
                          {/* La référence (chèque, virement…) sous le mode : une colonne de moins. */}
                          <span className="cell2">
                            <span>{PAIEMENT_MODES[p.mode] ?? p.mode}</span>
                            {p.reference ? <small>Réf. {p.reference}</small> : null}
                          </span>
                        </td>
                        <td>
                          {p.recordedBy ? (
                            <span
                              className="d-inline-flex"
                              title={`${p.recordedBy.firstName} ${p.recordedBy.lastName}`.trim()}
                            >
                              <Avatar
                                nom={`${p.recordedBy.firstName} ${p.recordedBy.lastName}`}
                                taille="sm"
                                agent
                              />
                            </span>
                          ) : (
                            <span className="text-faint">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td className="fw-medium text-nowrap">Total réglé</td>
                      <td className="text-end tabular fw-medium">{montant(paye)}</td>
                      <td colSpan={2} className="text-muted">
                        {pluriel(f.paiements.length, "règlement")}
                      </td>
                    </tr>
                    {f.status === "a_payer" ? (
                      <tr>
                        <td className="fw-medium text-nowrap">Reste dû</td>
                        <td className="text-end tabular fw-medium text-danger">{montant(reste)}</td>
                        <td colSpan={2} />
                      </tr>
                    ) : null}
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="vide-bloc py-4">
                <span className="ico">
                  <Icone nom="wallet" taille={24} />
                </span>
                <h5>Aucun règlement enregistré</h5>
                <p className="mb-0">
                  {f.status === "a_payer"
                    ? `Reste à encaisser : ${montant(reste)}.`
                    : aRembourser(f)
                      ? `Un avoir ne s'encaisse pas : ${montant(retour)} à rembourser à l'usager.`
                      : f.status === "imputee"
                        ? `Cet avoir solde la facture ${f.origine?.numero ?? ""}, restée impayée : aucun remboursement.`
                        : f.status === "annulee"
                          ? `${depot ? "Cette caution" : f.type === "avoir" ? "Cet avoir" : "Cette facture"} est ${f.type === "avoir" ? "annulé" : "annulée"}${f.avoir ? ` par l'avoir ${f.avoir.numero}` : ""}.`
                          : "Rien à encaisser."}
                </p>
              </div>
            )}
          </Section>

          {enLigne.length ? (
            <Section
              titre="Paiements en ligne"
              icone="credit-card"
              nb={enLigne.length}
              droite={
                <a href="/paiements/en-ligne" className="btn btn-outline-secondary btn-sm">
                  Journal
                </a>
              }
            >
              <div className="table-responsive">
                <table className="table table-serree table-courte">
                  <thead>
                    <tr>
                      <th>Ouvert le</th>
                      <th className="text-end">Montant</th>
                      <th>Référence</th>
                      <th>Statut</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {enLigne.map((t) => {
                      const s = PAIEMENT_EN_LIGNE_STATUS[t.status];
                      return (
                        <tr key={t.id}>
                          <td className="text-nowrap">
                            <span className="cell2">
                              <span>{dateCourte(t.createdAt)}</span>
                              <small>{heure(t.createdAt)}</small>
                            </span>
                          </td>
                          <td className="text-end tabular">{montant(t.montant)}</td>
                          <td>
                            <span className="cell2">
                              <span className="tabular">{t.refdet}</span>
                              <small>
                                {t.simulateur
                                  ? "simulateur"
                                  : `saisie ${t.saisie}${t.numauto ? ` · autorisation ${t.numauto}` : ""}`}
                              </small>
                            </span>
                          </td>
                          <td>
                            <span className="cell2">
                              <span>
                                <Chip teinte={s?.teinte ?? "slate"}>{s?.label ?? t.status}</Chip>
                              </span>
                              {t.erreur ? <small>{t.erreur}</small> : null}
                            </span>
                          </td>
                          <td className="text-end">
                            {peutEditer && relisible(t.status, t.createdAt) ? (
                              <form method="POST" action={`/paiements/en-ligne/${t.id}/verifier`}>
                                <input type="hidden" name="csrf_token" value={page.csrf} />
                                <input type="hidden" name="next" value={ici} />
                                <button
                                  type="submit"
                                  className="btn btn-sm btn-outline-secondary"
                                  title="Relire le résultat auprès de PayFiP"
                                >
                                  <Icone nom="refresh-cw" taille={13} /> Vérifier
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
            </Section>
          ) : null}
        </div>
      </div>

      {peutEditer && f.status === "a_payer" ? (
        <ModalAction
          id="modal-paiement"
          titre={`Enregistrer un paiement · ${f.numero}`}
          action={`${ici}/paiement`}
          csrf={page.csrf}
          bouton="Enregistrer"
          icone="banknote"
          aide={`Reste dû : ${montant(reste)}. Un règlement qui atteint le total solde ${laPiece} et prévient l'usager.`}
        >
          <input type="hidden" name="next" value={ici} />
          <div className="grille grille-2">
            <div>
              <label className="form-label" htmlFor="p-montant">
                Montant (€) <span className="req">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                name="montant"
                id="p-montant"
                className="form-control"
                defaultValue={reste.toFixed(2)}
                required
              />
            </div>
            <div>
              <label className="form-label" htmlFor="p-date">
                Date du règlement
              </label>
              <input
                type="date"
                name="date"
                id="p-date"
                className="form-control"
                defaultValue={todayParisISO()}
                max={todayParisISO()}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="p-mode">
                Mode <span className="req">*</span>
              </label>
              <select name="mode" id="p-mode" className="form-select" defaultValue="" required>
                <option value="" disabled>
                  Choisir…
                </option>
                {PAIEMENT_MODES_SAISIE.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="p-reference">
                Référence
              </label>
              <input
                type="text"
                name="reference"
                id="p-reference"
                className="form-control"
                placeholder="n° de chèque, de virement, de quittance…"
                maxLength={80}
              />
            </div>
          </div>
        </ModalAction>
      ) : null}

      {parAvoir ? (
        <ModalAction
          id="modal-annuler"
          titre={`Annuler la facture ${f.numero} par un avoir`}
          action={`${ici}/annuler`}
          csrf={page.csrf}
          bouton="Émettre l'avoir"
          icone="ban"
          danger
          aide={`Une facture émise ne s'efface pas : un avoir de ${montant(f.montantTtc)} l'annule, la cite et part à l'usager avec son PDF. ${
            paye
              ? `${montant(paye)} déjà réglés : l'avoir restera « À rembourser » jusqu'au remboursement.`
              : "Rien n'a été réglé : l'avoir solde la facture, sans remboursement."
          }`}
        >
          <label className="form-label" htmlFor="a-motif">
            Motif de l'annulation <span className="req">*</span>
          </label>
          <textarea
            name="motif"
            id="a-motif"
            className="form-control"
            rows={3}
            maxLength={300}
            placeholder="Erreur de montant, facture émise en double, réservation annulée…"
            required
          />
          <div className="form-text">Repris sur l'avoir et dans le courriel à l'usager.</div>
        </ModalAction>
      ) : null}
    </>
  );
}
