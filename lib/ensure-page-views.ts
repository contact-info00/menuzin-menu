import { prisma } from '@/lib/prisma'

const globalForPageViews = globalThis as unknown as {
  pageViewTablePromise?: Promise<void>
}

async function createPageViewTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "PageView" (
      "id" TEXT NOT NULL,
      "restaurantId" TEXT NOT NULL,
      "page" TEXT NOT NULL,
      "day" DATE NOT NULL,
      "count" INTEGER NOT NULL DEFAULT 0,
      CONSTRAINT "PageView_pkey" PRIMARY KEY ("id")
    );
  `)
  await prisma.$executeRawUnsafe(
    'CREATE UNIQUE INDEX IF NOT EXISTS "PageView_restaurantId_page_day_key" ON "PageView"("restaurantId", "page", "day");'
  )
  await prisma.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS "PageView_restaurantId_day_idx" ON "PageView"("restaurantId", "day");'
  )
  try {
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "PageView"
        ADD CONSTRAINT "PageView_restaurantId_fkey"
        FOREIGN KEY ("restaurantId") REFERENCES "Restaurant"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    `)
  } catch {
    // Constraint already exists
  }
}

/** Creates the visit table if a deploy has not applied the migration yet. */
export function ensurePageViewTable(): Promise<void> {
  if (!globalForPageViews.pageViewTablePromise) {
    globalForPageViews.pageViewTablePromise = createPageViewTable().catch((error) => {
      globalForPageViews.pageViewTablePromise = undefined
      throw error
    })
  }
  return globalForPageViews.pageViewTablePromise
}
