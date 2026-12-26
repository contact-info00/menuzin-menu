'use client'

import { useEffect, useMemo, useState } from 'react'
import { appearanceToCssVars, mapAppearance } from './adapters/appearance'
import { mapWelcomeAppearance } from './adapters/welcome-appearance'
import { WelcomeContactLinks } from './components/WelcomeContactLinks'
import { WelcomeLanguageSelector } from './components/WelcomeLanguageSelector'
import { WelcomeRestaurantBranding } from './components/WelcomeRestaurantBranding'
import { WelcomeSocialLinks } from './components/WelcomeSocialLinks'
import { defaultImageResolver } from './lib/image-url'
import { getTemplateDirection } from './lib/language'
import type { MenuUiSettings } from './types/menu-types'
import type { LuxuryEditorialWelcomeProps } from './types/welcome-props'
import './styles/luxury-editorial.css'

const DEFAULT_UI_SETTINGS: MenuUiSettings = {
  sectionTitleSize: 22,
  categoryTitleSize: 16,
  itemNameSize: 18,
  itemDescriptionSize: 14,
  itemPriceSize: 16,
  headerLogoSize: 48,
  bottomNavSectionSize: 12,
  bottomNavCategorySize: 13,
  currency: 'IQD',
}

export function LuxuryEditorialWelcome({
  restaurant,
  theme = null,
  uiSettings = null,
  imageResolver = defaultImageResolver,
  language = 'en',
  onSelectLanguage,
  onPrefetchLanguage,
}: LuxuryEditorialWelcomeProps) {
  const [selecting, setSelecting] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  const appearance = useMemo(() => {
    const menuAppearance = mapAppearance(
      theme ?? null,
      { ...DEFAULT_UI_SETTINGS, ...uiSettings },
      null
    )
    const welcomeAppearance = mapWelcomeAppearance(
      restaurant,
      theme,
      imageResolver,
      uiSettings?.headerLogoSize ?? DEFAULT_UI_SETTINGS.headerLogoSize
    )
    return { menuAppearance, welcomeAppearance }
  }, [imageResolver, restaurant, theme, uiSettings])

  const cssVars = useMemo<Record<string, string>>(
    () => ({
      ...appearanceToCssVars(appearance.menuAppearance),
      '--le-bg': appearance.welcomeAppearance.background,
      '--le-header-logo-size': `${appearance.welcomeAppearance.logoSize}px`,
    }),
    [appearance]
  )

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(media.matches)
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const { welcomeAppearance } = appearance
  const showVideo =
    Boolean(welcomeAppearance.backgroundUrl) &&
    welcomeAppearance.backgroundIsVideo &&
    !reducedMotion
  const showImage =
    Boolean(welcomeAppearance.backgroundUrl) && !welcomeAppearance.backgroundIsVideo
  const showMediaFallbackImage =
    Boolean(welcomeAppearance.backgroundUrl) &&
    welcomeAppearance.backgroundIsVideo &&
    reducedMotion

  return (
    <div
      data-menu-template="luxury-editorial"
      className="le-welcome"
      dir={getTemplateDirection(language)}
      style={cssVars}
    >
      {showVideo ? (
        <video
          className="le-welcome-media"
          src={welcomeAppearance.backgroundUrl ?? undefined}
          muted
          playsInline
          autoPlay
          loop
          preload="auto"
        />
      ) : null}
      {showImage || showMediaFallbackImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="le-welcome-media"
          src={welcomeAppearance.backgroundUrl ?? ''}
          alt=""
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      ) : null}
      {welcomeAppearance.backgroundUrl ? (
        <div
          className="le-welcome-overlay"
          style={{
            backgroundColor: welcomeAppearance.overlayColor,
            opacity: welcomeAppearance.overlayOpacity,
          }}
        />
      ) : null}

      <div className="le-welcome-shell">
        <WelcomeRestaurantBranding
          restaurant={restaurant}
          logoUrl={welcomeAppearance.logoUrl}
          language={language}
        />
        <div className="le-ornament" aria-hidden="true">
          <span className="le-ornament-line" />
          <span className="le-ornament-diamond" />
          <span className="le-ornament-line" />
        </div>
        <div className="le-welcome-spacer" />
        <WelcomeLanguageSelector
          disabled={selecting}
          onPrefetchLanguage={onPrefetchLanguage}
          onSelectLanguage={(next) => {
            setSelecting(true)
            onSelectLanguage(next)
          }}
        />
        <div className="le-welcome-footer">
          <div className="le-welcome-separator" aria-hidden="true" />
          <div className="le-welcome-links">
            <WelcomeSocialLinks restaurant={restaurant} />
            <WelcomeContactLinks restaurant={restaurant} language={language} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default LuxuryEditorialWelcome
