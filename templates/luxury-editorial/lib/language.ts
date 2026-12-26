import type { Language } from '../types/menu-types'

export type { Language }

export const languages: { code: Language; name: string; nativeName: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ku', name: 'Kurdish', nativeName: 'کوردی' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
]

export function parseMenuLanguage(value: string | undefined | null): Language {
  if (value === 'ku' || value === 'en' || value === 'ar') {
    return value
  }
  return 'en'
}

/**
 * Isolated template direction policy.
 * Classic public menu currently sets dir="rtl" only on Kurdish text helpers.
 * This template applies scoped RTL for both Kurdish and Arabic so editorial
 * rows, prices, and navigation mirror correctly. Review before integration.
 */
export function getTemplateDirection(language: Language): 'ltr' | 'rtl' {
  return language === 'en' ? 'ltr' : 'rtl'
}

export function getScriptAttributes(language: Language): {
  lang?: string
  dir?: 'rtl' | 'ltr'
} {
  if (language === 'ku') {
    return { lang: 'ckb', dir: 'rtl' }
  }
  if (language === 'ar') {
    return { lang: 'ar', dir: 'rtl' }
  }
  return { lang: 'en', dir: 'ltr' }
}

export function isLatinLanguage(language: Language): boolean {
  return language === 'en'
}
