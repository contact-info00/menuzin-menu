import type { MenuTheme, MenuUiSettings } from '../types/menu-types'

export const LUXURY_EDITORIAL_DEFAULTS = {
  background: '#0E0E0D',
  secondaryBackground: '#171714',
  accent: '#C9B18A',
  restaurantHeading: '#C9B18A',
  categoryHeading: '#C9B18A',
  productName: '#EEE8DD',
  description: '#AAA194',
  price: '#C9B18A',
  divider: '#393329',
  inactiveNav: '#8B877E',
  activeNav: '#C9B18A',
  searchBackground: '#171714',
  headerFooterBg: '#0E0E0D',
} as const

export interface LuxuryEditorialAppearance {
  background: string
  secondaryBackground: string
  accent: string
  restaurantHeading: string
  categoryHeading: string
  productName: string
  description: string
  price: string
  divider: string
  inactiveNav: string
  activeNav: string
  searchBackground: string
  headerFooterBg: string
  menuBackgroundUrl: string | null
  glassTintColor: string | null
  sizes: {
    sectionTitle: number
    categoryTitle: number
    itemName: number
    itemDescription: number
    itemPrice: number
    headerLogo: number
    bottomNavSection: number
    bottomNavCategory: number
  }
}

function isValidCssColor(value: string | null | undefined): value is string {
  if (!value) return false
  const trimmed = value.trim()
  return (
    /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed) ||
    /^rgba?\(/.test(trimmed) ||
    /^hsla?\(/.test(trimmed)
  )
}

function firstColor(
  ...values: Array<string | null | undefined>
): string | undefined {
  return values.find((value) => isValidCssColor(value))
}

/**
 * Map existing Theme + UiSettings onto Luxury Editorial tokens.
 *
 * Precedence:
 * 1. Valid Theme overrides
 * 2. Template defaults
 *
 * Missing Theme row: template defaults, including background #0E0E0D.
 * Theme.appBg is used whenever a valid value exists.
 * Classic platform no-theme fallback #400810 is not applied here because
 * this template has its own approved default background.
 */
export function mapAppearance(
  theme: MenuTheme | null,
  uiSettings: MenuUiSettings,
  resolvedMenuBackgroundUrl: string | null = theme?.menuBackgroundR2Url ?? null
): LuxuryEditorialAppearance {
  const background =
    firstColor(theme?.appBg) ?? LUXURY_EDITORIAL_DEFAULTS.background
  const headerFooterBg =
    firstColor(theme?.headerFooterBgColor) ?? background
  const accent = LUXURY_EDITORIAL_DEFAULTS.accent

  return {
    background,
    secondaryBackground:
      firstColor(theme?.glassTintColor) ??
      LUXURY_EDITORIAL_DEFAULTS.secondaryBackground,
    accent,
    restaurantHeading: accent,
    categoryHeading:
      firstColor(theme?.categoryNameColor) ??
      LUXURY_EDITORIAL_DEFAULTS.categoryHeading,
    productName:
      firstColor(theme?.itemNameTextColor) ??
      LUXURY_EDITORIAL_DEFAULTS.productName,
    description:
      firstColor(theme?.itemDescriptionTextColor) ??
      LUXURY_EDITORIAL_DEFAULTS.description,
    price:
      firstColor(theme?.itemPriceTextColor) ?? LUXURY_EDITORIAL_DEFAULTS.price,
    divider: LUXURY_EDITORIAL_DEFAULTS.divider,
    inactiveNav: LUXURY_EDITORIAL_DEFAULTS.inactiveNav,
    activeNav:
      firstColor(theme?.bottomNavSectionNameColor) ??
      LUXURY_EDITORIAL_DEFAULTS.activeNav,
    searchBackground:
      firstColor(theme?.glassTintColor) ??
      LUXURY_EDITORIAL_DEFAULTS.searchBackground,
    headerFooterBg,
    menuBackgroundUrl: resolvedMenuBackgroundUrl,
    glassTintColor: theme?.glassTintColor ?? null,
    sizes: {
      sectionTitle: uiSettings.sectionTitleSize,
      categoryTitle: uiSettings.categoryTitleSize,
      itemName: uiSettings.itemNameSize,
      itemDescription: uiSettings.itemDescriptionSize,
      itemPrice: uiSettings.itemPriceSize,
      headerLogo: uiSettings.headerLogoSize,
      bottomNavSection: uiSettings.bottomNavSectionSize,
      bottomNavCategory: uiSettings.bottomNavCategorySize,
    },
  }
}

export function appearanceToCssVars(
  appearance: LuxuryEditorialAppearance
): Record<string, string> {
  return {
    '--le-bg': appearance.background,
    '--le-bg-secondary': appearance.secondaryBackground,
    '--le-accent': appearance.accent,
    '--le-restaurant-heading': appearance.restaurantHeading,
    '--le-category-heading': appearance.categoryHeading,
    '--le-item-name': appearance.productName,
    '--le-item-description': appearance.description,
    '--le-item-price': appearance.price,
    '--le-divider': appearance.divider,
    '--le-nav-inactive': appearance.inactiveNav,
    '--le-nav-active': appearance.activeNav,
    '--le-search-bg': appearance.searchBackground,
    '--le-header-footer-bg': appearance.headerFooterBg,
    '--le-section-size': `${appearance.sizes.sectionTitle}px`,
    '--le-category-size': `${appearance.sizes.categoryTitle}px`,
    '--le-item-name-size': `${appearance.sizes.itemName}px`,
    '--le-item-desc-size': `${appearance.sizes.itemDescription}px`,
    '--le-item-price-size': `${appearance.sizes.itemPrice}px`,
    '--le-header-logo-size': `${appearance.sizes.headerLogo}px`,
    '--le-bottom-nav-section-size': `${appearance.sizes.bottomNavSection}px`,
    '--le-bottom-nav-category-size': `${appearance.sizes.bottomNavCategory}px`,
  }
}
