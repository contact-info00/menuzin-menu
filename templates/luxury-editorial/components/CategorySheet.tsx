'use client'

import { useEffect, useRef } from 'react'
import { chromeText, getLocalizedText } from '../lib/i18n'
import { getScriptAttributes, isLatinLanguage, type Language } from '../lib/language'
import type { MenuCategory } from '../types/menu-types'

interface CategorySheetProps {
  open: boolean
  categories: MenuCategory[]
  activeCategoryId: string | null
  language: Language
  onSelect: (categoryId: string) => void
  onClose: () => void
}

export function CategorySheet({
  open,
  categories,
  activeCategoryId,
  language,
  onSelect,
  onClose,
}: CategorySheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const script = isLatinLanguage(language) ? 'latin' : 'arabic'
  const attrs = getScriptAttributes(language)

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

  if (!open) return null

  return (
    <div
      className="le-sheet-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={sheetRef}
        className="le-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="le-category-sheet-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="le-sheet-header">
          <h2
            id="le-category-sheet-title"
            className="le-sheet-title"
            data-script={script}
            lang={attrs.lang}
          >
            {chromeText('categoriesTitle', language)}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="le-icon-btn"
            aria-label={chromeText('closeCategories', language)}
            onClick={onClose}
          >
            ×
          </button>
        </div>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            className="le-sheet-item"
            data-script={script}
            lang={attrs.lang}
            aria-current={category.id === activeCategoryId ? 'true' : undefined}
            onClick={() => onSelect(category.id)}
          >
            {getLocalizedText(category, language)}
          </button>
        ))}
      </div>
    </div>
  )
}
