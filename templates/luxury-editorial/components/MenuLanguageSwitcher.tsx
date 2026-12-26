'use client'

import { useState } from 'react'
import { chromeText } from '../lib/i18n'
import type { Language } from '../lib/language'
import { LanguageSelectionModal } from './LanguageSelectionModal'

interface MenuLanguageSwitcherProps {
  language: Language
  cssVars?: Record<string, string>
  onChangeLanguage: (language: Language) => void
}

export function MenuLanguageSwitcher({
  language,
  cssVars,
  onChangeLanguage,
}: MenuLanguageSwitcherProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className="le-globe-btn"
        aria-label={chromeText('language', language)}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <svg
          className="le-globe-icon"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      </button>
      <LanguageSelectionModal
        open={open}
        language={language}
        cssVars={cssVars}
        onSelect={(next) => {
          onChangeLanguage(next)
          setOpen(false)
        }}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
