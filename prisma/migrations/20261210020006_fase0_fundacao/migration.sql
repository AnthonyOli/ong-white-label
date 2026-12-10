-- DropIndex
DROP INDEX "users_email_key";

-- DropIndex
DROP INDEX "users_cpf_key";

-- AlterTable (rename preserva os dados já cadastrados)
ALTER TABLE "foster_home" RENAME COLUMN "stree" TO "street";

-- CreateIndex
CREATE UNIQUE INDEX "users_tenantId_cpf_key" ON "users"("tenantId", "cpf");
