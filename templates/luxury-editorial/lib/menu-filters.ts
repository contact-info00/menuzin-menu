import type {
  MenuCategory,
  MenuItem,
  MenuSection,
} from '../types/menu-types'

export function sortByOrder<T extends { sortOrder: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.sortOrder - b.sortOrder)
}

export function getActiveSections(sections: MenuSection[]): MenuSection[] {
  return sortByOrder(sections.filter((section) => section.isActive)).map(
    (section) => ({
      ...section,
      categories: getActiveCategories(section.categories),
    })
  )
}

export function getActiveCategories(categories: MenuCategory[]): MenuCategory[] {
  return sortByOrder(categories.filter((category) => category.isActive))
}

export function getActiveItems(items: MenuItem[]): MenuItem[] {
  return sortByOrder(items.filter((item) => item.isActive))
}

export function pickDefaultSection(
  sections: MenuSection[]
): MenuSection | null {
  return getActiveSections(sections)[0] ?? null
}

export function pickDefaultCategory(
  section: MenuSection | null
): MenuCategory | null {
  if (!section) return null
  return getActiveCategories(section.categories)[0] ?? null
}

export function itemsForCategory(
  categoryId: string,
  itemsByCategoryId: Record<string, MenuItem[]>,
  fallbackItems: MenuItem[]
): MenuItem[] {
  const grouped = itemsByCategoryId[categoryId]
  if (grouped) {
    return getActiveItems(grouped)
  }
  return getActiveItems(
    fallbackItems.filter((item) => item.categoryId === categoryId)
  )
}

export function groupItemsByCategory(
  items: MenuItem[]
): Record<string, MenuItem[]> {
  const grouped: Record<string, MenuItem[]> = {}
  for (const item of items) {
    if (!item.categoryId || !item.isActive) continue
    if (!grouped[item.categoryId]) {
      grouped[item.categoryId] = []
    }
    grouped[item.categoryId].push(item)
  }
  for (const categoryId of Object.keys(grouped)) {
    grouped[categoryId] = sortByOrder(grouped[categoryId])
  }
  return grouped
}

export function sectionItemIds(section: MenuSection): Set<string> {
  return new Set(getActiveCategories(section.categories).map((category) => category.id))
}
