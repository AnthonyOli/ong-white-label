-- CreateTable
CREATE TABLE "campaign_animals" (
    "tenant_id" TEXT NOT NULL,
    "campaign_id" TEXT NOT NULL,
    "animal_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "campaign_animals_pkey" PRIMARY KEY ("campaign_id", "animal_id")
);

-- CreateIndex
CREATE INDEX "campaign_animals_tenant_id_campaign_id_idx" ON "campaign_animals"("tenant_id", "campaign_id");

-- AddForeignKey
ALTER TABLE "campaign_animals" ADD CONSTRAINT "campaign_animals_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_animals" ADD CONSTRAINT "campaign_animals_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_animals" ADD CONSTRAINT "campaign_animals_animal_id_fkey" FOREIGN KEY ("animal_id") REFERENCES "animals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
