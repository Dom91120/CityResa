import { lundiDe } from "@/lib/editions";
import { espacesPlanning, lireDate, lireFiltresPlanning } from "@/modules/planning/server";
import { getSettings } from "@/server/config-store";
import { prisma } from "@/server/db";
import {
  adresseSite,
  feriesSemaine,
  occupationsSemaine,
  pdfFeuillesSalle,
  qrSvg,
  urlPublique,
  vacancesSemaine,
} from "@/server/editions";
import { requireView } from "@/server/guards";
import { pasTrouve } from "@/server/http";
import { reponsePdf } from "@/server/pdf";

/**
 * GET /planning/feuilles.pdf?date=&site=…&espace=…&secteur=
 * Les feuilles de salle de la semaine pour les espaces affichés par le planning, en un seul
 * PDF : une feuille par espace, dans l'ordre de l'écran, chacune avec son QR code.
 */
export async function GET(req: Request) {
  const user = await requireView("planning");
  const url = new URL(req.url);
  const filtres = lireFiltresPlanning({
    site: url.searchParams.getAll("site"),
    espace: url.searchParams.getAll("espace"),
    secteur: url.searchParams.get("secteur") ?? undefined,
  });
  const affiches = await espacesPlanning(user, filtres);
  if (!affiches.length) return pasTrouve();
  const lundi = lundiDe(lireDate(url.searchParams.get("date") ?? undefined));
  const ids = affiches.map((e) => e.id);
  const fiches = new Map(
    (await prisma.espace.findMany({ where: { id: { in: ids } }, include: { site: true } })).map(
      (e) => [e.id, e],
    ),
  );
  const evts = await occupationsSemaine(ids, lundi);
  const cfg = await getSettings();
  const feries = await feriesSemaine(lundi);
  const vacances = await vacancesSemaine(lundi);
  const feuilles = [];
  for (const id of ids) {
    const e = fiches.get(id);
    if (!e) continue;
    const lien = await urlPublique(e.slug);
    feuilles.push({
      espace: {
        name: e.name,
        site: e.site.name,
        adresse: adresseSite(e.site),
        instructions: e.instructions,
        rules: e.rules,
      },
      lundi,
      feries,
      vacances,
      evts: evts.filter((x) => x.espaceId === e.id),
      url: lien,
      qr: await qrSvg(lien),
      collectivite: cfg.COLLECTIVITE_NOM,
    });
  }
  return reponsePdf(await pdfFeuillesSalle(feuilles), `feuilles-de-salle-${lundi}.pdf`);
}
