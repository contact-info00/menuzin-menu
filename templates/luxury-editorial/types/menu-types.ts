/**
 * Template development types for the existing QR menu platform.
 *
 * Sections marked EXISTING are copied from current source contracts.
 * Sections marked PROPOSED are recommendations for future templates.
 * Field names are the real application names. Do not rename them.
 *
 * Evidence:
 * - lib/menu-types.ts
 * - lib/i18n.ts
 * - lib/get-restaurant-data.ts
 * - lib/theme-server.ts
 * - lib/restaurant-client.ts
 * - app/api/[slug]/public/menu-bootstrap/route.ts
 * - app/data/restaurant/route.ts
 */

// ---------------------------------------------------------------------------
// EXISTING: languages
// ---------------------------------------------------------------------------

export type Language = 'ku' | 'en' | 'ar'

export const languages: { code: Language; name: string; nativeName: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ku', name: 'Kurdish', nativeName: 'کوردی' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
]

// ---------------------------------------------------------------------------
// EXISTING: public menu item contracts (lib/menu-types.ts)
// ---------------------------------------------------------------------------

export type AdvancedSelectionMode = 'single' | 'multiple'

export interface MenuAdvancedOption {
  id: string
  nameKu: string
  nameEn: string
  nameAr: string
  priceAdjustment: number | null
  sortOrder: number
}

export interface MenuAdvancedOptionGroup {
  id: string
  nameKu: string
  nameEn: string
  nameAr: string
  selectionMode: AdvancedSelectionMode
  sortOrder: number
  options: MenuAdvancedOption[]
}

export interface MenuItemLevel {
  id: string
  nameKu: string
  nameEn: string
  nameAr: string
  value: number
  sortOrder: number
}

export interface MenuItemAdvancedOptions {
  groups: MenuAdvancedOptionGroup[]
  levels: MenuItemLevel[]
}

export interface MenuItem {
  id: string
  nameKu: string
  nameEn: string
  nameAr: string
  descriptionKu?: string | null
  descriptionEn?: string | null
  descriptionAr?: string | null
  price: number
  imageMediaId: string | null
  imageR2Key?: string | null
  imageR2Url?: string | null
  sortOrder: number
  isActive: boolean
  categoryId?: string
  hasAdvancedOptions?: boolean
  advancedOptions?: MenuItemAdvancedOptions
}

export interface MenuCategory {
  id: string
  nameKu: string
  nameEn: string
  nameAr: string
  imageMediaId: string | null
  imageR2Key?: string | null
  imageR2Url?: string | null
  sortOrder: number
  isActive: boolean
  items: MenuItem[]
}

export interface MenuSection {
  id: string
  nameKu: string
  nameEn: string
  nameAr: string
  sortOrder: number
  isActive: boolean
  categories: MenuCategory[]
}

export interface MenuUiSettings {
  sectionTitleSize: number
  categoryTitleSize: number
  itemNameSize: number
  itemDescriptionSize: number
  itemPriceSize: number
  headerLogoSize: number
  bottomNavSectionSize: number
  bottomNavCategorySize: number
  currency: 'IQD' | 'USD'
}

export interface MenuTheme {
  menuBackgroundR2Url?: string | null
  itemNameTextColor?: string | null
  itemPriceTextColor?: string | null
  itemDescriptionTextColor?: string | null
  bottomNavSectionNameColor?: string | null
  categoryNameColor?: string | null
  headerFooterBgColor?: string | null
  glassTintColor?: string | null
  appBg?: string | null
}

export interface MenuRestaurant {
  id: string
  nameKu: string
  nameEn: string
  nameAr: string
  logoR2Url?: string | null
  logoMediaId?: string | null
  serviceChargePercent: number
}

/** Server payload passed into the current menu client. */
export interface MenuPageInitialData {
  restaurant: MenuRestaurant
  theme: MenuTheme | null
  sections: MenuSection[]
  uiSettings: MenuUiSettings
  footerLogoUrl: string | null
  initialSectionId: string | null
  initialCategoryId: string | null
  initialCategoryItems: Record<string, MenuItem[]>
  initialAllItems: MenuItem[]
  initialLoadedSectionIds: string[]
}

// ---------------------------------------------------------------------------
// EXISTING: public theme payload (lib/theme-server.ts)
// ---------------------------------------------------------------------------

export interface PublicTheme {
  id?: string
  appBg: string
  menuBackgroundR2Key?: string | null
  menuBackgroundR2Url?: string | null
  itemNameTextColor?: string | null
  itemPriceTextColor?: string | null
  itemDescriptionTextColor?: string | null
  bottomNavSectionNameColor?: string | null
  categoryNameColor?: string | null
  headerFooterBgColor?: string | null
  glassTintColor?: string | null
  restaurantId?: string
  createdAt?: string | Date
  updatedAt?: string | Date
}

export interface ThemePayload {
  theme: PublicTheme
}

// ---------------------------------------------------------------------------
// EXISTING: public restaurant payload (GET /data/restaurant)
// ---------------------------------------------------------------------------

export interface PublicMediaMeta {
  id: string
  mimeType: string
  size: number
}

export interface PublicRestaurantResponse {
  id: string
  nameKu: string
  nameEn: string
  nameAr: string
  logoMediaId: string | null
  logo: PublicMediaMeta | null
  footerLogoMediaId: string | null
  footerLogo: PublicMediaMeta | null
  welcomeBackgroundMediaId: string | null
  welcomeBackground: PublicMediaMeta | null
  logoR2Key: string | null
  logoR2Url: string | null
  footerLogoR2Key: string | null
  footerLogoR2Url: string | null
  welcomeBgR2Key: string | null
  welcomeBgR2Url: string | null
  welcomeOverlayColor: string
  welcomeOverlayOpacity: number
  welcomeTextEn: string | null
  googleMapsUrl: string | null
  phoneNumber: string | null
  instagramUrl: string | null
  snapchatUrl: string | null
  tiktokUrl: string | null
  serviceChargePercent: number
  brandColors: Record<string, unknown> | null
  updatedAt: string | Date
}

/** Welcome page also uses welcomeBgMimeType from Prisma; /data/restaurant currently omits it. */
export interface WelcomeRestaurantFields extends PublicRestaurantResponse {
  welcomeBgMimeType?: string | null
}

// ---------------------------------------------------------------------------
// EXISTING: bootstrap payload (GET /api/[slug]/public/menu-bootstrap)
// ---------------------------------------------------------------------------

export interface MenuBootstrapRestaurant extends MenuRestaurant {
  welcomeBgR2Url: string | null
  welcomeBgMimeType: string | null
  welcomeOverlayColor: string | null
  welcomeOverlayOpacity: number | null
  welcomeTextEn: string | null
  googleMapsUrl: string | null
  phoneNumber: string | null
  instagramUrl: string | null
  snapchatUrl: string | null
  tiktokUrl: string | null
  welcomeBackgroundMediaId: string | null
  updatedAt: string | null
}

export interface MenuBootstrapTheme {
  menuBackgroundR2Url: string | null
  headerFooterBgColor: string | null
  glassTintColor: string | null
  itemNameTextColor: string | null
  itemPriceTextColor: string | null
  itemDescriptionTextColor: string | null
  bottomNavSectionNameColor: string | null
  categoryNameColor: string | null
}

export interface MenuBootstrapResponse {
  restaurant: MenuBootstrapRestaurant | null
  theme: MenuBootstrapTheme | null
  sections: Array<Omit<MenuSection, 'categories'> & {
    categories: Array<Omit<MenuCategory, 'items'>>
  }>
  uiSettings: MenuUiSettings
}

export interface PublicMenuItemsResponse {
  items: MenuItem[]
}

export interface PublicUiSettingsResponse extends MenuUiSettings {
  serviceChargePercent: number
  headerFooterBgColor: string | null
  glassTintColor: string | null
}

export interface PlatformSettingsResponse {
  footerLogoR2Key: string | null
  footerLogoR2Url: string | null
}

// ---------------------------------------------------------------------------
// EXISTING: brandColors JSON keys used by the legacy branding page
// ---------------------------------------------------------------------------

export interface BrandColors {
  menuGradientStart: string
  menuGradientEnd: string
  headerText: string
  headerIcons: string
  activeTab: string
  inactiveTab: string
  categoryCardBg: string
  itemCardBg: string
  itemNameText: string
  itemDescText: string
  priceText: string
  dividerLine: string
  modalBg: string
  modalOverlay: string
  buttonBg: string
  buttonText: string
  feedbackCardBg: string
  feedbackCardText: string
  welcomeOverlayColor: string
  welcomeOverlayOpacity: number
}

// ---------------------------------------------------------------------------
// PROPOSED: future template contract (not implemented)
// ---------------------------------------------------------------------------

export type TextDirection = 'ltr' | 'rtl'

export interface ProposedTemplateAppearance {
  theme: MenuTheme | null
  uiSettings: MenuUiSettings
  brandColors: BrandColors | null
  cssVariables: Record<string, string>
}

export interface ProposedTemplateState {
  slug: string
  language: Language
  direction: TextDirection
  restaurant: MenuRestaurant
  welcome: WelcomeRestaurantFields | null
  appearance: ProposedTemplateAppearance
  sections: MenuSection[]
  itemsByCategoryId: Record<string, MenuItem[]>
  allItems: MenuItem[]
  activeSectionId: string | null
  activeCategoryId: string | null
  searchQuery: string
  selectedItemId: string | null
  basket: Array<{
    id: string
    nameKu: string
    nameEn: string
    nameAr: string
    price: number
    imageMediaId: string | null
    imageR2Key?: string | null
    imageR2Url?: string | null
    quantity: number
  }>
  loading: boolean
  error: string | null
  footerLogoUrl: string | null
}

export interface ProposedMenuTemplateProps {
  data: ProposedTemplateState
  onSelectSection: (sectionId: string) => void
  onSelectCategory: (categoryId: string) => void
  onSelectItem: (itemId: string) => void
  onCloseItem: () => void
  onSearchChange: (query: string) => void
  onChangeLanguage: (language: Language) => void
  onAddToBasket: (itemId: string) => void
  onChangeBasketQuantity: (itemId: string, quantity: number) => void
  onOpenSearch: () => void
  onOpenBasket: () => void
  onOpenFeedback: () => void
}

export interface ProposedMenuTemplateModule {
  id: string
  displayName: string
  version: string
  Component: (props: ProposedMenuTemplateProps) => unknown
}
