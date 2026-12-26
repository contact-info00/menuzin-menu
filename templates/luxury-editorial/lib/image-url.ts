export interface ImageSource {
  imageR2Url?: string | null
  imageMediaId?: string | null
}

export type ImageResolver = (source: ImageSource) => string | null

/**
 * Exact existing platform rule:
 * imageR2Url, else /assets/{imageMediaId}, else null.
 */
export function getImageUrl(
  r2Url?: string | null,
  mediaId?: string | null
): string | null {
  if (r2Url) {
    return r2Url
  }
  if (mediaId) {
    return `/assets/${mediaId}`
  }
  return null
}

export function resolveItemImage(
  source: ImageSource,
  resolver: ImageResolver = defaultImageResolver
): string | null {
  return resolver(source)
}

export function defaultImageResolver(source: ImageSource): string | null {
  return getImageUrl(source.imageR2Url, source.imageMediaId)
}

export function resolveLogoImage(
  logoR2Url?: string | null,
  logoMediaId?: string | null,
  resolver: ImageResolver = defaultImageResolver
): string | null {
  return resolver({ imageR2Url: logoR2Url, imageMediaId: logoMediaId })
}
