-- CreateEnum
CREATE TYPE "PhotoOwnerType" AS ENUM ('ANIMAL');

-- CreateTable
CREATE TABLE "photos" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "owner_type" "PhotoOwnerType" NOT NULL DEFAULT 'ANIMAL',
    "animal_id" TEXT,
    "key" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "content_type" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "photos_key_key" ON "photos"("key");

-- CreateIndex
CREATE INDEX "photos_tenant_id_owner_type_idx" ON "photos"("tenant_id", "owner_type");

-- CreateIndex
CREATE INDEX "photos_animal_id_idx" ON "photos"("animal_id");

-- AddForeignKey
ALTER TABLE "photos" ADD CONSTRAINT "photos_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "photos" ADD CONSTRAINT "photos_animal_id_fkey" FOREIGN KEY ("animal_id") REFERENCES "animals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- BackfillPhotos: keep existing animal photo URLs visible instead of dropping them
INSERT INTO "photos" ("id", "tenant_id", "owner_type", "animal_id", "key", "url", "created_at", "updated_at")
SELECT gen_random_uuid()::text, "tenant_id", 'ANIMAL', "id",
       regexp_replace(photo_url, '^https://[^/]+/', ''),
       photo_url, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "animals" CROSS JOIN LATERAL unnest("photos") AS photo_url
WHERE "photos" <> '{}'
ON CONFLICT ("key") DO NOTHING;

-- AlterTable
ALTER TABLE "animals" DROP COLUMN "photos";
