-- Avoir d'annulation : la facture annulée, le motif, ce qui revient à l'usager.
ALTER TABLE "facture" ADD COLUMN "origine_id" INTEGER,
ADD COLUMN "motif" VARCHAR(300),
ADD COLUMN "remboursement" DOUBLE PRECISION;

CREATE UNIQUE INDEX "facture_origine_id_key" ON "facture"("origine_id");

ALTER TABLE "facture" ADD CONSTRAINT "facture_origine_id_fkey" FOREIGN KEY ("origine_id") REFERENCES "facture"("id") ON DELETE SET NULL ON UPDATE CASCADE;
