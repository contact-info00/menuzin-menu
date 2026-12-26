import type { Language } from '@/lib/i18n'
import { languages } from '@/lib/i18n'

interface BootstrapResponse {
  restaurant: { logoR2Url?: string | null } | null
  theme: { menuBackgroundR2Url?: string | null } | null
}

const MAX_PRELOAD_MS = 15000

type MenuTemplateHint = 'classic' | 'luxury-editorial'
type ProgressListener = (value: number) => void

interface SharedWarm {
  slug: string
  promise: Promise<BootstrapResponse | null>
}

interface LangPreload {
  promise: Promise<void>
  done: boolean
  progress: number
  listeners: Set<ProgressListener>
}

let sharedWarm: SharedWarm | null = null
const langPreloads = new Map<string, LangPreload>()
const menuChunkPromises = new Map<MenuTemplateHint | 'all', Promise<void>>()

function langKey(slug: string, lang: Language) {
  return `${slug}:${lang}`
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function preloadImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve()
    img.onerror = () => resolve()
    img.src = url
  })
}

function notify(entry: LangPreload, value: number) {
  entry.progress = Math.min(1, Math.max(entry.progress, value))
  entry.listeners.forEach((listener) => listener(entry.progress))
}

async function fetchMenuRsc(slug: string, lang: Language) {
  const menuPath = `/${slug}/menu?lang=${lang}`

  try {
    const response = await fetch(menuPath, {
      credentials: 'same-origin',
      headers: {
        RSC: '1',
      },
    })
    // Read the full body so the menu page is actually downloaded, not just started.
    await response.text()
    return response
  } catch {
    const fallback = await fetch(menuPath, { credentials: 'same-origin' })
    await fallback.text().catch(() => undefined)
    return fallback
  }
}

async function warmSharedMenuAssets(slug: string): Promise<BootstrapResponse | null> {
  if (sharedWarm?.slug === slug) {
    return sharedWarm.promise
  }

  const promise = (async () => {
    const [bootstrapRes] = await Promise.all([
      fetch(`/api/${slug}/public/menu-bootstrap`, { credentials: 'same-origin' }),
      fetch('/api/platform-settings', { credentials: 'same-origin' }).catch(() => null),
    ])

    let bootstrap: BootstrapResponse | null = null
    if (bootstrapRes.ok) {
      bootstrap = await bootstrapRes.json()
    }

    const imageUrls: string[] = []
    if (bootstrap?.theme?.menuBackgroundR2Url) {
      imageUrls.push(bootstrap.theme.menuBackgroundR2Url)
    }
    if (bootstrap?.restaurant?.logoR2Url) {
      imageUrls.push(bootstrap.restaurant.logoR2Url)
    }

    if (imageUrls.length > 0) {
      await Promise.all(imageUrls.map((url) => preloadImage(url)))
    }

    return bootstrap
  })().catch(() => null)

  sharedWarm = { slug, promise }
  return promise
}

function warmMenuChunks(template: MenuTemplateHint | 'all' = 'all') {
  if (template !== 'all') {
    const existing = menuChunkPromises.get(template) ?? menuChunkPromises.get('all')
    if (existing) return existing
  } else if (menuChunkPromises.has('all')) {
    return menuChunkPromises.get('all') as Promise<void>
  } else if (menuChunkPromises.size > 0) {
    const pending = Promise.all([...menuChunkPromises.values()]).then(() => undefined)
    menuChunkPromises.set('all', pending)
    return pending
  }

  const loaders: Array<Promise<unknown>> = []
  if (template !== 'luxury-editorial') {
    loaders.push(import('@/app/[slug]/menu/menu-client').catch(() => null))
  }
  if (template !== 'classic') {
    loaders.push(import('@/app/[slug]/menu/luxury-menu-client').catch(() => null))
  }

  const promise = Promise.all(loaders).then(() => undefined)
  menuChunkPromises.set(template, promise)
  return promise
}

export function isMenuPreloadReady(slug: string, lang: Language) {
  return langPreloads.get(langKey(slug, lang))?.done === true
}

/**
 * Warm menu data, RSC payload, menu JS, and critical images.
 * Safe to call more than once; later calls reuse the in-flight or finished work.
 */
export async function preloadMenuForNavigation(
  slug: string,
  lang: Language,
  onProgress?: (value: number) => void
): Promise<void> {
  const key = langKey(slug, lang)
  let entry = langPreloads.get(key)

  if (!entry) {
    const current: LangPreload = {
      promise: Promise.resolve(),
      done: false,
      progress: 0,
      listeners: new Set(),
    }

    current.promise = (async () => {
      notify(current, 0.05)

      const work = Promise.all([
        fetchMenuRsc(slug, lang).then(() => notify(current, 0.55)),
        warmSharedMenuAssets(slug).then(() => notify(current, 0.8)),
        warmMenuChunks('all').then(() => notify(current, 0.9)),
      ]).then(() => {
        notify(current, 1)
      })

      await Promise.race([work, delay(MAX_PRELOAD_MS)])
      current.done = true
      notify(current, 1)
    })()

    langPreloads.set(key, current)
    entry = current
  }

  if (onProgress) {
    entry.listeners.add(onProgress)
    onProgress(entry.done ? 1 : entry.progress)
  }

  try {
    await entry.promise
  } finally {
    if (onProgress) {
      entry.listeners.delete(onProgress)
    }
  }
}

export function prefetchMenusForWelcome(
  slug: string,
  template: MenuTemplateHint | 'all' = 'all'
) {
  void warmMenuChunks(template)
  void warmSharedMenuAssets(slug)
  for (const language of languages) {
    void preloadMenuForNavigation(slug, language.code)
  }
}
