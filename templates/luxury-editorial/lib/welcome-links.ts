export function isHttpUrl(value: string | null | undefined): value is string {
  if (!value) return false
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function isPresentPhone(value: string | null | undefined): value is string {
  return Boolean(value && value.trim())
}

export function toTelHref(phoneNumber: string): string {
  return `tel:${phoneNumber.trim()}`
}

export interface WelcomeSocialLink {
  id: 'instagram' | 'snapchat' | 'tiktok'
  href: string
  label: string
}

export function getWelcomeSocialLinks(restaurant: {
  instagramUrl?: string | null
  snapchatUrl?: string | null
  tiktokUrl?: string | null
}): WelcomeSocialLink[] {
  const links: WelcomeSocialLink[] = []
  if (isHttpUrl(restaurant.instagramUrl)) {
    links.push({ id: 'instagram', href: restaurant.instagramUrl, label: 'Instagram' })
  }
  if (isHttpUrl(restaurant.snapchatUrl)) {
    links.push({ id: 'snapchat', href: restaurant.snapchatUrl, label: 'Snapchat' })
  }
  if (isHttpUrl(restaurant.tiktokUrl)) {
    links.push({ id: 'tiktok', href: restaurant.tiktokUrl, label: 'TikTok' })
  }
  return links
}
