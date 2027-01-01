-- Le statut d'attente de paiement s'appelait « signee ». Depuis que le parcours d'un circuit peut
-- se passer de signature, un dossier y entre aussi sans avoir rien signé : il devient « a_regler ».
UPDATE "reservation" SET "status" = 'a_regler' WHERE "status" = 'signee';

-- Les parcours enregistrés dans les versions de circuit nomment les statuts.
UPDATE "circuit_version"
SET "definition" = replace("definition"::text, '"signee"', '"a_regler"')::jsonb
WHERE "definition"::text LIKE '%"signee"%';
