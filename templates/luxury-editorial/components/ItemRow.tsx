'use client'

import { formatPrice } from '../lib/currency'
import { getLocalizedDescription, getLocalizedText } from '../lib/i18n'
import { getScriptAttributes, isLatinLanguage, type Language } from '../lib/language'
import type { MenuItem } from '../types/menu-types'

interface ItemRowProps {
  item: MenuItem
  language: Language
  currency: string
  hasImage: boolean
  onOpenImage: (item: MenuItem, trigger: HTMLElement) => void
}

export function ItemRow({
  item,
  language,
  currency,
  hasImage,
  onOpenImage,
}: ItemRowProps) {
  const script = isLatinLanguage(language) ? 'latin' : 'arabic'
  const attrs = getScriptAttributes(language)
  const name = getLocalizedText(item, language)
  const description = getLocalizedDescription(item, language)
  const price = formatPrice(item.price, currency)

  const content = (
    <>
      <div className="le-item-row">
        <h3
          className="le-item-name"
          data-script={script}
          lang={attrs.lang}
          dir={attrs.dir}
        >
          {name}
        </h3>
        <span className="le-item-price">{price}</span>
      </div>
      {description ? (
        <p
          className="le-item-description"
          data-script={script}
          lang={attrs.lang}
          dir={attrs.dir}
        >
          {description}
        </p>
      ) : null}
    </>
  )

  if (!hasImage) {
    return <article className="le-item">{content}</article>
  }

  return (
    <button
      type="button"
      className="le-item"
      data-has-image="true"
      onClick={(event) => onOpenImage(item, event.currentTarget)}
    >
      {content}
    </button>
  )
}
