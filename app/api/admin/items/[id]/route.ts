export const dynamic = "force-dynamic"
export const runtime = 'nodejs'


import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminSession } from '@/lib/auth'
import { invalidateMenuDataCaches } from '@/lib/cache-invalidation'
import { optionalDescription, trimText } from '@/lib/manual-arabic-fields'
import { resolveItemArabicForUpdate } from '@/lib/item-arabic-translation'
import { Prisma } from '@prisma/client'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAdminSession()

    const existingItem = await prisma.item.findUnique({
      where: { id: params.id },
      select: {
        restaurantId: true,
        nameKu: true,
        nameEn: true,
        nameAr: true,
        descriptionKu: true,
        descriptionEn: true,
        descriptionAr: true,
        nameArManual: true,
        descriptionArManual: true,
        price: true,
        sortOrder: true,
        isActive: true,
        imageMediaId: true,
        imageR2Key: true,
        imageR2Url: true,
      },
    })

    if (!existingItem) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    }

    if (existingItem.restaurantId !== session.restaurantId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await request.json()
    const data: Prisma.ItemUpdateInput = {}

    if (body.nameKu !== undefined) {
      const nameKu = trimText(body.nameKu)
      if (!nameKu) {
        return NextResponse.json({ error: 'nameKu is required' }, { status: 400 })
      }
      data.nameKu = nameKu
    }
    if (body.nameEn !== undefined) {
      const nameEn = trimText(body.nameEn)
      if (!nameEn) {
        return NextResponse.json({ error: 'nameEn is required' }, { status: 400 })
      }
      data.nameEn = nameEn
    }
    if (body.nameAr !== undefined) {
      const nameAr = trimText(body.nameAr)
      if (nameAr) {
        data.nameAr = nameAr
      }
    }

    const descriptionKu = optionalDescription(body.descriptionKu)
    if (descriptionKu !== undefined) data.descriptionKu = descriptionKu
    const descriptionEn = optionalDescription(body.descriptionEn)
    if (descriptionEn !== undefined) data.descriptionEn = descriptionEn
    const arabic = await resolveItemArabicForUpdate({
      existing: {
        nameEn: existingItem.nameEn,
        nameAr: existingItem.nameAr,
        descriptionEn: existingItem.descriptionEn,
        descriptionAr: existingItem.descriptionAr,
        nameArManual: existingItem.nameArManual,
        descriptionArManual: existingItem.descriptionArManual,
      },
      body,
    })
    if (arabic.nameAr !== undefined) data.nameAr = arabic.nameAr
    if (arabic.descriptionAr !== undefined) data.descriptionAr = arabic.descriptionAr
    if (arabic.nameArManual !== undefined) data.nameArManual = arabic.nameArManual
    if (arabic.descriptionArManual !== undefined) data.descriptionArManual = arabic.descriptionArManual

    if (typeof body.price === 'number' && Number.isFinite(body.price)) {
      data.price = body.price
    }
    if (typeof body.sortOrder === 'number') data.sortOrder = body.sortOrder
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive
    if (body.imageMediaId !== undefined) {
      data.image =
        body.imageMediaId === null || body.imageMediaId === ''
          ? { disconnect: true }
          : { connect: { id: String(body.imageMediaId) } }
    }
    if (body.imageR2Key !== undefined) {
      data.imageR2Key = body.imageR2Key === null ? null : String(body.imageR2Key)
    }
    if (body.imageR2Url !== undefined) {
      data.imageR2Url = body.imageR2Url === null ? null : String(body.imageR2Url)
    }

    const item = await prisma.item.update({
      where: { id: params.id },
      data,
    })

    invalidateMenuDataCaches(session.restaurantId)

    return NextResponse.json({
      ...item,
      ...(arabic.translationWarning ? { translationWarning: arabic.translationWarning } : {}),
    })
  } catch (error) {
    console.error('Error updating item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAdminSession()

    const existingItem = await prisma.item.findUnique({
      where: { id: params.id },
      select: { restaurantId: true },
    })

    if (!existingItem) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 })
    }

    if (existingItem.restaurantId !== session.restaurantId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await prisma.item.delete({
      where: { id: params.id },
    })

    invalidateMenuDataCaches(session.restaurantId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
