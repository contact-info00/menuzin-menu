-- AlterTable
ALTER TABLE "Restaurant" ADD COLUMN IF NOT EXISTS "menuTemplateId" TEXT NOT NULL DEFAULT 'classic';
