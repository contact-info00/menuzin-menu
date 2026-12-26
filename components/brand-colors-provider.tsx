'use client'

import { useEffect } from 'react'
import { fetchPublicRestaurant } from '@/lib/restaurant-client'

function applyBlackFallback() {
  document.documentElement.style.setProperty('--app-bg', '#000000')
  document.body.style.backgroundColor = '#000000'
  document.documentElement.style.backgroundColor = '#000000'
}

export function BrandColorsProvider() {
  useEffect(() => {
    const pathname = window.location.pathname
    const slugMatch = pathname.match(/^\/([^\/]+)/)
    const slug = slugMatch ? slugMatch[1] : null

    if (
      document.documentElement.getAttribute('data-public-template') === 'luxury-editorial' ||
      document.querySelector('[data-public-template="luxury-editorial"]')
    ) {
      return
    }

    if (!slug || slug === 'super-admin' || slug === 'admin' || pathname.startsWith('/super-admin')) {
      applyBlackFallback()
      return
    }

    const fetchBrandColors = async (retryCount = 0) => {
      const data = await fetchPublicRestaurant(slug)

      if (!data) {
        if (retryCount < 1) {
          setTimeout(() => fetchBrandColors(retryCount + 1), 500)
        }
        return
      }

      if (data.brandColors) {
        Object.entries(data.brandColors).forEach(([key, value]) => {
          const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase()
          document.documentElement.style.setProperty(`--${cssKey}`, String(value))
        })
      }
    }
    void fetchBrandColors()
  }, [])

  return null
}
