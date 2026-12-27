-- Occupation continue : sur un dossier de plusieurs créneaux (une exposition de cinq jours),
-- l'espace et le matériel restent réservés entre deux créneaux, nuits comprises.
ALTER TABLE "reservation" ADD COLUMN "continu" BOOLEAN NOT NULL DEFAULT false;
