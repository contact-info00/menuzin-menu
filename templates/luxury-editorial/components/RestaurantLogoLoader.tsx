'use client'

import { useEffect, useRef, useState } from 'react'
import type { RestaurantLogoLoaderProps } from '../types/welcome-props'

const FILL_MS = 850
const HOLD_MS = 120

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function RestaurantLogoLoader({
  active,
  logoUrl,
  background,
  ready = true,
  onComplete,
}: RestaurantLogoLoaderProps) {
  const layerRef = useRef<HTMLDivElement>(null)
  const [logoFailed, setLogoFailed] = useState(false)
  const completedRef = useRef(false)

  useEffect(() => {
    if (!active) {
      completedRef.current = false
      setLogoFailed(false)
      return
    }

    const reduced = prefersReducedMotion()
    const startedAt = performance.now()
    let frame = 0
    let holdTimer = 0

    const setFill = (value: number) => {
      layerRef.current?.style.setProperty('--le-logo-fill', String(value))
    }

    const finish = () => {
      if (completedRef.current) return
      completedRef.current = true
      onComplete()
    }

    const tick = (now: number) => {
      const elapsed = now - startedAt
      if (!logoUrl || logoFailed || reduced) {
        setFill(1)
        if (ready) {
          finish()
          return
        }
        frame = window.requestAnimationFrame(tick)
        return
      }

      const progress = Math.min(1, elapsed / FILL_MS)
      setFill(ready ? progress : Math.min(0.92, progress))

      if (progress >= 1 && ready) {
        holdTimer = window.setTimeout(finish, HOLD_MS)
        return
      }

      frame = window.requestAnimationFrame(tick)
    }

    setFill(reduced || !logoUrl ? 1 : 0)
    frame = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(holdTimer)
    }
  }, [active, logoFailed, logoUrl, onComplete, ready])

  if (!active) return null

  const showLogo = Boolean(logoUrl) && !logoFailed

  return (
    <div
      className="le-logo-loader"
      data-menu-template="luxury-editorial"
      dir="ltr"
      style={{ backgroundColor: background }}
      aria-hidden="true"
    >
      {showLogo ? (
        <div ref={layerRef} className="le-logo-loader-stage">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="le-logo-loader-image le-logo-loader-image--ghost"
            src={logoUrl ?? ''}
            alt=""
            draggable={false}
            onError={() => setLogoFailed(true)}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="le-logo-loader-image le-logo-loader-image--fill"
            src={logoUrl ?? ''}
            alt=""
            draggable={false}
            onError={() => setLogoFailed(true)}
          />
        </div>
      ) : null}
    </div>
  )
}
