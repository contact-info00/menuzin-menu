'use client'

import { chromeText, getLocalizedText } from '../lib/i18n'
import { getScriptAttributes, isLatinLanguage, type Language } from '../lib/language'
import type { MenuCategory, MenuItem } from '../types/menu-types'
import { ItemRow } from './ItemRow'

interface CategorySectionProps {
  category: MenuCategory
  items: MenuItem[]
  language: Language
  currency: string
  itemHasImage: (item: MenuItem) => boolean
  onOpenImage: (item: MenuItem, trigger: HTMLElement) => void
}

export function CategorySection({
  category,
  items,
  language,
  currency,
  itemHasImage,
  onOpenImage,
}: CategorySectionProps) {
  const script = isLatinLanguage(language) ? 'latin' : 'arabic'
  const attrs = getScriptAttributes(language)
  const name = getLocalizedText(category, language)

  return (
    <section
      className="le-category"
      id={`category-${category.id}`}
      aria-labelledby={`category-title-${category.id}`}
    >
      <div className="le-category-heading">
        <span className="le-category-line" aria-hidden="true" />
        <h2
          id={`category-title-${category.id}`}
          className="le-category-name"
          data-script={script}
          lang={attrs.lang}
          dir={attrs.dir}
        >
          {name}
        </h2>
        <span className="le-category-line" aria-hidden="true" />
      </div>
      {items.length === 0 ? (
        <p className="le-empty">{chromeText('emptyCategory', language)}</p>
      ) : (
        items.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            language={language}
            currency={currency}
            hasImage={itemHasImage(item)}
            onOpenImage={onOpenImage}
          />
        ))
      )}
    </section>
  )
}
