import { notFound } from "next/navigation";
import { FilRetour } from "@/components/fiche";
import { Icone } from "@/components/icones";
import { Filtre, PaginationBar, SegTabs, urlAvec, Vide } from "@/components/liste";
import { Chip } from "@/components/macros";
import { dateCourte, heure, montant } from "@/lib/libelles";
import {
  aSurveiller,
  lireModePayfip,
  MODES_PAYFIP,
  PAIEMENT_EN_LIGNE_STATUS,
  relisible,
} from "@/lib/payfip";
import { prisma } from "@/server/db";
import { enabledIn, payfipDisponibleIn } from "@/server/features";
import { contexteModule } from "@/server/module";
import { type Params, paginate, param, resolvePerPage } from "@/server/paging";
import { optionsServices } from "@/server/services";

export const metadata = { title: "Paiements en ligne - CityRésa" };

const ONGLETS: [string, string][] = [
  ["a_rapprocher", "À rapprocher"],
  ["surveiller", "Sans réponse"],
  ["cree", "En cours"],
  ["paye", "Payés"],
  ["echec", "Sans suite"],
  ["", "Tous"],
];
const SANS_SUITE = ["abandonne", "refuse", "expire"];

/** Le journal des paiements en ligne : chaque tentative ouverte sur PayFiP et son issue. */
export default async function PaiementsEnLignePage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const page = await contexteModule("paiements", "paiements");
  const cfg = page.user.settings;
  const params = await searchParams;
  const statut = (param(params, "statut") ?? "").trim();
  const toutes = await prisma.paiementEnLigne.findMany({
    orderBy: { createdAt: "desc" },
    take: 2000,
    include: {
      facture: {
        select: {
          id: true,
          numero: true,
          reservation: {
            select: {
              id: true,
              numero: true,
              serviceId: true,
              service: { select: { name: true } },
            },
          },
        },
      },
      user: { select: { firstName: true, lastName: true, email: true } },
    },
  });
  // Jamais activé et jamais servi : l'écran n'existe pas.
  if (!enabledIn(cfg, "payfip") && !toutes.length) notFound();
  // Le service du dossier désigne la régie à qui le paiement est allé.
  const services = await optionsServices();
  const service = (param(params, "service") ?? "").trim();
  const duService = toutes.filter((t) => {
    const id = t.facture.reservation?.serviceId ?? null;
    return !service ? true : service === "aucun" ? id === null : String(id) === service;
  });
  const dans = (cle: string) =>
    duService.filter((t) =>
      cle === ""
        ? true
        : cle === "echec"
          ? SANS_SUITE.includes(t.status)
          : cle === "surveiller"
            ? t.status === "expire" && aSurveiller(t)
            : t.status === cle,
    );
  const filtrees = dans(statut);
  const perPage = await resolvePerPage(params, page.user, "paiements.enligne");
  const [rows, pg] = paginate(filtrees, params, perPage);
  const peutEditer = page.user.canEdit("paiements");
  const ici = urlAvec(page.pathname, page.search, {});
  const mode = lireModePayfip(cfg.PAYFIP_MODE);
  return (
    <>
      <div className="page-header">
        <div>
          <FilRetour retour="/paiements" />
          <h1 className="page-title">
            Paiements en ligne <span className="page-count">{pg.total}</span>
          </h1>
          <p className="page-subtitle">
            Chaque paiement ouvert par un usager sur PayFiP, et ce qu'il est devenu.
          </p>
        </div>
        <div className="page-actions">
          <Chip
            teinte={
              payfipDisponibleIn(cfg) ? (mode === "production" ? "emerald" : "amber") : "slate"
            }
          >
            {payfipDisponibleIn(cfg) ? MODES_PAYFIP[mode][0] : "Paiement en ligne fermé"}
          </Chip>
        </div>
      </div>

      <div className="liste-entete">
        <SegTabs
          tabs={ONGLETS.map(([cle, label]) => ({
            href: urlAvec(page.pathname, page.search, { statut: cle || null, page: null }),
            label,
            count: dans(cle).length,
            active: statut === cle,
            teinte:
              cle === "a_rapprocher" || cle === "surveiller"
                ? "rose"
                : cle === "cree"
                  ? undefined
                  : "muted",
          }))}
        />
        {services.length ? (
          <form method="GET" action={page.pathname} className="d-flex gap-2 align-items-center">
            {statut ? <input type="hidden" name="statut" value={statut} /> : null}
            <Filtre
              name="service"
              value={service}
              options={[...services, ["aucun", "Sans service"]]}
              blank="Tous les services"
              ariaLabel="Service du dossier"
            />
            <button type="submit" className="btn btn-outline-secondary btn-sm">
              <Icone nom="filter" taille={14} /> Filtrer
            </button>
          </form>
        ) : null}
      </div>

      {statut === "a_rapprocher" && rows.length ? (
        <div className="astuce mb-3">
          <Icone nom="info" taille={16} />
          <div>
            <strong>Somme reçue par la régie, non imputée.</strong> La facture n'attendait plus ce
            règlement (soldée ou annulée entre-temps) ou le montant ne correspond pas. Remboursez
            l'usager ou imputez la somme à la main, puis marquez le paiement rapproché.
          </div>
        </div>
      ) : null}

      {statut === "surveiller" && rows.length ? (
        <div className="astuce mb-3">
          <Icone nom="info" taille={16} />
          <div>
            <strong>Aucune réponse de PayFiP en vingt-quatre heures.</strong> Ni résultat, ni
            abandon constaté : vérifiez auprès de la régie si la somme a été reçue. La tentative est
            encore relue pendant sept jours (bouton <strong>Vérifier</strong>) ; passé ce délai elle
            quitte cet onglet et reste dans <strong>Sans suite</strong>.
          </div>
        </div>
      ) : null}

      <div className="data-card">
        <div className="table-responsive">
          <table className="table table-hover table-compacte">
            <thead>
              <tr>
                <th>Ouvert le</th>
                <th>Facture</th>
                <th>Dossier</th>
                <th>Payeur</th>
                <th className="text-end">Montant</th>
                <th>Référence</th>
                <th>Statut</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((t) => {
                  const s = PAIEMENT_EN_LIGNE_STATUS[t.status];
                  const ouvert = page.user.factureOuverte(t.facture.reservation?.serviceId);
                  return (
                    <tr key={t.id}>
                      <td className="text-nowrap">
                        <span className="cell2">
                          <span>{dateCourte(t.createdAt)}</span>
                          <small>{heure(t.createdAt)}</small>
                        </span>
                      </td>
                      <td>
                        <a href={`/paiements/${t.facture.id}`} className="fw-medium">
                          {t.facture.numero}
                        </a>
                      </td>
                      <td>
                        {t.facture.reservation ? (
                          <span className="cell2">
                            <a href={`/reservations/${t.facture.reservation.id}`}>
                              {t.facture.reservation.numero}
                            </a>
                            <small>{t.facture.reservation.service?.name ?? "Sans service"}</small>
                          </span>
                        ) : (
                          <span className="text-faint">—</span>
                        )}
                      </td>
                      <td>
                        <span className="cell2">
                          <span>
                            {t.user ? `${t.user.firstName} ${t.user.lastName}`.trim() : "—"}
                          </span>
                          <small>{t.mel}</small>
                        </span>
                      </td>
                      <td className="text-end tabular fw-medium">{montant(t.montant)}</td>
                      <td>
                        <span className="cell2">
                          <span className="tabular">{t.refdet}</span>
                          <small>
                            {t.simulateur
                              ? "simulateur"
                              : `saisie ${t.saisie}${t.numcli ? ` · régie ${t.numcli}` : ""}${t.numauto ? ` · autorisation ${t.numauto}` : ""}`}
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
                      <td className="text-end text-nowrap">
                        {peutEditer && ouvert && relisible(t.status, t.createdAt) ? (
                          <form method="POST" action={`/paiements/en-ligne/${t.id}/verifier`}>
                            <input type="hidden" name="csrf_token" value={page.csrf} />
                            <input type="hidden" name="next" value={ici} />
                            <button type="submit" className="btn btn-sm btn-outline-secondary">
                              <Icone nom="refresh-cw" taille={13} /> Vérifier
                            </button>
                          </form>
                        ) : null}
                        {peutEditer && ouvert && t.status === "a_rapprocher" ? (
                          <form method="POST" action={`/paiements/en-ligne/${t.id}/rapprocher`}>
                            <input type="hidden" name="csrf_token" value={page.csrf} />
                            <input type="hidden" name="next" value={ici} />
                            <button
                              type="submit"
                              className="btn btn-sm btn-outline-primary"
                              data-confirm={`Marquer rapproché le paiement de ${montant(t.montant)} (${t.refdet}) ? À faire une fois la somme remboursée ou imputée à la main.`}
                            >
                              <Icone nom="check" taille={13} /> Rapproché
                            </button>
                          </form>
                        ) : null}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <Vide
                  colonnes={8}
                  icone="credit-card"
                  message={
                    statut === "a_rapprocher"
                      ? "Aucun paiement à rapprocher."
                      : "Aucun paiement en ligne ici."
                  }
                />
              )}
            </tbody>
          </table>
        </div>
      </div>
      <PaginationBar p={pg} pathname={page.pathname} search={page.search} />
    </>
  );
}
