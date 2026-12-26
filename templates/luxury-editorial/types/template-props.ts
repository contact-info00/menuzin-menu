import type { Language } from '../lib/language'
import type { ImageResolver } from '../lib/image-url'
import type { MenuPageInitialData } from './menu-types'

export interface LuxuryEditorialTemplateProps {
  data: MenuPageInitialData
  slug: string
  language: Language
  tagline?: string | null
  imageResolver?: ImageResolver
  onSelectSection?: (sectionId: string) => void
  onSelectCategory?: (categoryId: string) => void
  onSelectItem?: (itemId: string) => void
  onCloseItem?: () => void
  onSearchChange?: (query: string) => void
  onChangeLanguage?: (language: Language) => void
  onAddToBasket?: (itemId: string) => void
  onChangeBasketQuantity?: (itemId: string, quantity: number) => void
  onOpenSearch?: () => void
  onOpenBasket?: () => void
  onOpenFeedback?: () => void
}
