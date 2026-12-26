'use client'

import { useCallback, useEffect, useState } from 'react'
import { LuxuryEditorialTemplate } from '@/templates/luxury-editorial'
import type { Language } from '@/templates/luxury-editorial/lib/language'
import type { MenuPageInitialData } from '@/lib/menu-types'

interface LuxuryMenuClientProps {
  slug: string
  initialLang: Language
  initialData: MenuPageInitialData
  tagline: string | null
}

export function LuxuryMenuClient({
  slug,
  initialLang,
  initialData,
  tagline,
}: LuxuryMenuClientProps) {
  const [language, setLanguage] = useState<Language>(initialLang)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('customer-menu-page')
    return () => {
      root.classList.remove('customer-menu-page')
    }
  }, [])

  const handleChangeLanguage = useCallback((next: Language) => {
    setLanguage(next)
    localStorage.setItem('language', next)
    const url = new URL(window.location.href)
    url.searchParams.set('lang', next)
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}`)
  }, [])

  return (
    <div data-public-template="luxury-editorial">
      <LuxuryEditorialTemplate
        data={{ ...initialData, theme: null }}
        slug={slug}
        language={language}
        tagline={tagline}
        onChangeLanguage={handleChangeLanguage}
      />
    </div>
  )
}
