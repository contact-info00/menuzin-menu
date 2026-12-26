'use client'

import { getScriptAttributes, isLatinLanguage, type Language } from '../lib/language'

interface RestaurantHeaderProps {
  name: string
  logoUrl: string | null
  tagline?: string | null
  language: Language
}

export function RestaurantHeader({
  name,
  logoUrl,
  tagline,
  language,
}: RestaurantHeaderProps) {
  const script = isLatinLanguage(language) ? 'latin' : 'arabic'
  const attrs = getScriptAttributes(language)

  return (
    <header className="le-header">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="le-logo"
          src={logoUrl}
          alt=""
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      ) : null}
      {name ? (
        <h1
          className="le-restaurant-name"
          data-script={script}
          lang={attrs.lang}
          dir={attrs.dir}
        >
          {name}
        </h1>
      ) : null}
      {tagline ? (
        <p className="le-tagline" data-script={script} lang={attrs.lang} dir={attrs.dir}>
          {tagline}
        </p>
      ) : null}
      <div className="le-ornament" aria-hidden="true">
        <span className="le-ornament-line" />
        <span className="le-ornament-diamond" />
        <span className="le-ornament-line" />
      </div>
    </header>
  )
}
