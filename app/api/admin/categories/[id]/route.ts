export const dynamic = "force-dynamic"
export const runtime = 'nodejs'


import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminSession } from '@/lib/auth'
import { invalidateMenuDataCaches } from '@/lib/cache-invalidation'
import { trimText } from '@/lib/manual-arabic-fields'
import { resolveNamedArabicForUpdate } from '@/lib/named-arabic-translation'
import { Prisma } from '@prisma/client'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAdminSession()

    const existingCategory = await prisma.category.findUnique({
      where: { id: params.id },
      select: {
        restaurantId: true,
        nameKu: true,
        nameEn: true,
        nameAr: true,
        nameArManual: true,
        sortOrder: true,
        isActive: true,
        imageMediaId: true,
        imageR2Key: true,
        imageR2Url: true,
      },
    })

    if (!existingCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    if (existingCategory.restaurantId !== session.restaurantId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const body = await request.json()
    const data: Prisma.CategoryUpdateInput = {}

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
    const arabic = await resolveNamedArabicForUpdate({
      existing: {
        nameEn: existingCategory.nameEn,
        nameAr: existingCategory.nameAr,
        nameArManual: existingCategory.nameArManual,
      },
      body,
      entityNoun: 'category',
    })
    if (arabic.nameAr !== undefined) data.nameAr = arabic.nameAr
    if (arabic.nameArManual !== undefined) data.nameArManual = arabic.nameArManual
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

    const category = await prisma.category.update({
      where: { id: params.id },
      data,
    })

    invalidateMenuDataCaches(session.restaurantId)

    return NextResponse.json({
      ...category,
      ...(arabic.translationWarning ? { translationWarning: arabic.translationWarning } : {}),
    })
  } catch (error) {
    console.error('Error updating category:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAdminSession()

    const existingCategory = await prisma.category.findUnique({
      where: { id: params.id },
      select: { restaurantId: true },
    })

    if (!existingCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    if (existingCategory.restaurantId !== session.restaurantId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await prisma.item.deleteMany({
      where: { 
        categoryId: params.id,
        restaurantId: session.restaurantId,
      },
    })

    await prisma.category.delete({
      where: { id: params.id },
    })

    invalidateMenuDataCaches(session.restaurantId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting category:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}



