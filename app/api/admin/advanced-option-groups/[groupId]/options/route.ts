export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminSession } from '@/lib/auth'
import { invalidateMenuDataCaches } from '@/lib/cache-invalidation'
import { parseOptionalPriceAdjustment } from '@/lib/advanced-options'
import { trimText } from '@/lib/manual-arabic-fields'

export async function POST(
  request: NextRequest,
  { params }: { params: { groupId: string } }
) {
  try {
    const session = await requireAdminSession()

    const group = await prisma.advancedOptionGroup.findUnique({
      where: { id: params.groupId },
      select: { id: true, restaurantId: true },
    })

    if (!group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 })
    }

    if (group.restaurantId !== session.restaurantId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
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

    const priceAdjustment = parseOptionalPriceAdjustment(body.priceAdjustment)
    if (body.priceAdjustment !== undefined && priceAdjustment === undefined) {
      return NextResponse.json(
        { error: 'priceAdjustment must be a number or null' },
        { status: 400 }
      )
    }

    const maxSort = await prisma.advancedOption.aggregate({
      where: { groupId: group.id },
      _max: { sortOrder: true },
    })

    const option = await prisma.advancedOption.create({
      data: {
        groupId: group.id,
        restaurantId: session.restaurantId,
        nameKu,
        nameEn,
        nameAr,
        priceAdjustment: priceAdjustment === undefined ? null : priceAdjustment,
        sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
        isActive: body.isActive === false ? false : true,
      },
    })

    invalidateMenuDataCaches(session.restaurantId)

    return NextResponse.json(option, { status: 201 })
  } catch (error) {
    console.error('Error creating advanced option:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
