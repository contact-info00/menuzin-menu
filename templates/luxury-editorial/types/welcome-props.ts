import type { ImageResolver } from '../lib/image-url'
import type { Language } from '../lib/language'
import type {
  MenuTheme,
  MenuUiSettings,
  WelcomeRestaurantFields,
} from './menu-types'

export interface LuxuryEditorialWelcomeProps {
  restaurant: WelcomeRestaurantFields
  theme?: MenuTheme | null
  uiSettings?: Pick<MenuUiSettings, 'headerLogoSize'> | null
  imageResolver?: ImageResolver
  language?: Language
  onSelectLanguage: (language: Language) => void
  onPrefetchLanguage?: (language: Language) => void
}

export interface RestaurantLogoLoaderProps {
  active: boolean
  logoUrl: string | null
  background: string
  ready?: boolean
  onComplete: () => void
}
