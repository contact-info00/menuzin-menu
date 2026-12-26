'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { usePathname, useRouter } from 'next/navigation'
import type { Language } from '@/lib/i18n'
import {
  hasOpenedMenu,
  isMenuPreloadReady,
  markMenuOpened,
  preloadMenuForNavigation,
} from '@/lib/preload-menu-client'

const WELCOME_FADE_MS = 300
const LOGO_ENTRANCE_MS = 200
const FILL_MS = 1500
const FAST_FILL_MS = 700
const HOLD_MS = 150
const OVERLAY_FADE_MS = 450
const MAX_WAIT_MS = 15000
const FILL_CAP_WHILE_LOADING = 0.92

type TransitionPhase = 'idle' | 'leaving' | 'filling' | 'navigating' | 'exiting'

interface StartTransitionInput {
  slug: string
  lang: Language
  logoUrl: string | null
  appBg: string
}

interface MenuLogoTransitionContextValue {
  active: boolean
  startTransition: (input: StartTransitionInput) => void
}

const MenuLogoTransitionContext = createContext<MenuLogoTransitionContextValue | null>(null)

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function preloadImage(url: string) {
  return new Promise<void>((resolve) => {
    const image = new Image()
    image.onload = () => resolve()
    image.onerror = () => resolve()
    image.src = url
  })
}

export function useMenuLogoTransition() {
  const context = useContext(MenuLogoTransitionContext)
  if (!context) {
    throw new Error('useMenuLogoTransition must be used within MenuLogoTransitionProvider')
  }
  return context
}

export function MenuLogoTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [phase, setPhase] = useState<TransitionPhase>('idle')
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [appBg, setAppBg] = useState('var(--app-bg, #000000)')
  const [logoFailed, setLogoFailed] = useState(false)
  const [overlayVisible, setOverlayVisible] = useState(false)

  const phaseRef = useRef<TransitionPhase>('idle')
  const targetPathRef = useRef<string | null>(null)
  const menuReadyRef = useRef(false)
  const loadProgressRef = useRef(0)
  const fillRef = useRef(0)
  const fillStartedAtRef = useRef(0)
  const reducedMotionRef = useRef(false)
  const logoLayerRef = useRef<HTMLDivElement | null>(null)
  const timersRef = useRef<number[]>([])
  const frameRef = useRef<number | null>(null)
  const navigatingRef = useRef(false)

  const setPhaseSafe = useCallback((next: TransitionPhase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
  }, [])

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }, [])

  const setFill = useCallback((value: number) => {
    const next = Math.min(1, Math.max(0, value))
    fillRef.current = next
    logoLayerRef.current?.style.setProperty('--logo-fill', String(next))
  }, [])

  const resetTransition = useCallback(() => {
    clearTimers()
    menuReadyRef.current = false
    loadProgressRef.current = 0
    fillRef.current = 0
    navigatingRef.current = false
    targetPathRef.current = null
    document.documentElement.removeAttribute('data-menu-transition')
    setOverlayVisible(false)
    setLogoFailed(false)
    setPhaseSafe('idle')
  }, [clearTimers, setPhaseSafe])

  const beginExit = useCallback(() => {
    if (phaseRef.current === 'exiting' || phaseRef.current === 'idle') return
    setPhaseSafe('exiting')
    schedule(() => {
      resetTransition()
    }, reducedMotionRef.current ? 80 : OVERLAY_FADE_MS)
  }, [resetTransition, schedule, setPhaseSafe])

  const beginMenuLoad = useCallback(() => {
    if (navigatingRef.current || !targetPathRef.current) return
    navigatingRef.current = true
    const menuPath = targetPathRef.current
    router.push(menuPath)
    schedule(() => {
      if (!window.location.pathname.includes('/menu')) {
        window.location.assign(menuPath)
      }
    }, 6000)
  }, [router, schedule])

  const goToMenu = useCallback(() => {
    if (!targetPathRef.current) return
    setPhaseSafe('navigating')
    beginMenuLoad()
    if (window.location.pathname.includes('/menu')) {
      beginExit()
    }
  }, [beginExit, beginMenuLoad, setPhaseSafe])

  const finishFillAndHold = useCallback(() => {
    setFill(1)
    schedule(() => {
      goToMenu()
    }, reducedMotionRef.current ? 0 : HOLD_MS)
  }, [goToMenu, schedule, setFill])

  const runFillLoop = useCallback(() => {
    let finishStartedAt: number | null = null
    let finishFrom = 0

    const tick = (now: number) => {
      if (phaseRef.current !== 'filling') return

      const elapsed = now - fillStartedAtRef.current
      const ready = menuReadyRef.current

      if (reducedMotionRef.current) {
        setFill(1)
        if (ready) {
          finishFillAndHold()
          return
        }
        frameRef.current = window.requestAnimationFrame(tick)
        return
      }

      if (!ready) {
        const timed = Math.min(FILL_CAP_WHILE_LOADING, (elapsed / FILL_MS) * FILL_CAP_WHILE_LOADING)
        const loaded = Math.min(FILL_CAP_WHILE_LOADING, loadProgressRef.current * FILL_CAP_WHILE_LOADING)
        setFill(Math.max(fillRef.current, timed, loaded))
        frameRef.current = window.requestAnimationFrame(tick)
        return
      }

      if (finishStartedAt === null) {
        finishStartedAt = now
        finishFrom = fillRef.current
      }

      const finishDuration =
        elapsed < FAST_FILL_MS ? Math.max(240, FAST_FILL_MS - (finishStartedAt - fillStartedAtRef.current)) : 280
      const progress = Math.min(1, (now - finishStartedAt) / finishDuration)
      const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2
      setFill(finishFrom + (1 - finishFrom) * eased)

      if (progress >= 1) {
        finishFillAndHold()
        return
      }

      frameRef.current = window.requestAnimationFrame(tick)
    }

    frameRef.current = window.requestAnimationFrame(tick)
  }, [finishFillAndHold, setFill])

  const startTransition = useCallback(
    (input: StartTransitionInput) => {
      if (phaseRef.current !== 'idle') return

      const menuPath = `/${input.slug}/menu?lang=${input.lang}`
      if (hasOpenedMenu(input.slug)) {
        router.push(menuPath)
        return
      }

      const alreadyReady = isMenuPreloadReady(input.slug, input.lang)
      targetPathRef.current = menuPath
      reducedMotionRef.current = prefersReducedMotion()
      menuReadyRef.current = alreadyReady
      loadProgressRef.current = alreadyReady ? 1 : 0
      navigatingRef.current = false
      setLogoUrl(input.logoUrl)
      setAppBg(input.appBg || 'var(--app-bg, #000000)')
      setLogoFailed(false)
      setFill(reducedMotionRef.current ? 1 : 0)
      setPhaseSafe('leaving')
      document.documentElement.setAttribute('data-menu-transition', 'leaving')
      document.documentElement.style.backgroundColor = input.appBg
      document.body.style.backgroundColor = input.appBg

      router.prefetch(menuPath)

      if (input.logoUrl) {
        void preloadImage(input.logoUrl)
      }

      void preloadMenuForNavigation(input.slug, input.lang, (value) => {
        loadProgressRef.current = value
      })
        .catch(() => {
          loadProgressRef.current = 1
        })
        .finally(() => {
          menuReadyRef.current = true
          loadProgressRef.current = 1
          if (phaseRef.current === 'filling') {
            beginMenuLoad()
          }
        })

      schedule(() => {
        menuReadyRef.current = true
      }, MAX_WAIT_MS)

      const revealOverlay = () => {
        setOverlayVisible(true)
        setPhaseSafe('filling')
        document.documentElement.setAttribute('data-menu-transition', 'filling')
        if (menuReadyRef.current) {
          beginMenuLoad()
        }
        schedule(() => {
          fillStartedAtRef.current = performance.now()
          runFillLoop()
        }, reducedMotionRef.current ? 0 : LOGO_ENTRANCE_MS)
      }

      if (reducedMotionRef.current) {
        revealOverlay()
      } else {
        schedule(revealOverlay, WELCOME_FADE_MS)
      }
    },
    [beginMenuLoad, router, runFillLoop, schedule, setFill, setPhaseSafe]
  )

  useEffect(() => {
    if (!pathname?.includes('/menu')) return
    const slug = pathname.split('/').filter(Boolean)[0]
    if (slug) markMenuOpened(slug)
  }, [pathname])

  useEffect(() => {
    if (phase !== 'navigating' || !pathname) return
    if (!pathname.includes('/menu')) return

    const frame = window.requestAnimationFrame(() => {
      beginExit()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [beginExit, pathname, phase])

  useEffect(() => {
    return () => {
      clearTimers()
      document.documentElement.removeAttribute('data-menu-transition')
    }
  }, [clearTimers])

  const value = useMemo(
    () => ({
      active: phase !== 'idle',
      startTransition,
    }),
    [phase, startTransition]
  )

  return (
    <MenuLogoTransitionContext.Provider value={value}>
      {children}
      {phase !== 'idle' && (
        <div
          className={`menu-logo-transition${overlayVisible ? ' is-visible' : ''}${phase === 'exiting' ? ' is-exiting' : ''}`}
          style={{ backgroundColor: appBg }}
          aria-hidden="true"
        >
          {logoUrl && !logoFailed ? (
            <div
              ref={(node) => {
                logoLayerRef.current = node
                node?.style.setProperty('--logo-fill', String(fillRef.current))
              }}
              className={`menu-logo-transition__logo${overlayVisible ? ' is-entered' : ''}`}
            >
              <img
                src={logoUrl}
                alt=""
                className="menu-logo-transition__image menu-logo-transition__image--ghost"
                draggable={false}
                onError={() => setLogoFailed(true)}
              />
              <img
                src={logoUrl}
                alt=""
                className="menu-logo-transition__image menu-logo-transition__image--fill"
                draggable={false}
                onError={() => setLogoFailed(true)}
              />
            </div>
          ) : null}
        </div>
      )}
    </MenuLogoTransitionContext.Provider>
  )
}
