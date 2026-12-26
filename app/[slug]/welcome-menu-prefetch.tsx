'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { languages } from '@/lib/i18n'
import { prefetchMenusForWelcome } from '@/lib/preload-menu-client'

interface WelcomeMenuPrefetchProps {
  slug: string
  template: 'classic' | 'luxury-editorial'
}

export function WelcomeMenuPrefetch({ slug, template }: WelcomeMenuPrefetchProps) {
  const router = useRouter()

  useEffect(() => {
    prefetchMenusForWelcome(slug, template)
    for (const language of languages) {
      router.prefetch(`/${slug}/menu?lang=${language.code}`)
    }
  }, [router, slug, template])

  return null
}
