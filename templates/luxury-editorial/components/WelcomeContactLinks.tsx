'use client'

import { chromeText } from '../lib/i18n'
import { isHttpUrl, isPresentPhone, toTelHref } from '../lib/welcome-links'
import type { Language } from '../lib/language'
import type { WelcomeRestaurantFields } from '../types/menu-types'

interface WelcomeContactLinksProps {
  restaurant: WelcomeRestaurantFields
  language?: Language
}

export function WelcomeContactLinks({
  restaurant,
  language = 'en',
}: WelcomeContactLinksProps) {
  const mapsUrl = isHttpUrl(restaurant.googleMapsUrl) ? restaurant.googleMapsUrl : null
  const phone = isPresentPhone(restaurant.phoneNumber) ? restaurant.phoneNumber : null

  if (!mapsUrl && !phone) return null

  return (
    <div className="le-welcome-icon-row">
      {mapsUrl ? (
        <a
          className="le-welcome-icon-btn"
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={chromeText('location', language)}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 21s6.5-5.2 6.5-10.1A6.5 6.5 0 0 0 5.5 10.9C5.5 15.8 12 21 12 21z"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <circle cx="12" cy="10.8" r="2.1" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </a>
      ) : null}
      {phone ? (
        <a
          className="le-welcome-icon-btn"
          href={toTelHref(phone)}
          aria-label={chromeText('phone', language)}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M7.2 3.8h2.4l1.2 3.1-1.6 1.2a12.4 12.4 0 0 0 6.7 6.7l1.2-1.6 3.1 1.2v2.4c0 .8-.6 1.5-1.4 1.6-7.2.8-13.4-5.4-12.6-12.6.1-.8.8-1.4 1.6-1.4z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      ) : null}
    </div>
  )
}
