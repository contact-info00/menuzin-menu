'use client'

import { useEffect } from 'react'

type TrackedPage = 'welcome' | 'menu' | 'feedback'

export function TrackPageView({ slug, page }: { slug: string; page: TrackedPage }) {
  useEffect(() => {
    if (!slug) return

    const key = `page-view:${slug}:${page}`
    const now = Date.now()
    try {
      const last = Number(sessionStorage.getItem(key) || 0)
      if (now - last < 1500) return
      sessionStorage.setItem(key, String(now))
    } catch {
      // sessionStorage can be unavailable; still record the visit
    }

    void fetch('/api/analytics/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, page }),
      keepalive: true,
    }).catch(() => {
      // Visit tracking should never interrupt the customer page
    })
  }, [slug, page])

  return null
}
