import { notFound } from "next/navigation";
import { EnteteForm, PiedForm, SectionForm } from "@/components/formulaire";
import { Icone } from "@/components/icones";
import { todayParisISO } from "@/lib/paris-time";
import { libelleAbsence, nomPersonne, saisieAbsence } from "@/lib/personnel";
import { ChampsAbsence } from "@/modules/personnel/vues";
import { idDeRoute, requireEdit } from "@/server/guards";
import { contexteModule } from "@/server/module";
import { type Params, param } from "@/server/paging";
import { absenceDe, chargerPersonneComplete, referentiel } from "@/server/personnel";

export const metadata = { title: "Absence - CityRésa" };

/**
 * L'absence d'une personne (congé, maladie, formation…), ouverte depuis le planning de service :
 * sans `absence`, l'ajout, avec le jour de la case prérempli ; avec `absence`, la correction ou
 * la suppression de celle-ci. La page ramène au planning.
 */
export default async function AbsencePersonnePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
}) {
  const page = await contexteModule("personnel", "personnel");
  await requireEdit("personnel");
  const id = idDeRoute((await params).id);
  const sp = await searchParams;
  const absenceId = Number(param(sp, "absence") ?? "");
  const [p, motifs, absence] = await Promise.all([
    chargerPersonneComplete(id),
    referentiel("absence_motif"),
    Number.isInteger(absenceId) && absenceId > 0 ? absenceDe(absenceId, id) : null,
  ]);
  if (!p || (param(sp, "absence") && !absence)) notFound();
  const fiche = `/personnel/personnes/${id}`;
  const next = param(sp, "next");
  const retour = next?.startsWith("/") && !next.startsWith("//") ? next : fiche;
  const date = param(sp, "date") ?? "";
  const jour = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayParisISO();
  const libelle = absence ? "Enregistrer" : "Ajouter";
  // Le motif d'une absence ancienne peut avoir été désactivé : il reste proposé pour elle.
  const choix =
    absence?.motif && !motifs.some((m) => m.id === absence.motif?.id)
      ? [...motifs, absence.motif]
      : motifs;
  return (
    <>
      <EnteteForm
        titre={`${absence ? "Modifier l'absence" : "Ajouter une absence"} · ${nomPersonne(p)}`}
        retour={retour}
        libelle={libelle}
      />
      <form
        method="POST"
        id="form-principal"
        action={`${fiche}/${absence ? "absences_modifier" : "absences_ajouter"}`}
        data-double-envoi
      >
        <input type="hidden" name="csrf_token" value={page.csrf} />
        <input type="hidden" name="next" value={retour} />
        {absence ? <input type="hidden" name="absence_id" value={absence.id} /> : null}
        <SectionForm
          titre="Absence"
          icone="calendar-x"
          aide="Congés, RTT, maladie, formation… La personne n'est pas proposée sur la période ; ses affectations déjà posées sont retirées et remises en affectation."
        >
          <ChampsAbsence
            motifs={choix}
            aujourdhui={jour}
            valeurs={
              absence
                ? { ...saisieAbsence(absence), motifId: absence.motifId, note: absence.note }
                : undefined
            }
          />
        </SectionForm>
      </form>
      {absence ? (
        <SectionForm
          titre="Supprimer"
          icone="trash-2"
          aide="La suppression est immédiate. Les affectations retirées à cause de cette absence ne sont pas rétablies : affectez de nouveau les créneaux au besoin."
        >
          <form method="POST" action={`${fiche}/absences_supprimer`}>
            <input type="hidden" name="csrf_token" value={page.csrf} />
            <input type="hidden" name="next" value={retour} />
            <input type="hidden" name="absence_id" value={absence.id} />
            <button
              type="submit"
              className="btn btn-outline-danger btn-sm"
              data-confirm={`Supprimer l'absence (${libelleAbsence(absence)}) ?`}
            >
              <Icone nom="trash-2" taille={14} /> Supprimer cette absence
            </button>
          </form>
        </SectionForm>
      ) : null}
      <PiedForm retour={retour} libelle={libelle} />
    </>
  );
}
