'use client'

import { Language, languages } from '@/lib/i18n'
import { useMenuLogoTransition } from '@/components/menu-logo-transition'
import { useEffect } from 'react'

interface WelcomeLanguageButtonsProps {
  slug: string
  logoUrl: string | null
  appBg: string
  isLoaded: boolean
}

export function WelcomeLanguageButtons({
  slug,
  logoUrl,
  appBg,
}: WelcomeLanguageButtonsProps) {
  const { active, startTransition } = useMenuLogoTransition()

  useEffect(() => {
    if (!logoUrl) return
    const image = new Image()
    image.src = logoUrl
  }, [logoUrl])

  const handleLanguageSelect = (lang: Language) => {
    if (active) return

    localStorage.setItem('language', lang)
    startTransition({ slug, lang, logoUrl, appBg })
  }

  return (
    <div
      className={`w-full max-w-[113px] space-y-2 mb-6 ${active ? 'pointer-events-none opacity-60' : ''}`}
    >
      {languages.map((lang) => (
        <button
          key={lang.code}
          type="button"
          disabled={active}
          onClick={() => handleLanguageSelect(lang.code)}
          className="w-full p-3 bg-white/10 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl hover:bg-white/15 transition-all text-center group border border-white/20 welcome-box-glow disabled:cursor-wait"
        >
          <div className="flex items-center justify-center">
            <h3 className="text-base font-semibold text-white group-hover:scale-105 transition-transform duration-300">
              {lang.nativeName}
            </h3>
          </div>
        </button>
      ))}
    </div>
  )
}
