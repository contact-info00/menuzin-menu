'use client'

import { useEffect, useRef, useState } from 'react'
import { getLocalizedText } from '../lib/i18n'
import { getScriptAttributes, isLatinLanguage, type Language } from '../lib/language'
import type { MenuSection } from '../types/menu-types'

interface BottomNavProps {
  sections: MenuSection[]
  activeSectionId: string | null
  language: Language
  onSelectSection: (sectionId: string) => void
}

export function BottomNav({
  sections,
  activeSectionId,
  language,
  onSelectSection,
}: BottomNavProps) {
  const navRef = useRef<HTMLElement>(null)
  const [indicator, setIndicator] = useState({ left: 0, width: 0 })
  const script = isLatinLanguage(language) ? 'latin' : 'arabic'
  const attrs = getScriptAttributes(language)

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return

    const update = () => {
      const active = nav.querySelector<HTMLButtonElement>('[aria-current="true"]')
      if (!active) {
        setIndicator({ left: 0, width: 0 })
        return
      }
      const navBox = nav.getBoundingClientRect()
      const btnBox = active.getBoundingClientRect()
      const width = Math.min(48, btnBox.width * 0.42)
      const rtl = getComputedStyle(nav).direction === 'rtl'
      const left = rtl
        ? navBox.right - btnBox.right + (btnBox.width - width) / 2
        : btnBox.left - navBox.left + (btnBox.width - width) / 2
      setIndicator({ left, width })
    }

    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [activeSectionId, sections, language])

  if (sections.length === 0) return null

  return (
    <nav ref={navRef} className="le-bottom-nav" aria-label="Menu sections">
      <span
        className="le-bottom-nav-indicator"
        style={{
          width: indicator.width,
          insetInlineStart: indicator.left,
        }}
      />
      {sections.map((section) => {
        const selected = section.id === activeSectionId
        return (
          <button
            key={section.id}
            type="button"
            className="le-bottom-nav-btn"
            data-script={script}
            lang={attrs.lang}
            aria-current={selected ? 'true' : undefined}
            onClick={() => onSelectSection(section.id)}
          >
            {getLocalizedText(section, language)}
          </button>
        )
      })}
    </nav>
  )
}
