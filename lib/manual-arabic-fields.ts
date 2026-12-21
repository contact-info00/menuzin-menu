/** Trim a client-provided string. Empty/non-string values become ''. */
export function trimText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/** Optional description: undefined if omitted, otherwise trimmed or null. */
export function optionalDescription(
  value: unknown
): string | null | undefined {
  if (value === undefined) {
    return undefined
  }
  if (value === null) {
    return null
  }
  if (typeof value !== 'string') {
    return undefined
  }
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}
