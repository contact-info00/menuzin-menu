export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminSession } from '@/lib/auth'
import { invalidateMenuDataCaches } from '@/lib/cache-invalidation'
import { findOwnedItem } from '@/lib/advanced-options-server'
import { isAdvancedSelectionMode } from '@/lib/advanced-options'
import { trimText } from '@/lib/manual-arabic-fields'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAdminSession()
    const item = await findOwnedItem(params.id, session.restaurantId)

    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    }

    const body = await request.json()
    const nameKu = trimText(body.nameKu)
    const nameEn = trimText(body.nameEn)
    const nameAr = trimText(body.nameAr)

    if (!nameKu || !nameEn || !nameAr) {
      return NextResponse.json(
        { error: 'nameKu, nameEn, and nameAr are required' },
        { status: 400 }
      )
    }

    const selectionMode = isAdvancedSelectionMode(body.selectionMode)
      ? body.selectionMode
      : 'single'

    const maxSort = await prisma.advancedOptionGroup.aggregate({
      where: { itemId: item.id },
      _max: { sortOrder: true },
    })

    const group = await prisma.advancedOptionGroup.create({
      data: {
        itemId: item.id,
        restaurantId: session.restaurantId,
        nameKu,
        nameEn,
        nameAr,
        selectionMode,
        sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
        isActive: body.isActive === false ? false : true,
      },
      include: {
        options: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    })

    invalidateMenuDataCaches(session.restaurantId)

    return NextResponse.json(group, { status: 201 })
  } catch (error) {
    console.error('Error creating advanced option group:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
