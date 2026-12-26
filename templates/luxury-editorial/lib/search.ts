import { getLocalizedText } from './i18n'
import type { Language } from './language'
import type { MenuItem } from '../types/menu-types'

/**
 * Existing search matches the localized item name only.
 * Descriptions are not searched.
 */
export function itemMatchesQuery(
  item: MenuItem,
  query: string,
  language: Language
): boolean {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return true
  const name = getLocalizedText(item, language).toLowerCase()
  return name.includes(normalized)
}

export function filterItemsByQuery(
  items: MenuItem[],
  query: string,
  language: Language
): MenuItem[] {
  const normalized = query.trim()
  if (!normalized) {
    return items.filter((item) => item.isActive)
  }
  return items.filter(
    (item) => item.isActive && itemMatchesQuery(item, normalized, language)
  )
}
