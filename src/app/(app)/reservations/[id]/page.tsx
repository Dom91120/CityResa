import { notFound } from "next/navigation";
import { Entete, MenuLien, MenuPost, MenuSep } from "@/components/fiche";
import { Icone } from "@/components/icones";
import { StatutResa } from "@/components/macros";
import { ScriptDiffere } from "@/components/scripts";
import { usagerDevis } from "@/lib/acompte";
import { fraisPrevus, lireBareme } from "@/lib/annulation";
import { lienApercu } from "@/lib/apercu-pdf";
import { statutSocle } from "@/lib/constantes";
import { isoParis, nomCourt, plage } from "@/lib/libelles";
import { faitSigner, permetComplement } from "@/lib/parcours-circuit";
import { CarteCircuit } from "@/modules/processus/dossier";
import {
  CarteDecision,
  FilDiscussion,
  ModalesDecision,
  PanneauApprobation,
  SectionCaution,
  SectionConvention,
  SectionDemandeur,
  SectionDocuments,
  SectionEnvois,
  SectionEvenement,
  SectionFactures,
  SectionHistorique,
  SectionMontants,
} from "@/modules/reservations/fiche";
import { SectionMateriel } from "@/modules/reservations/materiel-fiche";
import { voitEspace } from "@/modules/reservations/requetes";
import { agentsActifs, materielsPour, optionsPour } from "@/modules/reservations/saisie";
import { attenduSur, etatCircuit } from "@/server/circuits";
import { prisma } from "@/server/db";
import { docCategories, forParent } from "@/server/documents";
import { redirigerAvecFlashDepuisRendu } from "@/server/flash";
import { idDeRoute } from "@/server/guards";
import { contexteModule } from "@/server/module";
import { invalidateNavCounts } from "@/server/nav";
import { parcoursDuDossier, workflowDuDossier } from "@/server/parcours-circuit";
import { serviceDossier } from "@/server/personnel";
import { chargerReservation, deviser } from "@/server/reservations";
import { retourFiche } from "@/server/retour";

export const metadata = { title: "Réservation - CityRésa" };

export default async function ReservationPage({ params }: { params: Promise<{ id: string }> }) {
  // La page d'où l'on vient (planning…), retenue le temps qu'on travaille sur la fiche.
  const retour = await retourFiche("/reservations");
  const page = await contexteModule("reservations");
  const id = idDeRoute((await params).id);
  const r = await chargerReservation(id);
  if (!r) notFound();
  // Une personne attendue sur une étape du circuit (relecteur, élu) ouvre le dossier même
  // hors de son périmètre d'espaces : elle le lit, sans pouvoir l'instruire.
  // De même un agent dont le service « voit tous les espaces » : il consulte, sans plus.
  if (!page.user.consulteEspace(r.espaceId) && !(await attenduSur(page.user, r.id)))
    redirigerAvecFlashDepuisRendu(
      "/reservations",
      "Ce dossier ne relève pas des espaces dont vous avez la charge.",
      "danger",
    );
  const { user, csrf, features } = page;
  // Hors de son périmètre de gestion, la fiche se lit : ni fil, ni pièce, ni modification.
  const enConsultation = !voitEspace(user, r.espaceId);
  const peutEditer = user.canEdit("reservations") && !enConsultation;
  // Le fil s'écrit aussi avec le seul droit d'écriture sur les messages (rôle de suivi).
  const peutEcrire = (user.canEdit("reservations") || user.canEdit("messages")) && !enConsultation;
  const peutDecider = user.gereDossier(r);
  const aTraiter = statutSocle(r) === "a_traiter" || statutSocle(r) === "en_traitement";

  const [
    messages,
    histories,
    documents,
    documentsUsager,
    agents,
    categories,
    options,
    materiels,
    devis,
    service,
    envois,
  ] = await Promise.all([
    prisma.message.findMany({
      where: { reservationId: id },
      include: { author: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.reservationHistory.findMany({
      where: { reservationId: id },
      orderBy: { performedAt: "desc" },
    }),
    features.documents ? forParent("reservation", id) : [],
    features.documents && r.organisationId ? forParent("organisation", r.organisationId) : [],
    agentsActifs(),
    features.documents ? docCategories() : [],
    aTraiter && peutDecider
      ? optionsPour(
          r.espaceId,
          r.options.map((o) => o.optionId),
        )
      : [],
    aTraiter && peutDecider
      ? materielsPour(
          user,
          { de: r.startAt, a: r.endAt },
          r.id,
          r.materiels.map((m) => m.materielId),
          { id: r.espaceId, siteId: r.espace.siteId },
        )
      : [],
    deviser(
      r.espaceId,
      usagerDevis(r.organisation),
      r.creneaux.filter((c) => c.status === "prevu"),
      r.options.map((o) => ({ optionId: o.optionId, quantite: o.quantite })),
      r.materiels.map((m) => ({ materielId: m.materielId, quantite: m.quantite })),
      r.gratuit,
    ),
    features.personnel && user.canView("personnel") ? serviceDossier(r) : null,
    // Les courriels et SMS partis pour ce dossier (traces gardées un an).
    prisma.mailLog.findMany({ where: { reservationId: id }, orderBy: { sentAt: "desc" } }),
  ]);
  const circuit = features.processus ? await etatCircuit(r) : null;
  // La fiche ne propose que les gestes que le parcours du dossier permet (§ 9, lot 5a).
  const parcours = await parcoursDuDossier(r);
  const complement = permetComplement(parcours);
  const signe = faitSigner(parcours);
  const workflow = await workflowDuDossier(r);

  // Les messages de l'usager sont lus dès que l'agent ouvre le dossier.
  if (messages.some((m) => m.authorKind === "usager" && !m.readAt)) {
    await prisma.message.updateMany({
      where: { reservationId: id, authorKind: "usager", readAt: null },
      data: { readAt: new Date() },
    });
    invalidateNavCounts();
  }

  const nb = r.creneaux.filter((c) => c.status === "prevu").length;
  const supprimable = user.isAdmin && ["annulee", "refusee"].includes(statutSocle(r));
  const datePlanning = isoParis(r.startAt).date;

  return (
    <>
      <Entete
        retour={retour}
        reference={r.numero}
        titre={r.title || <>Réservation N°{r.numero}</>}
        badges={<StatutResa status={r.status} dossier={r} dossierId={r.id} lg />}
        sousTitre={
          <span className="fiche-meta">
            <span>
              <Icone nom="door-open" taille={14} /> {nomCourt(r.espace)}
              {r.espace.site.name !== nomCourt(r.espace) ? ` · ${r.espace.site.name}` : ""}
            </span>
            <span>
              <Icone nom="calendar-days" taille={14} /> {plage(r.startAt, r.endAt)}
              {nb > 1 ? ` (${nb} créneaux)` : ""}
            </span>
          </span>
        }
        actions={
          peutEditer ? (
            <>
              {/* Le fil de discussion est sous les yeux sur grand écran : raccourci réservé au mobile. */}
              <a
                href="#discussion"
                className="btn btn-outline-secondary d-lg-none"
                data-cible-ancre="#fil-saisie-texte"
              >
                <Icone nom="message-circle" taille={14} /> Envoyer un message
              </a>
              <a href={`/reservations/${r.id}/modifier`} className="btn btn-outline-secondary">
                <Icone nom="pencil" taille={14} /> Modifier
              </a>
            </>
          ) : null
        }
        menu={[
          <MenuLien
            key="pdf"
            url={lienApercu(
              `/reservations/${r.id}/convention.pdf`,
              `Convention ${r.numero}`,
              `/reservations/${r.id}`,
            )}
            libelle="Convention (PDF)"
            icone="file-signature"
          />,
          <MenuLien
            key="planning"
            url={`/planning?espace=${r.espaceId}&date=${datePlanning}`}
            libelle="Planning de l'espace"
            icone="calendar-days"
          />,
          <MenuLien
            key="usager"
            url={r.organisationId ? `/usagers/${r.organisationId}` : "/usagers"}
            libelle="Fiche de l'usager"
            icone="users"
          />,
          supprimable ? <MenuSep key="sep" /> : null,
          supprimable ? (
            <MenuPost
              key="supprimer"
              url={`/reservations/${r.id}/supprimer`}
              libelle="Supprimer le dossier"
              icone="trash-2"
              csrf={csrf}
              danger
              confirm={`Supprimer définitivement le dossier ${r.numero} ? Les créneaux, messages et pièces sont effacés.`}
            />
          ) : null,
        ]}
      />

      {enConsultation ? (
        <div className="astuce mb-3">
          <Icone nom="eye" taille={18} />
          <div>
            <strong>Vous consultez ce dossier.</strong> {r.espace.name} n'est pas dans les espaces
            dont vous avez la charge : vous lisez le dossier, sans pouvoir le modifier ni le
            décider.
          </div>
        </div>
      ) : null}

      <div className="fiche-colonnes">
        <div className="d-flex flex-column gap-3">
          <CarteDecision
            r={r}
            csrf={csrf}
            peutDecider={peutDecider}
            features={features}
            complement={complement}
            workflow={workflow}
            autreService={
              user.gereEspace(r.espaceId) && !user.agitPour(r.serviceId)
                ? (circuit?.service?.name ?? "un autre service")
                : null
            }
          />
          {circuit ? (
            <CarteCircuit
              etat={circuit}
              dossier={r}
              csrf={csrf}
              peutDecider={peutDecider}
              userId={user.id}
            />
          ) : null}
          <FilDiscussion r={r} messages={messages} csrf={csrf} peutEcrire={peutEcrire} />
        </div>
        <div className="data-card">
          <SectionEvenement
            r={r}
            csrf={csrf}
            agents={agents}
            peutEditer={peutEditer}
            peutDecider={peutDecider}
            service={service}
            peutEpingler={!!service && peutDecider && user.canEdit("personnel")}
          />
          <SectionDemandeur r={r} />
          {features.materiel ? (
            <SectionMateriel r={r} csrf={csrf} peutDecider={peutDecider} />
          ) : null}
          <SectionMontants
            r={r}
            devis={devis}
            csrf={csrf}
            peutEditer={peutDecider}
            tvaTaux={user.settings.TVA_TAUX}
            signe={signe}
          />
          {features.documents ? (
            <SectionDocuments
              r={r}
              documents={documents}
              documentsUsager={documentsUsager}
              categories={categories}
              csrf={csrf}
              peutEditer={peutEditer}
              peutSupprimer={user.canDelete("reservations")}
            />
          ) : null}
          <SectionConvention
            r={r}
            features={features}
            csrf={csrf}
            peutDecider={peutDecider}
            signe={signe}
          />
          <SectionCaution
            r={r}
            csrf={csrf}
            peutDecider={peutDecider}
            isAdmin={user.isAdmin}
            seuil={user.settings.CAUTION_SEUIL_VALIDATION}
          />
          {features.paiements && user.canView("paiements") ? (
            <SectionFactures
              r={r}
              csrf={csrf}
              peutFacturer={peutDecider && user.canEdit("paiements")}
            />
          ) : null}
          <SectionEnvois envois={envois} />
          <SectionHistorique histories={histories} />
        </div>
      </div>

      {peutDecider ? (
        <ModalesDecision
          r={r}
          csrf={csrf}
          frais={fraisPrevus(r, lireBareme(user.settings.ANNULATION_BAREME))}
          complement={complement}
        />
      ) : null}
      {peutDecider && aTraiter ? (
        <PanneauApprobation
          r={r}
          csrf={csrf}
          options={options}
          materiels={materiels}
          features={features}
        />
      ) : null}
      <ScriptDiffere src="/js/reservations.js" nonce={page.nonce} />
    </>
  );
}
