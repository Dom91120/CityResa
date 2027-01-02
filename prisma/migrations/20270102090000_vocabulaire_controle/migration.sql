-- Vocabulaire (lot 7) : une relecture, un avis ou un visa de circuit s'appelle un « contrôle » ;
-- « étape » ne désigne plus qu'une position sur la frise. Textes déjà enregistrés.
UPDATE "email_template"
SET "body" = replace("body", 'Votre réponse à l''étape <strong>', 'Votre réponse au contrôle <strong>')
WHERE "key" = 'etape_relance';

UPDATE "reservation_history" SET "action" = 'Contrôle en retard relancé' WHERE "action" = 'Étape en retard relancée';
UPDATE "subvention_history" SET "action" = 'Contrôle en retard relancé' WHERE "action" = 'Étape en retard relancée';
