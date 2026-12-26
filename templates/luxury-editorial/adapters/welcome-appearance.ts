import { LUXURY_EDITORIAL_DEFAULTS } from './appearance'
import type { MenuTheme, WelcomeRestaurantFields } from '../types/menu-types'
import { getImageUrl, type ImageResolver } from '../lib/image-url'

function isValidCssColor(value: string | null | undefined): value is string {
  if (!value) return false
  const trimmed = value.trim()
  return (
    /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed) ||
    /^rgba?\(/.test(trimmed) ||
    /^hsla?\(/.test(trimmed)
  )
}

export interface WelcomeAppearance {
  background: string
  overlayColor: string
  overlayOpacity: number
  backgroundUrl: string | null
  backgroundIsVideo: boolean
  logoUrl: string | null
  logoSize: number
}

export function resolveWelcomeBackgroundUrl(
  restaurant: WelcomeRestaurantFields,
  resolver: ImageResolver
): string | null {
  return resolver({
    imageR2Url: restaurant.welcomeBgR2Url,
    imageMediaId: restaurant.welcomeBackgroundMediaId,
  })
}

export function resolveWelcomeLogoUrl(
  restaurant: WelcomeRestaurantFields,
  resolver: ImageResolver
): string | null {
  return resolver({
    imageR2Url: restaurant.logoR2Url,
    imageMediaId: restaurant.logoMediaId,
  })
}

export function mapWelcomeAppearance(
  restaurant: WelcomeRestaurantFields,
  theme: MenuTheme | null | undefined,
  resolver: ImageResolver,
  logoSize = 64
): WelcomeAppearance {
  const mimeType =
    restaurant.welcomeBgMimeType || restaurant.welcomeBackground?.mimeType || ''
  const backgroundUrl = resolveWelcomeBackgroundUrl(restaurant, resolver)

  return {
    background: isValidCssColor(theme?.appBg)
      ? theme!.appBg!
      : LUXURY_EDITORIAL_DEFAULTS.background,
    overlayColor: isValidCssColor(restaurant.welcomeOverlayColor)
      ? restaurant.welcomeOverlayColor
      : '#000000',
    overlayOpacity:
      typeof restaurant.welcomeOverlayOpacity === 'number'
        ? restaurant.welcomeOverlayOpacity
        : 0.5,
    backgroundUrl,
    backgroundIsVideo: Boolean(backgroundUrl && mimeType.startsWith('video/')),
    logoUrl: resolveWelcomeLogoUrl(restaurant, resolver),
    logoSize,
  }
}

export function productionWelcomeResolver(
  r2Url?: string | null,
  mediaId?: string | null
): string | null {
  return getImageUrl(r2Url, mediaId)
}
