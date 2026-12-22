export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminSession } from '@/lib/auth'
import { ensurePageViewTable } from '@/lib/ensure-page-views'

function startOfUtcDay(date: Date) {
  const day = new Date(date)
  day.setUTCHours(0, 0, 0, 0)
  return day
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

function sumSince(rows: { day: Date; count: number }[], since: Date) {
  const sinceKey = dayKey(since)
  return rows.reduce((total, row) => (dayKey(row.day) >= sinceKey ? total + row.count : total), 0)
}

function totalsFor(rows: { day: Date; count: number }[], today: Date, last7: Date, last30: Date) {
  return {
    today: sumSince(rows, today),
    last7Days: sumSince(rows, last7),
    last30Days: sumSince(rows, last30),
    allTime: rows.reduce((total, row) => total + row.count, 0),
  }
}

function rate(part: number, whole: number) {
  if (whole <= 0) return 0
  return Math.round((part / whole) * 1000) / 10
}

export async function GET() {
  try {
    const session = await requireAdminSession()
    const restaurantId = session.restaurantId
    const today = startOfUtcDay(new Date())
    const last7 = new Date(today)
    last7.setUTCDate(last7.getUTCDate() - 6)
    const last14 = new Date(today)
    last14.setUTCDate(last14.getUTCDate() - 13)
    const last30 = new Date(today)
    last30.setUTCDate(last30.getUTCDate() - 29)

    await ensurePageViewTable()

    const [views, feedbacks, sections, categories, activeItems, inactiveItems] = await Promise.all([
      prisma.pageView.findMany({
        where: { restaurantId },
        select: { page: true, day: true, count: true },
      }),
      prisma.feedback.findMany({
        where: { restaurantId },
        select: {
          staffRating: true,
          serviceRating: true,
          hygieneRating: true,
          comment: true,
          createdAt: true,
        },
      }),
      prisma.section.count({ where: { restaurantId, isActive: true } }),
      prisma.category.count({ where: { restaurantId, isActive: true } }),
      prisma.item.count({ where: { restaurantId, isActive: true } }),
      prisma.item.count({ where: { restaurantId, isActive: false } }),
    ])

    const byPage = (page: string) => views.filter((view) => view.page === page)
    const welcome = byPage('welcome')
    const menu = byPage('menu')
    const feedbackPage = byPage('feedback')

    const dailyLinkOpens = Array.from({ length: 14 }, (_, index) => {
      const day = new Date(last14)
      day.setUTCDate(last14.getUTCDate() + index)
      const key = dayKey(day)
      const count = welcome.find((view) => dayKey(view.day) === key)?.count || 0
      return { date: day.toISOString().slice(0, 10), count }
    })

    const recentFeedback = feedbacks.filter((feedback) => feedback.createdAt >= last30)
    const average = (items: typeof feedbacks, pick: (item: (typeof feedbacks)[number]) => number) => {
      if (items.length === 0) return 0
      const total = items.reduce((sum, item) => sum + pick(item), 0)
      return Math.round((total / items.length) * 10) / 10
    }

    const linkOpens = totalsFor(welcome, today, last7, last30)
    const menuOpens = totalsFor(menu, today, last7, last30)
    const feedbackOpens = totalsFor(feedbackPage, today, last7, last30)

    return NextResponse.json({
      linkOpens,
      menuOpens,
      feedbackOpens,
      funnel: {
        menuFromLink: rate(menuOpens.allTime, linkOpens.allTime),
        feedbackFromMenu: rate(feedbackOpens.allTime, menuOpens.allTime),
        submittedFromFeedbackPage: rate(feedbacks.length, feedbackOpens.allTime),
      },
      dailyLinkOpens,
      feedback: {
        total: feedbacks.length,
        last30Days: recentFeedback.length,
        averageStaff: average(feedbacks, (item) => item.staffRating),
        averageService: average(feedbacks, (item) => item.serviceRating),
        averageHygiene: average(feedbacks, (item) => item.hygieneRating),
        withComment: feedbacks.filter((item) => item.comment && item.comment.trim()).length,
      },
      menu: {
        sections,
        categories,
        activeItems,
        inactiveItems,
      },
    })
  } catch (error) {
    console.error('Error loading statistics:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
