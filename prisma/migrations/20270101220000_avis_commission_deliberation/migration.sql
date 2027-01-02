-- Subventions : l'avis individuel des élus laisse la place à l'avis de la commission (un par
-- dossier, reporté par le service instructeur) et à la délibération du conseil municipal.

-- Les avis d'élus déjà saisis sont supprimés (décision du 1er janvier 2027).
DROP TABLE "subvention_avis";

ALTER TABLE "subvention"
  ADD COLUMN "commission_avis" VARCHAR(12),
  ADD COLUMN "commission_montant" DOUBLE PRECISION,
  ADD COLUMN "commission_date" DATE,
  ADD COLUMN "commission_note" TEXT,
  ADD COLUMN "deliberation_date" DATE,
  ADD COLUMN "deliberation_numero" VARCHAR(40);

-- Un dossier déjà voté garde la date de sa décision comme date de délibération.
UPDATE "subvention" SET "deliberation_date" = ("decision_at" AT TIME ZONE 'Europe/Paris')::date
  WHERE "status" IN ('votee', 'versee') AND "decision_at" IS NOT NULL;

-- Les circuits ne nomment plus d'élus consultés : leurs étapes « avis des élus » disparaissent.
UPDATE "circuit_version" SET "definition" = jsonb_set(
    "definition", '{etapes}',
    COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements("definition"->'etapes') e
              WHERE e->>'moment' <> 'avis_elus'), '[]'::jsonb))
  WHERE jsonb_typeof("definition"->'etapes') = 'array'
    AND EXISTS (SELECT 1 FROM jsonb_array_elements("definition"->'etapes') e
                WHERE e->>'moment' = 'avis_elus');

-- L'historique garde le nom du statut tel qu'il se lit désormais.
UPDATE "subvention_history" SET "action" = 'Avis de la commission' WHERE "action" = 'Avis des élus';

-- Le rôle Élu ne saisit plus rien sur une subvention : il la consulte.
UPDATE "role" SET "permissions" = jsonb_set("permissions", '{subventions}', '1'),
    "description" = 'Consulte l''activité et répond aux visas que les circuits lui demandent.'
  WHERE "name" = 'elu' AND ("permissions"->>'subventions')::int = 2;
