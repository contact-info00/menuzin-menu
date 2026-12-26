'use client'

import { useState } from 'react'
import { getLocalizedText } from '../lib/i18n'
import {
  getScriptAttributes,
  isLatinLanguage,
  type Language,
} from '../lib/language'
import type { WelcomeRestaurantFields } from '../types/menu-types'

interface WelcomeRestaurantBrandingProps {
  restaurant: WelcomeRestaurantFields
  logoUrl: string | null
  language?: Language
}

export function WelcomeRestaurantBranding({
  restaurant,
  logoUrl,
  language = 'en',
}: WelcomeRestaurantBrandingProps) {
  const [logoFailed, setLogoFailed] = useState(false)
  const name = getLocalizedText(restaurant, language)
  const script = isLatinLanguage(language) ? 'latin' : 'arabic'
  const attrs = getScriptAttributes(language)
  const showLogo = Boolean(logoUrl) && !logoFailed
  const tagline = restaurant.welcomeTextEn?.trim() || null

  return (
    <div className="le-welcome-branding">
      {showLogo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="le-welcome-logo"
          src={logoUrl ?? ''}
          alt=""
          onError={() => setLogoFailed(true)}
        />
      ) : null}
      {name ? (
        <h1
          className="le-welcome-name"
          data-script={script}
          lang={attrs.lang}
          dir={attrs.dir}
        >
          {name}
        </h1>
      ) : null}
      {tagline ? <p className="le-welcome-tagline">{tagline}</p> : null}
    </div>
  )
}
