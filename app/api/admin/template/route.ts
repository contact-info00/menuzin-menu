import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import {
  requireAdminSession,
  SessionExpiredError,
  deleteAdminSession,
} from '@/lib/auth'
import { invalidateRestaurantCaches } from '@/lib/cache-invalidation'
import {
  MENU_TEMPLATES,
  isMenuTemplateId,
  parseMenuTemplateId,
} from '@/lib/menu-template'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

async function getSessionOrResponse() {
  try {
    return { session: await requireAdminSession() }
  } catch (sessionError) {
    if (sessionError instanceof SessionExpiredError) {
      await deleteAdminSession()
      return {
        response: NextResponse.json({ error: 'SESSION_EXPIRED' }, { status: 401 }),
      }
    }

    const message =
      sessionError instanceof Error ? sessionError.message : 'Unauthorized'
    if (message.includes('Unauthorized') || message.includes('No admin session')) {
      return {
        response: NextResponse.json(
          { error: 'UNAUTHORIZED', message },
          { status: 401 }
        ),
      }
    }
    if (message.includes('Restaurant not found')) {
      return {
        response: NextResponse.json(
          { error: 'SESSION_RESTAURANT_MISMATCH', message },
          { status: 403 }
        ),
      }
    }
    throw sessionError
  }
}

async function getSessionRestaurant(restaurantId: string, slugParam?: string | null) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: {
      id: true,
      slug: true,
      menuTemplateId: true,
    },
  })

  if (!restaurant) {
    return {
      response: NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      ),
    }
  }

  if (slugParam && restaurant.slug !== slugParam) {
    return {
      response: NextResponse.json(
        {
          error: 'SESSION_RESTAURANT_MISMATCH',
          message: 'Session restaurant does not match URL restaurant',
        },
        { status: 403 }
      ),
    }
  }

  return { restaurant }
}

export async function GET(request: NextRequest) {
  try {
    const sessionResult = await getSessionOrResponse()
    if ('response' in sessionResult) return sessionResult.response

    const { searchParams } = new URL(request.url)
    const restaurantResult = await getSessionRestaurant(
      sessionResult.session.restaurantId,
      searchParams.get('slug')
    )
    if ('response' in restaurantResult) return restaurantResult.response

    return NextResponse.json(
      {
        menuTemplateId: parseMenuTemplateId(
          restaurantResult.restaurant.menuTemplateId
        ),
        templates: MENU_TEMPLATES,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      }
    )
  } catch (error) {
    console.error('[TEMPLATE GET] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const sessionResult = await getSessionOrResponse()
    if ('response' in sessionResult) return sessionResult.response

    const body = await request.json()
    const restaurantResult = await getSessionRestaurant(
      sessionResult.session.restaurantId,
      typeof body?.slug === 'string' ? body.slug : null
    )
    if ('response' in restaurantResult) return restaurantResult.response

    if (!isMenuTemplateId(body?.menuTemplateId)) {
      return NextResponse.json(
        {
          error: 'INVALID_TEMPLATE',
          message: 'menuTemplateId must be classic or luxury-editorial',
        },
        { status: 400 }
      )
    }

    const updated = await prisma.restaurant.update({
      where: { id: sessionResult.session.restaurantId },
      data: { menuTemplateId: body.menuTemplateId },
      select: {
        slug: true,
        menuTemplateId: true,
      },
    })

    invalidateRestaurantCaches(
      sessionResult.session.restaurantId,
      updated.slug
    )

    return NextResponse.json({
      menuTemplateId: parseMenuTemplateId(updated.menuTemplateId),
      templates: MENU_TEMPLATES,
    })
  } catch (error) {
    console.error('[TEMPLATE PUT] Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
