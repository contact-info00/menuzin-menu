'use client'

import { forwardRef } from 'react'
import { chromeText } from '../lib/i18n'
import { getScriptAttributes, isLatinLanguage, type Language } from '../lib/language'

interface SearchFieldProps {
  language: Language
  value: string
  onChange: (value: string) => void
}

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  function SearchField({ language, value, onChange }, ref) {
    const script = isLatinLanguage(language) ? 'latin' : 'arabic'
    const attrs = getScriptAttributes(language)

    return (
      <div className="le-search-wrap">
        <svg
          className="le-search-icon"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M16 16.5L20.5 21"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
        <input
          ref={ref}
          className="le-search"
          data-script={script}
          lang={attrs.lang}
          dir={attrs.dir}
          type="search"
          value={value}
          placeholder={chromeText('searchPlaceholder', language)}
          aria-label={chromeText('searchPlaceholder', language)}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          enterKeyHint="search"
        />
        {value ? (
          <button
            type="button"
            className="le-search-clear"
            aria-label={chromeText('clearSearch', language)}
            onClick={() => onChange('')}
          >
            ×
          </button>
        ) : null}
      </div>
    )
  }
)
