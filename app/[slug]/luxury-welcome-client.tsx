'use client'

import { useCallback, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  LuxuryEditorialWelcome,
  RestaurantLogoLoader,
} from '@/templates/luxury-editorial'
import { mapWelcomeAppearance } from '@/templates/luxury-editorial/adapters/welcome-appearance'
import { defaultImageResolver } from '@/templates/luxury-editorial/lib/image-url'
import type { Language } from '@/templates/luxury-editorial/lib/language'
import type {
  MenuUiSettings,
  WelcomeRestaurantFields,
} from '@/templates/luxury-editorial/types/menu-types'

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
  const [pendingLanguage, setPendingLanguage] = useState<Language | null>(null)

  const uiSettings = useMemo(
    () => ({ headerLogoSize }) satisfies Pick<MenuUiSettings, 'headerLogoSize'>,
    [headerLogoSize]
  )

  const welcomeAppearance = useMemo(
    () => mapWelcomeAppearance(restaurant, null, defaultImageResolver, headerLogoSize),
    [headerLogoSize, restaurant]
  )

  const handleSelectLanguage = useCallback((language: Language) => {
    localStorage.setItem('language', language)
    setPendingLanguage(language)
  }, [])

  const handleTransitionComplete = useCallback(() => {
    if (!pendingLanguage) return
    router.push(`/${slug}/menu?lang=${pendingLanguage}`)
  }, [pendingLanguage, router, slug])

  return (
    <div data-public-template="luxury-editorial">
      <LuxuryEditorialWelcome
        restaurant={restaurant}
        theme={null}
        uiSettings={uiSettings}
        onSelectLanguage={handleSelectLanguage}
      />
      <RestaurantLogoLoader
        active={Boolean(pendingLanguage)}
        logoUrl={welcomeAppearance.logoUrl}
        background={welcomeAppearance.background}
        ready
        onComplete={handleTransitionComplete}
      />
    </div>
  )
}
