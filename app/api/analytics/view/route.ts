export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ensurePageViewTable } from '@/lib/ensure-page-views'

const PAGES = new Set(['welcome', 'menu', 'feedback'])

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    const slug = typeof body?.slug === 'string' ? body.slug.trim() : ''
    const page = typeof body?.page === 'string' ? body.page : ''

    if (!slug || !PAGES.has(page)) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { slug },
      select: { id: true },
    })

    if (!restaurant) {
      return NextResponse.json({ ok: false }, { status: 404 })
    }

    await ensurePageViewTable()

    const day = new Date()
    day.setUTCHours(0, 0, 0, 0)

    await prisma.pageView.upsert({
      where: {
        restaurantId_page_day: {
          restaurantId: restaurant.id,
          page,
          day,
        },
      },
      create: {
        restaurantId: restaurant.id,
        page,
        day,
        count: 1,
      },
      update: {
        count: { increment: 1 },
      },
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Error recording page view:', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
