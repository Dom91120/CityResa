-- Le constat de présence est retiré : la valorisation compte les heures réservées, et le pointage
-- des absences ne servait plus à rien d'autre.
ALTER TABLE "creneau" DROP COLUMN "presence",
DROP COLUMN "presence_at",
DROP COLUMN "presence_by",
DROP COLUMN "presence_note",
DROP COLUMN "real_end_at",
DROP COLUMN "real_start_at";
