import { Icone } from "@/components/icones";
import { Barre, Filtre, PaginationBar, Vide } from "@/components/liste";
import { Chip } from "@/components/macros";
import type { Prisma } from "@/generated/prisma/client";
import { canalEnvoi, nomModele, STATUTS_ENVOI, statutEnvoi } from "@/lib/courriels";
import { parseDate } from "@/lib/forms-util";
import { dateHeure } from "@/lib/libelles";
import { contexteAdmin, pageBase } from "@/modules/admin/server";
import { prisma } from "@/server/db";
import { EMAIL_TEMPLATE_SEEDS } from "@/server/email-templates";
import { param, resolvePerPage } from "@/server/paging";

export const metadata = { title: "Courriels envoyés - CityRésa" };

/** Le journal des envois : chaque courriel ou SMS parti de l'application, un an durant. */
export default async function CourrielsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const page = await contexteAdmin();
  const params = await searchParams;
  const q = String(params.q ?? "").trim();
  const statut = param(params, "statut") ?? "";
  const modele = param(params, "modele") ?? "";
  const du = parseDate(param(params, "du"));
  const au = parseDate(param(params, "au"));
  const where: Prisma.MailLogWhereInput = {
    ...(statut ? { status: statut } : {}),
    ...(modele ? { templateKey: modele } : {}),
    ...(du || au
      ? {
          sentAt: {
            ...(du ? { gte: du } : {}),
            ...(au ? { lt: new Date(au.getTime() + 86_400_000) } : {}),
          },
        }
      : {}),
    ...(q
      ? {
          OR: [
            { recipient: { contains: q, mode: "insensitive" } },
            { subject: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const perPage = await resolvePerPage(params, page.user, "courriels.list", 50);
  const total = await prisma.mailLog.count({ where });
  const { skip, take, p } = pageBase(params, total, perPage);
  const [rows, modeles] = await Promise.all([
    prisma.mailLog.findMany({ where, orderBy: { sentAt: "desc" }, skip, take }),
    prisma.mailLog.groupBy({ by: ["templateKey"], orderBy: { templateKey: "asc" } }),
  ]);
  const ids = [...new Set(rows.map((r) => r.reservationId).filter((x): x is number => x !== null))];
  const dossiers = ids.length
    ? await prisma.reservation.findMany({
        where: { id: { in: ids } },
        select: { id: true, numero: true },
      })
    : [];
  const numeroDe = new Map(dossiers.map((d) => [d.id, d.numero]));
  const hidden = { statut, modele, du: param(params, "du"), au: param(params, "au") };
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Courriels envoyés <span className="page-count">{total}</span>
          </h1>
          <p className="page-subtitle">
            Chaque courriel ou SMS parti de l'application : à qui, quand, avec quel modèle. Les
            traces sont gardées un an ; le texte et les pièces jointes ne sont pas conservés.
          </p>
        </div>
      </div>
      <Barre
        q={q}
        pathname={page.pathname}
        search={page.search}
        hidden={hidden}
        placeholder="Destinataire, objet…"
        filtres={
          <>
            <Filtre
              name="statut"
              value={statut}
              options={Object.entries(STATUTS_ENVOI).map(([v, s]) => [v, s.label])}
              blank="Tous les statuts"
              ariaLabel="Statut"
            />
            <Filtre
              name="modele"
              value={modele}
              options={modeles
                .filter((m) => m.templateKey)
                .map((m) => [
                  m.templateKey as string,
                  nomModele(m.templateKey, EMAIL_TEMPLATE_SEEDS),
                ])}
              blank="Tous les modèles"
              ariaLabel="Modèle"
            />
            <input
              type="date"
              name="du"
              className="form-control form-control-sm"
              defaultValue={param(params, "du") ?? ""}
              aria-label="Du"
              style={{ width: 150 }}
            />
            <input
              type="date"
              name="au"
              className="form-control form-control-sm"
              defaultValue={param(params, "au") ?? ""}
              aria-label="Au"
              style={{ width: 150 }}
            />
            <button type="submit" className="btn btn-outline-secondary btn-sm">
              <Icone nom="filter" taille={13} /> Filtrer
            </button>
          </>
        }
      />
      <div className="data-card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Quand</th>
                <th>Destinataire</th>
                <th>Objet</th>
                <th>Modèle</th>
                <th>Dossier</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((l) => {
                  const s = statutEnvoi(l.status);
                  const numero = l.reservationId ? numeroDe.get(l.reservationId) : null;
                  return (
                    <tr key={l.id}>
                      <td className="small text-muted text-nowrap tabular">
                        {dateHeure(l.sentAt)}
                      </td>
                      <td className="small" style={{ overflowWrap: "anywhere" }}>
                        {l.recipient}
                        {l.channel === "sms" ? (
                          <small className="d-block text-muted">{canalEnvoi(l.channel)}</small>
                        ) : null}
                      </td>
                      <td className="small fw-medium" style={{ maxWidth: 420 }}>
                        {l.subject}
                        {l.error ? (
                          <small
                            className="d-block text-danger"
                            style={{ overflowWrap: "anywhere" }}
                          >
                            {l.error}
                          </small>
                        ) : null}
                      </td>
                      <td className="small text-muted">
                        {nomModele(l.templateKey, EMAIL_TEMPLATE_SEEDS) || (
                          <span className="text-faint">—</span>
                        )}
                      </td>
                      <td className="small">
                        {numero ? (
                          <a href={`/reservations/${l.reservationId}`}>{numero}</a>
                        ) : (
                          <span className="text-faint">—</span>
                        )}
                      </td>
                      <td>
                        <Chip teinte={s.teinte} titre={s.aide}>
                          {s.label}
                        </Chip>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <Vide
                  colonnes={6}
                  icone="mail"
                  message="Aucun envoi ne correspond à ces critères."
                />
              )}
            </tbody>
          </table>
        </div>
      </div>
      <PaginationBar p={p} pathname={page.pathname} search={page.search} />
    </>
  );
}
