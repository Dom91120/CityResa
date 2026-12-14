-- Une régie par service : le numéro client PayFiP se porte sur le service du dossier, et chaque
-- tentative garde celui à qui elle a été adressée.
ALTER TABLE "service" ADD COLUMN "payfip_numcli" VARCHAR(6);
ALTER TABLE "paiement_en_ligne" ADD COLUMN "numcli" VARCHAR(6);
-- Le numéro unique des Paramètres n'a plus cours.
DELETE FROM "app_config" WHERE "key" = 'PAYFIP_NUMCLI';
