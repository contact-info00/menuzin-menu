'use client'

import { useCallback, useEffect, useMemo } from 'react'
import { LuxuryEditorialWelcome } from '@/templates/luxury-editorial'
import { mapWelcomeAppearance } from '@/templates/luxury-editorial/adapters/welcome-appearance'
import { defaultImageResolver } from '@/templates/luxury-editorial/lib/image-url'
import type { Language } from '@/templates/luxury-editorial/lib/language'
import type {
  MenuUiSettings,
  WelcomeRestaurantFields,
} from '@/templates/luxury-editorial/types/menu-types'
import { useMenuLogoTransition } from '@/components/menu-logo-transition'
import { preloadMenuForNavigation } from '@/lib/preload-menu-client'
import { useRouter } from 'next/navigation'

const LUXURY_PUBLIC_BG = '#0E0E0D'

interface LuxuryWelcomeClientProps {
  slug: string
  restaurant: WelcomeRestaurantFields
  headerLogoSize: number
}

export function LuxuryWelcomeClient({
  slug,
  restaurant,
  headerLogoSize,
}: LuxuryWelcomeClientProps) {
  const router = useRouter()
  const { active, startTransition } = useMenuLogoTransition()

  const uiSettings = useMemo(
    () => ({ headerLogoSize }) satisfies Pick<MenuUiSettings, 'headerLogoSize'>,
    [headerLogoSize]
  )

  const welcomeAppearance = useMemo(
    () => mapWelcomeAppearance(restaurant, null, defaultImageResolver, headerLogoSize),
    [headerLogoSize, restaurant]
  )

  useEffect(() => {
    if (!welcomeAppearance.logoUrl) return
    const image = new Image()
    image.src = welcomeAppearance.logoUrl
  }, [welcomeAppearance.logoUrl])

  const handlePrefetchLanguage = useCallback(
    (language: Language) => {
      router.prefetch(`/${slug}/menu?lang=${language}`)
      void preloadMenuForNavigation(slug, language)
    },
    [router, slug]
  )

  const handleSelectLanguage = useCallback(
    (language: Language) => {
      if (active) return
      localStorage.setItem('language', language)
      startTransition({
        slug,
        lang: language,
        logoUrl: welcomeAppearance.logoUrl,
        appBg: LUXURY_PUBLIC_BG,
      })
    },
    [active, slug, startTransition, welcomeAppearance.logoUrl]
  )

  return (
    <div
      data-public-template="luxury-editorial"
      className="welcome-page-container"
    >
      <LuxuryEditorialWelcome
        restaurant={restaurant}
        theme={null}
        uiSettings={uiSettings}
        onSelectLanguage={handleSelectLanguage}
        onPrefetchLanguage={handlePrefetchLanguage}
      />
    </div>
  )
}
