'use client'

import { getWelcomeSocialLinks } from '../lib/welcome-links'
import type { WelcomeRestaurantFields } from '../types/menu-types'

interface WelcomeSocialLinksProps {
  restaurant: WelcomeRestaurantFields
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" />
    </svg>
  )
}

function SnapchatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.6c2.4 0 4.2 1.8 4.3 4.2.1 1.1-.2 1.8.4 2.3.5.4 1.3.3 1.7.8.3.4-.2.9-.8 1.1-.7.3-1.3.4-1.5.9-.2.5.6 1.4 1.8 1.8.4.1.6.4.4.7-.4.6-1.6.7-2.4 1-.4.1-.6.5-.8.9-.3.6-1.2 1.1-3.1 1.1s-2.8-.5-3.1-1.1c-.2-.4-.4-.8-.8-.9-.8-.3-2-.4-2.4-1-.2-.3 0-.6.4-.7 1.2-.4 2-1.3 1.8-1.8-.2-.5-.8-.6-1.5-.9-.6-.2-1.1-.7-.8-1.1.4-.5 1.2-.4 1.7-.8.6-.5.3-1.2.4-2.3C7.8 5.4 9.6 3.6 12 3.6z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 4.5v9.2a3.7 3.7 0 1 1-3.2-3.66"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M14 7.2c1.1 1.5 2.6 2.4 4.4 2.6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

const ICONS = {
  instagram: InstagramIcon,
  snapchat: SnapchatIcon,
  tiktok: TikTokIcon,
} as const

export function WelcomeSocialLinks({ restaurant }: WelcomeSocialLinksProps) {
  const links = getWelcomeSocialLinks(restaurant)
  if (links.length === 0) return null

  return (
    <div className="le-welcome-icon-row">
      {links.map((link) => {
        const Icon = ICONS[link.id]
        return (
          <a
            key={link.id}
            className="le-welcome-icon-btn"
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
          >
            <Icon />
          </a>
        )
      })}
    </div>
  )
}
