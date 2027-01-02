import { Icone } from "@/components/icones";
import { SegTabs } from "@/components/liste";
import { Chip } from "@/components/macros";
import { statutSocle } from "@/lib/constantes";
import { dateCourte, nomCourt, plage } from "@/lib/libelles";
import { ListeBrouillons } from "@/modules/portail/brouillons";
import { enCours, reservationsUsager } from "@/modules/portail/suivi";
import { BlocVide, CarteReservation } from "@/modules/portail/vues";
import { brouillonsDe } from "@/server/brouillons";
import { getSettings } from "@/server/config-store";
import { entreesDe } from "@/server/liste-attente";
import { contexteUsager } from "@/server/page";

export const metadata = { title: "Mes réservations - CityRésa" };

export default async function MesReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ onglet?: string }>;
}) {
  const page = await contexteUsager();
  const [cfg, sp, toutes, attente, brouillons] = await Promise.all([
    getSettings(),
    searchParams,
    reservationsUsager(page.user),
    entreesDe(page.user),
    brouillonsDe(page.user),
  ]);
  const passees = sp.onglet === "passees";
  const ongletBrouillons = sp.onglet === "brouillons";
  const ongletASigner = sp.onglet === "a-signer";
  const actives = toutes.filter((r) => enCours(statutSocle(r)));
  // Même décompte que la pastille « Mes réservations » du menu (layout du portail) : les
  // dossiers acceptés, dont la convention attend la signature de l'usager.
  // Rien à signer si la collectivité ne suit pas la signature des conventions.
  const aSigner = page.features.signature
    ? actives.filter((r) => statutSocle(r) === "acceptee")
    : [];
  const closes = toutes
    .filter((r) => !enCours(statutSocle(r)))
    .sort((a, b) => b.startAt.getTime() - a.startAt.getTime());
  const liste = passees ? closes : ongletASigner ? aSigner : actives;
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mes réservations</h1>
          <p className="page-subtitle">
            Suivez vos demandes, signez vos conventions et échangez avec la collectivité.
          </p>
        </div>
        <div className="page-actions">
          <a href="/portail" className="btn btn-primary">
            <Icone nom="plus" taille={14} /> Nouvelle demande
          </a>
        </div>
      </div>
      <SegTabs
        tabs={[
          {
            href: "/portail/mes-reservations",
            label: "En cours",
            count: actives.length,
            active: !passees && !ongletBrouillons && !ongletASigner,
            // En gris, sélectionné ou non : seul « À signer », qui attend une action, est en couleur.
            teinte: "muted",
          },
          // Masqué quand il n'y a rien à signer, comme « Brouillons » ; il reste visible si
          // l'usager y est encore (dernière convention signée, lien gardé en favori).
          ...(aSigner.length || ongletASigner
            ? [
                {
                  href: "/portail/mes-reservations?onglet=a-signer",
                  label: "À signer",
                  count: aSigner.length,
                  active: ongletASigner,
                  teinte: "rose",
                },
              ]
            : []),
          {
            href: "/portail/mes-reservations?onglet=passees",
            label: "Passées et archivées",
            count: closes.length,
            active: passees,
            teinte: "muted",
          },
          ...(brouillons.length || ongletBrouillons
            ? [
                {
                  href: "/portail/mes-reservations?onglet=brouillons",
                  label: "Brouillons",
                  count: brouillons.length,
                  active: ongletBrouillons,
                  teinte: "muted",
                },
              ]
            : []),
        ]}
      />
      <div className="data-card">
        {ongletBrouillons ? (
          brouillons.length ? (
            <ListeBrouillons brouillons={brouillons} csrf={page.csrf} />
          ) : (
            <BlocVide
              icone="save"
              titre="Aucun brouillon"
              texte="Sur le formulaire de demande, « Garder en brouillon » met votre saisie de côté pour la reprendre ici."
            />
          )
        ) : liste.length ? (
          liste.map((r) => <CarteReservation key={r.id} r={r} cfg={cfg} />)
        ) : (
          <BlocVide
            icone="clipboard-list"
            titre={
              passees
                ? "Aucune réservation passée"
                : ongletASigner
                  ? "Aucune convention à signer"
                  : "Aucune réservation en cours"
            }
            texte={
              passees
                ? "Vos réservations terminées, refusées ou annulées apparaîtront ici."
                : ongletASigner
                  ? "Une demande acceptée par la collectivité apparaît ici tant que vous n'avez pas signé sa convention."
                  : "Choisissez un espace dans le catalogue pour déposer votre première demande."
            }
            action={
              passees || ongletASigner ? null : (
                <a href="/portail" className="btn btn-primary">
                  <Icone nom="door-open" taille={14} /> Voir les espaces
                </a>
              )
            }
          />
        )}
      </div>

      {attente.length ? (
        <div className="data-card p-4 mt-3" id="attente">
          <h2 className="h5 mb-2">
            <Icone nom="bell" taille={18} /> Liste d'attente
          </h2>
          <p className="text-muted small">
            Vous serez prévenu par courriel si l'un de ces créneaux se libère ; il faudra alors
            déposer votre demande.
          </p>
          <table className="table align-middle mb-0">
            <tbody>
              {attente.map((a) => (
                <tr key={a.id}>
                  <td className="fw-medium">{plage(a.startAt, a.endAt)}</td>
                  <td>{nomCourt(a.espace)}</td>
                  <td className="text-muted">{a.title}</td>
                  <td>
                    {a.notifiedAt ? (
                      <Chip teinte="emerald">
                        Créneau libéré, prévenu le {dateCourte(a.notifiedAt)}
                      </Chip>
                    ) : (
                      <Chip teinte="amber">En attente</Chip>
                    )}
                  </td>
                  <td className="actions">
                    <form
                      method="POST"
                      action={`/portail/liste-attente/${a.id}/retirer`}
                      className="d-inline"
                    >
                      <input type="hidden" name="csrf_token" value={page.csrf} />
                      <button type="submit" className="btn btn-ghost btn-ghost-danger btn-sm">
                        <Icone nom="x" taille={14} /> Retirer
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}
