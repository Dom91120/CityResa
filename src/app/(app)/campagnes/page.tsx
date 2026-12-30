import { BoutonOuvrir, ModalAction } from "@/components/fiche";
import { Icone } from "@/components/icones";
import { Vide } from "@/components/liste";
import { dateCourte } from "@/lib/libelles";
import { ChampsCampagne, StatutCampagne } from "@/modules/campagnes/vues";
import { saisons } from "@/server/calendrier";
import { campagnes, voitCampagne } from "@/server/campagnes";
import { prisma } from "@/server/db";
import { contexteModule } from "@/server/module";

export const metadata = { title: "Campagnes de créneaux - CityRésa" };

/**
 * « 2026-2027 » : quand la colonne est trop étroite, les deux années passent l'une sous l'autre
 * et le tiret, devenu inutile, disparaît (voir .saison-annees dans la feuille de style).
 */
function Saison({ label }: { label: string }) {
  const m = /^(\d{4})-(\d{4})$/.exec(label);
  if (!m) return <>{label}</>;
  return (
    <span className="saison-annees">
      <span>{m[1]}</span>
      <span>-{m[2]}</span>
    </span>
  );
}

export default async function CampagnesPage() {
  const page = await contexteModule("reservations", "campagnes");
  const peutEditer = page.user.canEdit("reservations");
  const { user } = page;
  const [toutes, listeSaisons, espaces, services] = await Promise.all([
    campagnes(),
    saisons(),
    prisma.espace.findMany({
      where: {
        isActive: true,
        ...(user.espacesGeres.length ? { id: { in: user.espacesGeres } } : {}),
      },
      include: { site: true },
      orderBy: [{ site: { name: "asc" } }, { name: "asc" }],
    }),
    page.features.processus
      ? prisma.service.findMany({
          where: { isActive: true, ...(user.isAdmin ? {} : { id: { in: user.services } }) },
          orderBy: [{ position: "asc" }, { name: "asc" }],
        })
      : [],
  ]);
  // Un agent ne voit que les campagnes qui touchent ses espaces.
  const liste = toutes.filter((c) => voitCampagne(user, c));
  const choixServices = services.map((s) => [String(s.id), s.name] as [string, string]);
  const compte = (c: (typeof liste)[number], status: string) =>
    c.voeux.filter((v) => v.status === status).length;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Campagnes de créneaux <span className="page-count">{liste.length}</span>
          </h1>
          <p className="page-subtitle">
            Chaque saison, les usagers déposent leurs vœux de créneaux hebdomadaires.
            <br />
            La Ville arbitre les conflits par priorité et attribue en lot, un dossier par vœu
            retenu.
          </p>
        </div>
        <div className="page-actions">
          {peutEditer ? (
            <BoutonOuvrir
              cible="modal-campagne-nouvelle"
              libelle="Nouvelle campagne"
              icone="plus"
              classe="btn-primary"
            />
          ) : null}
        </div>
      </div>

      <div className="data-card">
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>Campagne</th>
                <th className="text-center">Saison</th>
                <th className="text-center">État</th>
                <th className="text-center">Date limite</th>
                <th className="text-center">Espaces</th>
                <th className="text-center">En attente</th>
                <th className="text-center">Attribués</th>
                <th className="text-center">Refusés</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {liste.length ? (
                liste.map((c) => (
                  <tr key={c.id}>
                    <td className="fw-medium">
                      <span className="cell2">
                        <a href={`/campagnes/${c.id}`}>{c.label}</a>
                        {c.service ? <small>{c.service.name}</small> : null}
                      </span>
                    </td>
                    <td className="text-center">
                      <Saison label={c.saison.label} />
                    </td>
                    <td className="text-center">
                      <StatutCampagne status={c.status} />
                    </td>
                    <td className="text-center">{c.closeDate ? dateCourte(c.closeDate) : "—"}</td>
                    <td className="text-center tabular">
                      {c.espaces.length ? c.espaces.length : "Tous"}
                    </td>
                    <td className="text-center tabular">{compte(c, "en_attente")}</td>
                    <td className="text-center tabular">{compte(c, "attribue")}</td>
                    <td className="text-center tabular">{compte(c, "refuse")}</td>
                    <td className="actions">
                      <a
                        href={`/campagnes/${c.id}`}
                        className="btn btn-ghost btn-icone btn-sm"
                        title="Voir la fiche"
                        aria-label="Voir la fiche"
                      >
                        <Icone nom="eye" taille={14} />
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <Vide
                  colonnes={9}
                  message={
                    page.features.portail
                      ? "Aucune campagne. Créez-en une pour la prochaine saison : les usagers déposeront leurs vœux depuis le portail."
                      : "Aucune campagne. Créez-en une pour la prochaine saison : le portail étant fermé, vous saisirez les vœux des organisations depuis la campagne."
                  }
                  icone="calendar-check"
                />
              )}
            </tbody>
          </table>
        </div>
      </div>

      {peutEditer ? (
        <ModalAction
          id="modal-campagne-nouvelle"
          titre="Nouvelle campagne"
          action="/campagnes/nouvelle"
          csrf={page.csrf}
          bouton="Créer la campagne"
          icone="plus"
          taille="lg"
          aide="La campagne reste en brouillon : ouvrez le dépôt depuis sa fiche quand tout est prêt."
        >
          <ChampsCampagne
            c={null}
            saisons={listeSaisons}
            espaces={espaces.map((e) => ({ id: e.id, name: e.name, siteName: e.site.name }))}
            services={choixServices}
            perimetreLimite={user.espacesGeres.length > 0}
          />
        </ModalAction>
      ) : null}
    </>
  );
}
