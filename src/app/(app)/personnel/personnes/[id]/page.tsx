import { notFound } from "next/navigation";
import {
  BoutonOuvrir,
  Entete,
  Lu,
  Lus,
  MenuPost,
  MenuSep,
  ModalAction,
  Section,
} from "@/components/fiche";
import { Icone } from "@/components/icones";
import { Chip } from "@/components/macros";
import { ScriptDiffere } from "@/components/scripts";
import { heuresAttendues, heuresDuCycle, lireModeHoraires } from "@/lib/affectation";
import { dateCourte, dateHeure, plage } from "@/lib/libelles";
import { todayParisISO } from "@/lib/paris-time";
import { libelleAbsence, nomPersonne } from "@/lib/personnel";
import { avecRetour } from "@/lib/url";
import { ChampsAbsence, ChampsContrat, SemaineHoraires } from "@/modules/personnel/vues";
import { prisma } from "@/server/db";
import { idDeRoute } from "@/server/guards";
import { contexteModule } from "@/server/module";
import {
  absencesDe,
  chargerPersonneComplete,
  couleurLibre,
  horairesDe,
  referentiel,
  sitesDuPerimetre,
} from "@/server/personnel";
import { retourFiche } from "@/server/retour";
import { ChampsPersonne } from "../page";

export const metadata = { title: "Personne de service - CityRésa" };

/**
 * « Mer. 30/12/2026 · 8h00 - 12h30 » sur deux lignes : la date, puis ce qui suit le point médian.
 * Une période « du … au … » se coupe elle aussi en deux, devant « au ».
 */
function DatePuisHeures({ libelle }: { libelle: string }) {
  const i = libelle.indexOf(" · ");
  const date = i < 0 ? libelle : libelle.slice(0, i);
  const au = date.startsWith("du ") ? date.indexOf(" au ") : -1;
  return (
    <>
      {au < 0 ? (
        date
      ) : (
        <>
          {date.slice(0, au)}
          <br />
          {date.slice(au + 1)}
        </>
      )}
      {i < 0 ? null : (
        <>
          <br />
          <span className="small">{libelle.slice(i + 3)}</span>
        </>
      )}
    </>
  );
}

export default async function PersonnePage({ params }: { params: Promise<{ id: string }> }) {
  const page = await contexteModule("personnel", "personnel");
  const id = idDeRoute((await params).id);
  const p = await chargerPersonneComplete(id);
  if (!p) notFound();
  const now = new Date();
  const [aVenir, passees, epingles, proposes, absences, couleur, types, motifs, sites] =
    await Promise.all([
      prisma.vacation.findMany({
        where: { personnelId: id, endAt: { gte: now } },
        include: { site: { select: { name: true } } },
        orderBy: { startAt: "asc" },
        take: 30,
      }),
      prisma.vacation.count({ where: { personnelId: id, endAt: { lt: now } } }),
      prisma.creneau.findMany({
        where: { personnelId: id, status: "prevu", endAt: { gte: now } },
        include: {
          reservation: { select: { id: true, numero: true, title: true } },
          espace: { select: { name: true, site: { select: { name: true } } } },
        },
        orderBy: { startAt: "asc" },
        take: 30,
      }),
      prisma.creneau.count({
        where: {
          personnelProposeId: id,
          proposeAt: { not: null },
          status: "prevu",
          endAt: { gte: now },
        },
      }),
      absencesDe(id, new Date(now.getTime() - 30 * 86_400_000)),
      couleurLibre(),
      referentiel("contrat_type"),
      referentiel("absence_motif"),
      sitesDuPerimetre(page.user),
    ]);
  const { csrf, user } = page;
  const peutEditer = user.canEdit("personnel");
  const peutSupprimer = user.canDelete("personnel");
  const fiche = `/personnel/personnes/${id}`;
  const nom = nomPersonne(p);
  const lienIcs = p.icsToken ? `${user.settings.APP_BASE_URL}/ics/personnel/${p.icsToken}` : null;
  const horaires = horairesDe(p);
  const modeHoraires = lireModeHoraires(p.horairesMode);
  const heuresCycle = heuresDuCycle(horaires);
  const attendues = heuresAttendues({
    quotite: p.quotite,
    heuresHebdo: p.heuresHebdo === null ? null : Number(p.heuresHebdo),
  });
  const ecart = horaires ? Math.round((heuresCycle - attendues) * 10) / 10 : 0;
  const aujourdhui = todayParisISO();
  return (
    <>
      <Entete
        titre={
          <span className="d-inline-flex align-items-center gap-2">
            <span className="pastille-espace" style={{ background: p.color ?? "var(--faint)" }} />
            {nom}
          </span>
        }
        sousTitre={[
          p.fonction ?? "Personnel de service",
          p.contratType ? `${p.contratType.label} · ${p.quotite} %` : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        retour={await retourFiche("/personnel/personnes")}
        badges={
          p.isActive ? null : (
            <Chip teinte="slate" classes="ms-2">
              Plus en service
            </Chip>
          )
        }
        compact
        actions={
          <>
            <a href={`/personnel?personne=${p.id}`} className="btn btn-outline-secondary btn-sm">
              <Icone nom="calendar-days" taille={14} /> Son planning
            </a>
            {peutEditer ? (
              <BoutonOuvrir
                cible="modal-absence"
                libelle="Ajouter une absence"
                icone="calendar-x"
                classe="btn-outline-secondary btn-sm"
              />
            ) : null}
            {peutEditer ? (
              <BoutonOuvrir
                cible="modal-modifier"
                libelle="Modifier"
                icone="pencil"
                classe="btn-primary btn-sm"
              />
            ) : null}
          </>
        }
        menu={
          peutEditer
            ? [
                p.email ? (
                  <MenuPost
                    key="envoyer"
                    url={`${fiche}/envoyer_planning`}
                    csrf={csrf}
                    libelle="Envoyer son planning de la semaine"
                    icone="send"
                    champs={{ date: todayParisISO() }}
                  />
                ) : null,
                <MenuPost
                  key="actif"
                  url={`${fiche}/${p.isActive ? "desactiver" : "reactiver"}`}
                  csrf={csrf}
                  libelle={p.isActive ? "Plus en service" : "Remettre en service"}
                  icone={p.isActive ? "user-x" : "user-check"}
                  confirm={
                    p.isActive
                      ? `${nom} ne sera plus proposé(e) ; ses affectations à venir seront retirées. Continuer ?`
                      : undefined
                  }
                />,
                peutSupprimer ? <MenuSep key="sep" /> : null,
                peutSupprimer ? (
                  <MenuPost
                    key="supprimer"
                    url={`${fiche}/supprimer`}
                    csrf={csrf}
                    libelle="Supprimer"
                    icone="trash-2"
                    danger
                    confirm={`Supprimer ${nom} et toutes ses vacations ?`}
                  />
                ) : null,
              ]
            : undefined
        }
      />

      <div className="fiche-colonnes fiche-colonnes--50-50">
        <div className="d-flex flex-column gap-3">
          <div className="data-card">
            <Section titre="Identité" icone="id-card">
              <Lus intitule="68px">
                <Lu label="Fonction" valeur={p.fonction} tiret pleine />
                <Lu label="Courriel" valeur={p.email} tiret pleine />
                <Lu label="Téléphone" valeur={p.phone} tiret pleine />
                <Lu label="Note" valeur={p.note} pleine pre />
                <Lu label="Ajouté le" valeur={dateHeure(p.createdAt)} pleine />
              </Lus>
            </Section>
            <Section titre="Contrat et temps de travail" icone="briefcase">
              <Lus intitule="54px">
                <Lu label="Contrat" valeur={p.contratType?.label} tiret />
                {/* La durée hebdomadaire ne se répète pas ici quand le total de la semaine se lit
                    sous les horaires (un écart avec la durée attendue y est signalé). */}
                <Lu
                  label="Quotité"
                  valeur={`${p.quotite} %${p.heuresHebdo !== null && !horaires ? ` · ${String(p.heuresHebdo).replace(".", ",")} h / semaine` : ""}`}
                />
                <Lu
                  label="Période"
                  valeur={
                    p.contratDebut || p.contratFin
                      ? `${p.contratDebut ? `du ${dateCourte(p.contratDebut)}` : ""}${p.contratFin ? ` au ${dateCourte(p.contratFin)}` : " sans terme"}`.trim()
                      : null
                  }
                  tiret
                  pleine
                />
                <Lu
                  label="Horaires"
                  valeur={
                    horaires ? (
                      <>
                        <div>
                          {modeHoraires === "contrat"
                            ? `Planning type du contrat « ${p.contratType?.label ?? ""} »`
                            : "Horaires personnalisés"}
                        </div>
                        {/* La semaine, son résumé et le total partent du bord gauche, sous l'intitulé. */}
                        <div className="lu-sous-intitule">
                          <SemaineHoraires horaires={horaires} compacte axe />
                          <span className="small">
                            <strong>{String(heuresCycle).replace(".", ",")} h par semaine</strong>
                            {ecart ? (
                              <Chip
                                teinte="amber"
                                classes="ms-2"
                                titre="Écart avec la quotité (information)"
                              >
                                {ecart > 0 ? "+" : ""}
                                {String(ecart).replace(".", ",")} h par rapport aux{" "}
                                {String(attendues).replace(".", ",")} h attendues
                              </Chip>
                            ) : null}
                          </span>
                        </div>
                      </>
                    ) : (
                      <span className="text-muted">
                        {modeHoraires === "contrat"
                          ? p.contratType
                            ? `Suit le planning type du contrat « ${p.contratType.label} », qui n'est pas encore défini : affectable à toute heure, hors absences.`
                            : "Suit le planning type de son contrat, mais aucun type de contrat n'est renseigné : affectable à toute heure, hors absences."
                          : "Pas de cycle fixe : affectable à toute heure, hors absences."}
                      </span>
                    )
                  }
                  pleine
                />
              </Lus>
            </Section>
            <Section titre="Sites d'intervention" icone="map-pin" nb={p.sites.length}>
              {p.sites.length ? (
                <div className="d-flex flex-wrap gap-1">
                  {p.sites.map((s) => (
                    <Chip
                      key={s.siteId}
                      teinte={s.principal ? "emerald" : "slate"}
                      titre={s.principal ? "Site principal" : undefined}
                    >
                      {s.principal ? <Icone nom="star" taille={11} /> : null} {s.site.name}
                    </Chip>
                  ))}
                </div>
              ) : (
                <p className="text-muted small mb-0">
                  Aucun site : la personne ne peut pas être affectée. Cochez ses sites dans «
                  Modifier ».
                </p>
              )}
            </Section>
            <Section titre="Calendrier (ICS)" icone="calendar" ouverte={!!lienIcs}>
              {lienIcs ? (
                <>
                  <p className="small text-muted mb-2">
                    À coller dans l'agenda de la personne (Outlook, Google Agenda, téléphone) : ses
                    vacations et les créneaux où elle est affectée s'y mettent à jour seuls.
                  </p>
                  <code className="d-block mb-2" style={{ wordBreak: "break-all" }}>
                    {lienIcs}
                  </code>
                  {peutEditer ? (
                    <form method="POST" action={`${fiche}/ics_revoquer`} className="d-inline">
                      <input type="hidden" name="csrf_token" value={csrf} />
                      <button
                        type="submit"
                        className="btn btn-outline-danger btn-sm"
                        data-confirm="Révoquer ce lien ? L'agenda de la personne cessera de se mettre à jour."
                      >
                        <Icone nom="x" taille={14} /> Révoquer le lien
                      </button>
                    </form>
                  ) : null}
                </>
              ) : (
                <>
                  <p className="small text-muted mb-2">
                    Aucun lien d'agenda. Générez-en un pour que la personne suive ses vacations dans
                    son propre calendrier.
                  </p>
                  {peutEditer ? (
                    <form method="POST" action={`${fiche}/ics_generer`} className="d-inline">
                      <input type="hidden" name="csrf_token" value={csrf} />
                      <button type="submit" className="btn btn-outline-secondary btn-sm">
                        <Icone nom="link" taille={14} /> Générer le lien ICS
                      </button>
                    </form>
                  ) : null}
                </>
              )}
            </Section>
          </div>
        </div>
        <div className="data-card">
          <Section titre="Absences" icone="calendar-x" nb={absences.length}>
            {absences.length ? (
              <table className="table table-sm mb-2">
                <tbody>
                  {absences.map((a) => (
                    <tr key={a.id} className={a.endAt < now ? "text-muted" : undefined}>
                      <td className="text-nowrap ps-0">
                        <DatePuisHeures libelle={libelleAbsence(a)} />
                      </td>
                      {/* Une ligne : la note (à défaut le motif en clair), puis le motif réduit à son icône,
                          son libellé au survol ; un motif sans icône garde son libellé. */}
                      <td className="cellule-motif">
                        <div className="d-flex align-items-center gap-2">
                          <span
                            className={`text-truncate${a.note || a.motif ? "" : " text-faint"}`}
                            title={a.note || a.motif?.label || undefined}
                          >
                            {a.note || a.motif?.label || "Sans motif"}
                          </span>
                          {a.motif?.icon ? (
                            <Chip teinte="amber" classes="chip-icone" titre={a.motif.label}>
                              <Icone nom={a.motif.icon} taille={11} />
                              <span className="visually-hidden">{a.motif.label}</span>
                            </Chip>
                          ) : a.motif && a.note ? (
                            <Chip teinte="amber">{a.motif.label}</Chip>
                          ) : null}
                        </div>
                      </td>
                      <td className="actions actions-serrees text-nowrap">
                        {peutEditer ? (
                          <a
                            href={`${fiche}/absence?absence=${a.id}`}
                            className="btn btn-ghost btn-icone btn-sm"
                            title="Modifier cette absence"
                            aria-label="Modifier cette absence"
                          >
                            <Icone nom="pencil" taille={14} />
                          </a>
                        ) : null}
                        {peutEditer ? (
                          <form
                            method="POST"
                            action={`${fiche}/absences_supprimer`}
                            className="d-inline"
                          >
                            <input type="hidden" name="csrf_token" value={csrf} />
                            <input type="hidden" name="absence_id" value={a.id} />
                            <button
                              type="submit"
                              className="btn btn-ghost btn-ghost-danger btn-icone btn-sm"
                              title="Supprimer cette absence"
                              aria-label="Supprimer cette absence"
                              data-confirm={`Supprimer l'absence du ${plage(a.startAt, a.endAt)} ?`}
                            >
                              <Icone nom="x" taille={14} />
                            </button>
                          </form>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-muted small mb-2">Aucune absence récente ou à venir.</p>
            )}
            <p className="small text-muted mb-0">
              Une absence retire la personne des créneaux où elle était affectée ou proposée ; ils
              repassent en affectation.
            </p>
          </Section>
          <Section titre="Vacations à venir" icone="calendar-clock" nb={aVenir.length}>
            {aVenir.length ? (
              <table className="table table-sm mb-2">
                <tbody>
                  {aVenir.map((v) => (
                    <tr key={v.id}>
                      <td className="text-nowrap ps-0">
                        <DatePuisHeures libelle={plage(v.startAt, v.endAt)} />
                      </td>
                      {/* Même ligne que les absences : le site (et la note), puis la série en icône. */}
                      <td className="cellule-motif">
                        <div className="d-flex align-items-center gap-2">
                          <span
                            className="text-truncate"
                            title={v.note ? `${v.site.name} · ${v.note}` : v.site.name}
                          >
                            {v.site.name}
                            {v.note ? ` · ${v.note}` : ""}
                          </span>
                          {v.serieId ? (
                            <Chip
                              teinte="slate"
                              classes="chip-icone"
                              titre="Chaque semaine (série hebdomadaire)"
                            >
                              <Icone nom="repeat" taille={11} />
                              <span className="visually-hidden">Chaque semaine</span>
                            </Chip>
                          ) : null}
                        </div>
                      </td>
                      <td className="actions actions-serrees text-nowrap">
                        {peutEditer ? (
                          <a
                            href={`/personnel/vacations/${v.id}`}
                            className="btn btn-ghost btn-icone btn-sm"
                            title="Modifier cette vacation"
                            aria-label="Modifier cette vacation"
                          >
                            <Icone nom="pencil" taille={14} />
                          </a>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-muted small mb-2">Aucune vacation à venir.</p>
            )}
            <p className="small text-muted mb-0">
              {passees} vacation{passees > 1 ? "s" : ""} passée{passees > 1 ? "s" : ""}.
            </p>
          </Section>
          <Section
            titre="Créneaux affectés"
            icone="bookmark"
            nb={epingles.length}
            ouverte={epingles.length > 0}
          >
            {epingles.length ? (
              <table className="table table-sm mb-2">
                <tbody>
                  {epingles.map((c) => (
                    <tr key={c.id}>
                      <td className="text-nowrap ps-0">
                        <DatePuisHeures libelle={plage(c.startAt, c.endAt)} />
                      </td>
                      <td className="cellule-motif">
                        <a
                          href={avecRetour(
                            `/reservations/${c.reservation.id}`,
                            `/personnel/personnes/${id}`,
                          )}
                        >
                          {c.reservation.title}
                        </a>
                        <div className="small text-muted">
                          {c.reservation.numero} · {c.espace.name} ({c.espace.site.name})
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-muted small mb-2">
                Aucun créneau affecté : l'affectation se fait automatiquement ou sur proposition
                (planning de service), ou à la main depuis la fiche de la réservation.
              </p>
            )}
            {proposes ? (
              <p className="small text-muted mb-0">
                <a href="/personnel?onglet=propositions">
                  {proposes} proposition{proposes > 1 ? "s" : ""} en attente de validation
                </a>
                .
              </p>
            ) : null}
          </Section>
        </div>
      </div>

      {peutEditer ? (
        <>
          <ModalAction
            id="modal-modifier"
            titre="Modifier la fiche"
            action={`${fiche}/modifier`}
            csrf={csrf}
            icone="pencil"
            taille="lg"
          >
            <ChampsPersonne p={p} couleur={couleur} />
            <ChampsContrat p={p} types={types} sites={sites} />
          </ModalAction>
          <ModalAction
            id="modal-absence"
            titre={`Ajouter une absence · ${nom}`}
            action={`${fiche}/absences_ajouter`}
            csrf={csrf}
            bouton="Ajouter"
            icone="calendar-x"
            aide="Congés, RTT, maladie, formation… La personne n'est pas proposée sur la période ; ses affectations déjà posées sont retirées et remises en affectation."
          >
            <ChampsAbsence motifs={motifs} aujourdhui={aujourdhui} />
          </ModalAction>
          {/* L'aperçu graphique des horaires de la fenêtre « Modifier la fiche ». */}
          <ScriptDiffere src="/js/horaires.js" nonce={page.nonce} />
        </>
      ) : null}
    </>
  );
}
