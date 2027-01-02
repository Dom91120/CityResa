-- Le moment « avant l'émission d'une facture » est retiré : la Ville ne fait jamais viser une
-- facture avant de l'émettre. Les contrôles de ce moment quittent les circuits enregistrés
-- (toutes versions), et les contrôles de dossier qu'ils avaient ouverts disparaissent avec eux.

-- 1. Les contrôles de dossier nés d'un contrôle « avant facture » (réponses supprimées en cascade).
DELETE FROM "dossier_etape" d
USING "circuit_version" v
WHERE d."circuit_version_id" = v."id"
  AND EXISTS (
    SELECT 1
    FROM jsonb_array_elements(v."definition"::jsonb -> 'etapes') e
    WHERE e ->> 'moment' = 'avant_facture' AND e ->> 'cle' = d."cle"
  );

-- 2. Les contrôles eux-mêmes, dans la définition de chaque version.
UPDATE "circuit_version" v
SET "definition" = jsonb_set(
  v."definition"::jsonb,
  '{etapes}',
  COALESCE(
    (
      SELECT jsonb_agg(e ORDER BY n)
      FROM jsonb_array_elements(v."definition"::jsonb -> 'etapes') WITH ORDINALITY AS t(e, n)
      WHERE e ->> 'moment' IS DISTINCT FROM 'avant_facture'
    ),
    '[]'::jsonb
  )
)
WHERE jsonb_typeof(v."definition"::jsonb -> 'etapes') = 'array'
  AND EXISTS (
    SELECT 1
    FROM jsonb_array_elements(v."definition"::jsonb -> 'etapes') e
    WHERE e ->> 'moment' = 'avant_facture'
  );
