import { notFound } from "next/navigation";
import { EnteteForm, Interrupteur, PiedForm, SectionForm, Select } from "@/components/formulaire";
import { parcoursEffectif, REGLAGES_ORIGINE, reglagesDeParcours } from "@/lib/parcours-circuit";
import { chargerCircuit } from "@/modules/processus/server";
import { redirigerAvecFlashDepuisRendu } from "@/server/flash";
import { idDeRoute } from "@/server/guards";
import { contexteModule } from "@/server/module";

export const metadata = { title: "Parcours du circuit - CityRésa" };

/** Le parcours d'un circuit de réservation, réglé par trois questions (cahier des charges § 9). */
export default async function ParcoursPage({ params }: { params: Promise<{ id: string }> }) {
  const page = await contexteModule("processus", "processus");
  if (!page.user.canEdit("processus"))
    redirigerAvecFlashDepuisRendu(
      "/processus",
      "Vous consultez les circuits : les modifier demande l'écriture sur « Processus et circuits ».",
      "danger",
    );
  if (!page.features.processus) notFound();
  const c = await chargerCircuit(idDeRoute((await params).id));
  if (!c) notFound();
  if (c.objet !== "reservation") notFound();
  const retour = `/processus/circuits/${c.id}`;
  const lus = reglagesDeParcours(parcoursEffectif(c.definition.parcours));
  const r = lus ?? REGLAGES_ORIGINE;
  return (
    <>
      <EnteteForm
        titre={`Parcours · ${c.name}`}
        retour={retour}
        sousTitre="Les statuts que traversent les dossiers de ce circuit. Les dossiers en cours gardent le parcours de leur version."
      />
      <form
        method="POST"
        action={retour}
        id="form-principal"
        className="form-seul"
        data-double-envoi
      >
        <input type="hidden" name="csrf_token" value={page.csrf} />
        <input type="hidden" name="action" value="parcours" />
        {lus ? null : (
          <div className="alert alert-warning">
            Ce circuit suit un parcours <strong>personnalisé</strong>, venu d'un import, que ces
            réglages ne décrivent pas. Enregistrer le remplace par le parcours choisi ci-dessous.
          </div>
        )}
        <SectionForm
          titre="Convention et complément"
          icone="route"
          aide="Ces deux statuts sont les seuls qu'un circuit peut retirer du cycle ; les autres figurent dans tout parcours."
        >
          <Interrupteur
            label="Faire signer une convention"
            name="signature"
            coche={r.signature}
            aide="Désactivé : l'accord confirme le dossier sans signature. Si un acompte est attendu, le dossier devient « Paiement attendu » et son règlement le confirme."
          />
          <Interrupteur
            label="Permettre de demander un complément à l'usager"
            name="complement"
            coche={r.complement}
            aide="Désactivé : « J'ai besoin d'informations » est refusé sur les dossiers du circuit ; l'agent écrit à l'usager par la messagerie."
          />
        </SectionForm>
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
