'use client'

import { chromeText } from '../lib/i18n'
import { getScriptAttributes, isLatinLanguage, type Language } from '../lib/language'

interface UpperNavProps {
  language: Language
  allActive: boolean
  onAll: () => void
  onCategories: () => void
}

export function UpperNav({
  language,
  allActive,
  onAll,
  onCategories,
}: UpperNavProps) {
  const script = isLatinLanguage(language) ? 'latin' : 'arabic'
  const attrs = getScriptAttributes(language)

  return (
    <nav className="le-upper-nav" aria-label={chromeText('categories', language)}>
      <button
        type="button"
        className="le-upper-nav-btn"
        data-script={script}
        lang={attrs.lang}
        aria-pressed={allActive}
        onClick={onAll}
      >
        {chromeText('all', language)}
      </button>
      <span className="le-upper-nav-sep" aria-hidden="true">
        |
      </span>
      <button
        type="button"
        className="le-upper-nav-btn"
        data-script={script}
        lang={attrs.lang}
        onClick={onCategories}
      >
        {chromeText('categories', language)}
      </button>
    </nav>
  )
}
