-- Track whether item Arabic text is still auto-managed or was edited by an admin.
-- Existing rows default to manual so later English edits do not overwrite saved Arabic.
ALTER TABLE "Item" ADD COLUMN IF NOT EXISTS "nameArManual" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Item" ADD COLUMN IF NOT EXISTS "descriptionArManual" BOOLEAN NOT NULL DEFAULT true;
