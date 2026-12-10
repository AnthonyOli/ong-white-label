-- CreateEnum
CREATE TYPE "AnimalStatus" AS ENUM ('AVAILABLE', 'ADOPTED', 'IN_FOSTER');

-- AlterTable
ALTER TABLE "animals" ADD COLUMN     "health_notes" TEXT,
ADD COLUMN     "neutered" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "photos" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "status" "AnimalStatus" NOT NULL DEFAULT 'AVAILABLE',
ADD COLUMN     "vaccinated" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "animals_tenant_id_status_idx" ON "animals"("tenant_id", "status");

-- CreateIndex
CREATE INDEX "animals_tenant_id_specie_idx" ON "animals"("tenant_id", "specie");
