import { notFound } from "next/navigation";
import { Icone } from "@/components/icones";
import { montant } from "@/lib/libelles";
import { enabledIn } from "@/server/features";
import { contexteUsager } from "@/server/page";
import { chargerTentative } from "@/server/payfip";

export const metadata = { title: "Paiement simulé - CityRésa" };

/**
 * Le simulateur de paiement : il tient lieu de page PayFiP quand le module est en mode
 * « simulateur ». L'usager choisit l'issue ; rien n'est encaissé, aucune carte n'est demandée.
 */
export default async function PaiementSimulePage({
  params,
}: {
  params: Promise<{ idop: string }>;
}) {
  const page = await contexteUsager();
  if (!enabledIn(page.user.settings, "payfip")) notFound();
  const t = await chargerTentative((await params).idop);
  if (!t?.simulateur || t.userId !== page.user.id) notFound();
  const retour = t.facture.reservationId
    ? `/portail/mes-reservations/${t.facture.reservationId}#factures`
    : "/portail/mes-reservations";
  const ouverte = t.status === "cree" && !t.simule;
  const issues: [string, string, string, string][] = [
    ["P", "Paiement accepté", "check", "btn-primary"],
    ["R", "Paiement refusé par la banque", "ban", "btn-outline-danger"],
    ["A", "Abandonner le paiement", "x", "btn-outline-secondary"],
  ];
  return (
    <div className="data-card" style={{ maxWidth: 560, margin: "32px auto", padding: 24 }}>
      <h1 className="h4 mb-1">
        <Icone nom="credit-card" taille={20} /> Paiement simulé
      </h1>
      <p className="text-muted small">
        Cet écran remplace la page de paiement PayFiP de la DGFiP tant que le module est en mode «
        simulateur ». <strong>Aucune carte n'est demandée, rien n'est encaissé.</strong>
      </p>
      <table className="montants w-100 mb-3">
        <tbody>
          <tr>
            <td>Facture</td>
            <td className="text-end">{t.facture.numero}</td>
          </tr>
          <tr>
            <td>Référence PayFiP</td>
            <td className="text-end tabular">{t.refdet}</td>
          </tr>
          <tr className="total">
            <td>Montant à payer</td>
            <td className="text-end tabular">{montant(t.montant)}</td>
          </tr>
        </tbody>
      </table>
      {ouverte ? (
        <form
          method="POST"
          action={`/portail/paiement-simule/${t.idOp}`}
          className="d-flex flex-column gap-2"
          data-double-envoi
        >
          <input type="hidden" name="csrf_token" value={page.csrf} />
          {issues.map(([valeur, libelle, icone, classe]) => (
            <button
              key={valeur}
              type="submit"
              name="resultat"
              value={valeur}
              className={`btn ${classe}`}
            >
              <Icone nom={icone} taille={15} /> {libelle}
            </button>
          ))}
        </form>
      ) : (
        <>
          <p className="mb-3">Cette demande de paiement est close.</p>
          <a href={retour} className="btn btn-outline-secondary">
            Revenir à mon dossier
          </a>
        </>
      )}
    </div>
  );
}
