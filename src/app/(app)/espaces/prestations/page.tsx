import { BoutonOuvrir, Entete } from "@/components/fiche";
import { VideBloc } from "@/components/liste";
import { gerePrestationsCommunes } from "@/modules/espaces/routes";
import { ModalesPrestations, TablePrestations } from "@/modules/espaces/vues";
import { prisma } from "@/server/db";
import { contexteModule } from "@/server/module";

export const metadata = { title: "Prestations de tous les espaces - CityRésa" };

/**
 * Les prestations sans espace : proposées (ou imposées) à la réservation de n'importe quel
 * espace, en plus de celles que chaque fiche d'espace porte dans son onglet Prestations.
 */
export default async function PrestationsCommunesPage() {
  const page = await contexteModule("espaces");
  const options = await prisma.option.findMany({
    where: { espaceId: null },
    orderBy: [{ position: "asc" }, { label: "asc" }],
  });
  const peutEditer = gerePrestationsCommunes(page.user);
  const action = "/espaces/prestations";
  const ajouter = peutEditer ? (
    <BoutonOuvrir
      cible="modal-option"
      libelle="Ajouter une prestation"
      icone="plus"
      classe="btn-primary btn-sm"
    />
  ) : null;

  return (
    <>
      <Entete
        titre="Prestations de tous les espaces"
        sousTitre="Ménage, montage, régisseur… proposées à la réservation de n'importe quel espace, en plus des prestations propres à chacun."
        retour="/espaces"
      />
      <div className="data-card">
        <div className="card-header-custom">
          <h6>Prestations tous espaces</h6>
          {ajouter}
        </div>
        {options.length ? (
          <TablePrestations
            options={options}
            action={action}
            csrf={page.csrf}
            peutEditer={peutEditer}
          />
        ) : (
          <VideBloc
            icone="sparkles"
            titre="Aucune prestation"
            texte="Une prestation ajoutée ici est proposée sur tous les espaces, dans le formulaire de réservation des agents comme sur le portail."
            action={ajouter}
          />
        )}
      </div>
      {peutEditer ? null : (
        <p className="text-muted small mt-3 mb-0">
          Ces prestations valent pour tous les espaces : seul un agent qui les gère tous peut les
          modifier.
        </p>
      )}
      {peutEditer ? (
        <ModalesPrestations options={options} action={action} csrf={page.csrf} commune />
      ) : null}
    </>
  );
}
