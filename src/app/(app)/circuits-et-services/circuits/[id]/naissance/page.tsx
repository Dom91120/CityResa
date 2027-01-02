import { notFound } from "next/navigation";
import { EnteteForm, PiedForm, SectionForm, Select } from "@/components/formulaire";
import { parcoursEffectif, REGLAGES_ORIGINE, reglagesDeParcours } from "@/lib/parcours-circuit";
import { chargerCircuit } from "@/modules/processus/server";
import { redirigerAvecFlashDepuisRendu } from "@/server/flash";
import { idDeRoute } from "@/server/guards";
import { contexteModule } from "@/server/module";

export const metadata = { title: "Naissance d'une demande - CityRésa" };

/**
 * Le statut où naissent les demandes d'un circuit de réservation : le seul réglage du parcours
 * qui demande un formulaire (trois réponses). La signature de la convention et le passage en
 * commission se retirent et se remettent sur le logigramme.
 */
export default async function NaissancePage({ params }: { params: Promise<{ id: string }> }) {
  const page = await contexteModule("processus", "processus");
  if (!page.user.canEdit("processus"))
    redirigerAvecFlashDepuisRendu(
      "/circuits-et-services",
      "Vous consultez les circuits : les modifier demande l'écriture sur « Circuits et services ».",
      "danger",
    );
  if (!page.features.processus) notFound();
  const c = await chargerCircuit(idDeRoute((await params).id));
  if (c?.objet !== "reservation") notFound();
  const retour = `/circuits-et-services/circuits/${c.id}`;
  const lus = reglagesDeParcours(parcoursEffectif(c.definition.parcours));
  const r = lus ?? REGLAGES_ORIGINE;
  return (
    <>
      <EnteteForm
        titre={`Naissance d'une demande · ${c.name}`}
        retour={retour}
        sousTitre="Le statut que prend une demande de ce circuit à son dépôt. Les dossiers en cours gardent le parcours de leur version."
      />
      <form
        method="POST"
        action={retour}
        id="form-principal"
        className="form-seul"
        data-double-envoi
      >
        <input type="hidden" name="csrf_token" value={page.csrf} />
        <input type="hidden" name="action" value="naissance" />
        {lus ? null : (
          <div className="alert alert-warning">
            Ce circuit suit un parcours <strong>personnalisé</strong>, venu d'un import, que les
            réglages de l'écran ne décrivent pas. Enregistrer le remplace par le cycle complet, avec
            la naissance choisie ci-dessous.
          </div>
        )}
        <SectionForm
          titre="Naissance d'une demande"
          icone="flag"
          aide="Le statut que prend une demande déposée au portail. Un agent qui saisit une réservation choisit toujours son statut ; un contrôle préalable du circuit retient le dossier « À traiter »."
        >
          <Select
            label="Une demande naît"
            name="depart"
            valeur={r.depart}
            options={[
              ["espace", "Selon l'espace (« À traiter » s'il demande une validation)"],
              ["a_traiter", "Toujours « À traiter »"],
              ["confirmee", "Toujours « Confirmée »"],
            ]}
          />
          <p className="form-text mb-0">
            <strong>Attention</strong> : avec « Toujours Confirmée », les demandes de ce circuit ne
            sont plus instruites par un agent, même sur un espace qui demande une validation.
          </p>
        </SectionForm>
        <PiedForm retour={retour} />
      </form>
    </>
  );
}
