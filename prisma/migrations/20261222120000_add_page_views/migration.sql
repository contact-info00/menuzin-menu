CREATE TABLE IF NOT EXISTS "PageView" (
    "id" TEXT NOT NULL,
    "restaurantId" TEXT NOT NULL,
    "page" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "PageView_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PageView_restaurantId_page_day_key" ON "PageView"("restaurantId", "page", "day");
CREATE INDEX IF NOT EXISTS "PageView_restaurantId_day_idx" ON "PageView"("restaurantId", "day");

DO $$ BEGIN
    ALTER TABLE "PageView"
        ADD CONSTRAINT "PageView_restaurantId_fkey"
        FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;
