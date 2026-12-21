-- Track whether section/category Arabic names are still auto-managed or were edited by an admin.
-- Existing rows default to manual so later English edits do not overwrite saved Arabic.
ALTER TABLE "Section" ADD COLUMN IF NOT EXISTS "nameArManual" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Category" ADD COLUMN IF NOT EXISTS "nameArManual" BOOLEAN NOT NULL DEFAULT true;
