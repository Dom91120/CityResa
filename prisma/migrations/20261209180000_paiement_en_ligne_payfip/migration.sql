-- Paiement en ligne PayFiP (web service) : une ligne par tentative, close à la vérification.
CREATE TABLE "paiement_en_ligne" (
    "id" SERIAL NOT NULL,
    "facture_id" INTEGER NOT NULL,
    "id_op" VARCHAR(64) NOT NULL,
    "refdet" VARCHAR(30) NOT NULL,
    "exer" INTEGER NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "mel" VARCHAR(160) NOT NULL,
    "saisie" VARCHAR(1) NOT NULL,
    "simulateur" BOOLEAN NOT NULL DEFAULT false,
    "simule" VARCHAR(1),
    "status" VARCHAR(14) NOT NULL DEFAULT 'cree',
    "resultrans" VARCHAR(1),
    "numauto" VARCHAR(20),
    "transaction_at" TIMESTAMPTZ,
    "erreur" VARCHAR(300),
    "paiement_id" INTEGER,
    "user_id" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verified_at" TIMESTAMPTZ,

    CONSTRAINT "paiement_en_ligne_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "paiement_en_ligne_id_op_key" ON "paiement_en_ligne"("id_op");
CREATE UNIQUE INDEX "paiement_en_ligne_paiement_id_key" ON "paiement_en_ligne"("paiement_id");
CREATE INDEX "paiement_en_ligne_facture_id_idx" ON "paiement_en_ligne"("facture_id");
CREATE INDEX "paiement_en_ligne_status_idx" ON "paiement_en_ligne"("status");

ALTER TABLE "paiement_en_ligne" ADD CONSTRAINT "paiement_en_ligne_facture_id_fkey" FOREIGN KEY ("facture_id") REFERENCES "facture"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "paiement_en_ligne" ADD CONSTRAINT "paiement_en_ligne_paiement_id_fkey" FOREIGN KEY ("paiement_id") REFERENCES "paiement"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "paiement_en_ligne" ADD CONSTRAINT "paiement_en_ligne_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
