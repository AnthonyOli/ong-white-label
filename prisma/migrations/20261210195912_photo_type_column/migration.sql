-- AlterTable
ALTER TABLE "photos" RENAME COLUMN "owner_type" TO "type";

-- RenameIndex
ALTER INDEX "photos_tenant_id_owner_type_idx" RENAME TO "photos_tenant_id_type_idx";
