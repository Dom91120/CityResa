-- Workflow libre, lot 3 : la FAMILLE du statut d'un dossier, dénormalisée.
-- Un circuit peut créer ses propres statuts ; le reste de l'application (planning, listes,
-- tâches, statistiques) ne connaît que leur famille, l'un des statuts principaux du socle.
ALTER TABLE "reservation" ADD COLUMN "famille" VARCHAR(16) NOT NULL DEFAULT 'a_traiter';

UPDATE "reservation"
   SET "famille" = CASE "status" WHEN 'en_traitement' THEN 'a_traiter' ELSE "status" END;

CREATE INDEX "reservation_famille_idx" ON "reservation"("famille");

-- Pour un statut du socle, la famille se déduit du statut : la base la tient elle-même, quelle
-- que soit l'écriture (moteur, tâche d'archivage, chargement de démonstration). Pour un statut
-- créé par un circuit, c'est le moteur qui la donne (`changerStatut`).
CREATE FUNCTION cityresa_famille_reservation() RETURNS trigger AS $$
BEGIN
  IF NEW."status" = 'en_traitement' THEN
    NEW."famille" := 'a_traiter';
  ELSIF NEW."status" IN ('a_traiter', 'acceptee', 'a_regler', 'confirmee', 'terminee',
                         'refusee', 'annulee', 'archivee') THEN
    NEW."famille" := NEW."status";
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER reservation_famille
  BEFORE INSERT OR UPDATE OF "status", "famille" ON "reservation"
  FOR EACH ROW EXECUTE FUNCTION cityresa_famille_reservation();
