import { notFound } from 'next/navigation'
import { getMenuPageData } from '@/lib/menu-server'
import { buildMenuThemeStyleTag } from '@/lib/menu-theme-css'
import { parseMenuLanguage, type MenuPageInitialData } from '@/lib/menu-types'
import { getCachedThemeForSlug, toMenuTheme } from '@/lib/theme-server'
import { kurdishMenuFont } from '@/lib/kurdish-menu-font'
import { MenuPageClient } from './menu-client'
import { LuxuryMenuClient } from './luxury-menu-client'
import { LuxuryPublicThemeReset } from '../luxury-public-theme'
import { TrackPageView } from '@/components/track-page-view'

export const revalidate = 30
export const runtime = 'nodejs'

interface MenuPageProps {
  params: {
    slug: string
  }
  searchParams: {
    lang?: string
  }
}

export default async function MenuPage({ params, searchParams }: MenuPageProps) {
  const { slug } = params
  const initialLang = parseMenuLanguage(searchParams.lang)

  // Both reads share the caches the slug layout already warmed, so neither hits the DB again.
  // Neither is language-scoped: the payload carries every language and the client localizes it,
  // so switching language reuses these entries instead of forcing a cold load per language.
  const [menuData, themePayload] = await Promise.all([
    getMenuPageData(slug),
    getCachedThemeForSlug(slug),
  ])

  if (!menuData) {
    notFound()
  }

  const { menuTemplateId, welcomeTextEn, ...menuPayload } = menuData

  if (menuTemplateId === 'luxury-editorial') {
    const luxuryData: MenuPageInitialData = { ...menuPayload, theme: null }
    return (
      <div data-public-template="luxury-editorial">
        <LuxuryPublicThemeReset />
        <TrackPageView slug={slug} page="menu" />
        <LuxuryMenuClient
          slug={slug}
          initialLang={initialLang}
          initialData={luxuryData}
          tagline={welcomeTextEn}
        />
      </div>
    )
  }

  const initialData: MenuPageInitialData = { ...menuPayload, theme: toMenuTheme(themePayload) }

  const themeCss = buildMenuThemeStyleTag(initialData.theme, initialData.uiSettings)
  const backgroundUrl = initialData.theme?.menuBackgroundR2Url

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss }} suppressHydrationWarning />
      {backgroundUrl ? (
        <link
          rel="preload"
          as="image"
          href={backgroundUrl}
          fetchPriority="high"
        />
      ) : null}
      <div className={kurdishMenuFont.variable}>
        <TrackPageView slug={slug} page="menu" />
        <MenuPageClient slug={slug} initialLang={initialLang} initialData={initialData} />
      </div>
    </>
  )
}
