-- La redevance et la caution des associations se règlent désormais à part pour celles de la commune et pour les
-- associations extérieures. Une base déjà réglée garde son comportement : le réglage des
-- associations extérieures reprend celui qui valait jusque-là pour toutes.
INSERT INTO "app_config" ("key", "value", "is_secret")
SELECT replace("key", 'ASSOCIATIONS_', 'ASSOCIATIONS_EXT_'), "value", false
FROM "app_config"
WHERE "key" IN (
  'ASSOCIATIONS_PAIENT_SALLE', 'ASSOCIATIONS_PAIENT_SPORT',
  'ASSOCIATIONS_CAUTION_SALLE', 'ASSOCIATIONS_CAUTION_SPORT'
)
ON CONFLICT ("key") DO NOTHING;
