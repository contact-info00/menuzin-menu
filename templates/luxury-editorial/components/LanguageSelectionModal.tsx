'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { chromeText } from '../lib/i18n'
import {
  getScriptAttributes,
  getTemplateDirection,
  isLatinLanguage,
  languages,
  type Language,
} from '../lib/language'

interface LanguageSelectionModalProps {
  open: boolean
  language: Language
  cssVars?: Record<string, string>
  onSelect: (language: Language) => void
  onClose: () => void
}

export function LanguageSelectionModal({
  open,
  language,
  cssVars,
  onSelect,
  onClose,
}: LanguageSelectionModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const [mounted, setMounted] = useState(false)
  const script = isLatinLanguage(language) ? 'latin' : 'arabic'
  const attrs = getScriptAttributes(language)
  const direction = getTemplateDirection(language)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!mounted || !open) return null

  return createPortal(
    <div
      data-menu-template="luxury-editorial"
      dir={direction}
      style={cssVars}
    >
      <div className="le-lang-backdrop" onClick={onClose} role="presentation">
        <div
          className="le-lang-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="le-language-title"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="le-sheet-header">
            <h2
              id="le-language-title"
              className="le-sheet-title"
              data-script={script}
              lang={attrs.lang}
            >
              {chromeText('selectLanguage', language)}
            </h2>
            <button
              ref={closeRef}
              type="button"
              className="le-icon-btn"
              aria-label={chromeText('close', language)}
              onClick={onClose}
            >
              ×
            </button>
          </div>
          {languages.map((entry) => (
            <button
              key={entry.code}
              type="button"
              className="le-lang-option"
              lang={entry.code === 'ku' ? 'ckb' : entry.code}
              aria-current={entry.code === language ? 'true' : undefined}
              onClick={() => onSelect(entry.code)}
            >
              <span>{entry.nativeName}</span>
              {entry.code === language ? (
                <span className="le-lang-indicator" aria-hidden="true" />
              ) : null}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  )
}
