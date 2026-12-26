'use client'

import { chromeText } from '../lib/i18n'
import {
  getScriptAttributes,
  isLatinLanguage,
  languages,
  type Language,
} from '../lib/language'

interface WelcomeLanguageSelectorProps {
  disabled?: boolean
  onSelectLanguage: (language: Language) => void
  onPrefetchLanguage?: (language: Language) => void
}

export function WelcomeLanguageSelector({
  disabled = false,
  onSelectLanguage,
  onPrefetchLanguage,
}: WelcomeLanguageSelectorProps) {
  return (
    <div className="le-welcome-languages">
      <p className="le-welcome-language-heading">{chromeText('selectLanguage', 'en')}</p>
      <div className="le-welcome-language-list">
        {languages.map((entry) => {
          const script = isLatinLanguage(entry.code) ? 'latin' : 'arabic'
          const attrs = getScriptAttributes(entry.code)
          return (
            <button
              key={entry.code}
              type="button"
              className="le-welcome-language-btn"
              data-script={script}
              lang={attrs.lang}
              disabled={disabled}
              onPointerDown={() => onPrefetchLanguage?.(entry.code)}
              onClick={() => onSelectLanguage(entry.code)}
            >
              {entry.nativeName}
            </button>
          )
        })}
      </div>
    </div>
  )
}
