-- Workflow libre, lot 1 : un circuit de réservation décrit lui-même ses statuts, ses passages
-- et la naissance de ses dossiers (clé « workflow » de sa définition), à la place de la clé
-- « parcours » qui ne faisait que restreindre le cycle de l'application. Toutes les versions
-- sont converties, y compris celles qui suivaient le cycle d'origine sans rien décrire.
--
-- La conversion reprend la lecture d'un parcours telle que l'application la faisait
-- (lireParcours, avecComplement) : passages connus seulement, « signee » lu « a_regler »,
-- « Complément demandé » rendu aux parcours qui l'omettaient.
CREATE FUNCTION cityresa_workflow_de(d jsonb) RETURNS jsonb AS $$
WITH k AS (
  SELECT
    '[{"cle":"a_traiter","label":"À traiter","teinte":"amber","aide":"Demande reçue, en attente d''une décision.","famille":"a_traiter"},{"cle":"en_traitement","label":"Complément demandé","court":"Compl. demandé","teinte":"sky","aide":"Des informations ont été demandées à l''usager.","famille":"a_traiter","attente":{"de":"a_traiter","qui":"usager"}},{"cle":"acceptee","label":"Acceptée","teinte":"rose","aide":"Demande approuvée : convention à signer.","famille":"acceptee"},{"cle":"a_regler","label":"Signée","teinte":"violet","aide":"Convention signée : paiement ou confirmation en attente.","famille":"a_regler"},{"cle":"confirmee","label":"Confirmée","teinte":"emerald","aide":"Tout est en ordre : l''espace est réservé.","famille":"confirmee"},{"cle":"terminee","label":"Terminée","teinte":"slate","aide":"L''événement a eu lieu.","famille":"terminee"},{"cle":"refusee","label":"Refusée","teinte":"red","aide":"Demande déclinée.","famille":"refusee"},{"cle":"annulee","label":"Annulée","teinte":"red","aide":"Annulée par l''usager ou la collectivité.","famille":"annulee"},{"cle":"archivee","label":"Archivée","teinte":"slate","aide":"Dossier clos et archivé.","famille":"archivee"}]'::jsonb AS statuts,
    '{"a_traiter":["en_traitement","acceptee","confirmee","refusee","annulee"],"en_traitement":["a_traiter","acceptee","confirmee","refusee","annulee"],"acceptee":["a_regler","confirmee","annulee","en_traitement"],"a_regler":["confirmee","annulee"],"confirmee":["terminee","annulee"],"terminee":["archivee"],"refusee":["archivee","a_traiter"],"annulee":["archivee"],"archivee":[]}'::jsonb AS transitions
),
p AS (
  SELECT CASE
    WHEN jsonb_typeof(d #> '{parcours,passages}') = 'object'
    THEN replace((d -> 'parcours')::text, '"signee"', '"a_regler"')::jsonb
  END AS p
),
depart AS (
  SELECT CASE WHEN p ->> 'depart' IN ('a_traiter', 'confirmee') THEN p ->> 'depart' END AS depart
  FROM p
),
-- Tous les passages que l'application sait exécuter, dans leur ordre.
tous AS (
  SELECT s.st ->> 'cle' AS de, e.vers, s.n, e.m
  FROM k,
    jsonb_array_elements(k.statuts) WITH ORDINALITY AS s(st, n),
    jsonb_array_elements_text(k.transitions -> (s.st ->> 'cle')) WITH ORDINALITY AS e(vers, m)
),
-- Ceux que le parcours enregistré décrit (tous, sans parcours propre).
lus AS (
  SELECT t.* FROM tous t, p
  WHERE p.p IS NULL
     OR (jsonb_typeof(p.p -> 'passages' -> t.de) = 'array' AND (p.p -> 'passages' -> t.de) ? t.vers)
),
gardes AS (
  SELECT s.st ->> 'cle' AS cle, s.st, s.n
  FROM k, p, depart, jsonb_array_elements(k.statuts) WITH ORDINALITY AS s(st, n)
  WHERE p.p IS NULL
     OR s.st ->> 'cle' = 'en_traitement'
     OR s.st ->> 'cle' = depart.depart
     OR jsonb_typeof(p.p -> 'passages' -> (s.st ->> 'cle')) = 'array'
     OR EXISTS (SELECT 1 FROM lus l WHERE l.vers = s.st ->> 'cle')
),
finals AS (
  SELECT t.* FROM tous t
  WHERE t.de IN (SELECT cle FROM gardes)
    AND (
      EXISTS (SELECT 1 FROM lus l WHERE l.de = t.de AND l.vers = t.vers)
      OR (t.vers IN (SELECT cle FROM gardes) AND (t.vers = 'en_traitement' OR t.de = 'en_traitement'))
    )
)
SELECT jsonb_build_object(
  'naissance', jsonb_build_object(
    'validation', COALESCE((SELECT depart FROM depart), 'a_traiter'),
    'sinon', COALESCE((SELECT depart FROM depart), 'confirmee')
  ),
  'statuts', (SELECT jsonb_agg(st ORDER BY n) FROM gardes),
  'passages', COALESCE(
    (SELECT jsonb_agg(jsonb_build_object('de', de, 'vers', vers) ORDER BY n, m) FROM finals),
    '[]'::jsonb
  )
);
$$ LANGUAGE sql IMMUTABLE;

UPDATE "circuit_version" v
SET "definition" = (v."definition"::jsonb - 'parcours')
  || jsonb_build_object('workflow', cityresa_workflow_de(v."definition"::jsonb))
FROM "circuit" c
WHERE c."id" = v."circuit_id"
  AND c."objet" = 'reservation'
  AND jsonb_typeof(v."definition"::jsonb) = 'object'
  AND NOT (v."definition"::jsonb ? 'workflow');

DROP FUNCTION cityresa_workflow_de(jsonb);
