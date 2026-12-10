-- CreateEnum
CREATE TYPE "PhotoSubtype" AS ENUM ('PROFILE', 'BANNER', 'GALLERY');

-- AlterTable
ALTER TABLE "photos" ADD COLUMN "subtype" "PhotoSubtype" NOT NULL DEFAULT 'GALLERY';
