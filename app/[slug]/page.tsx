import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { parseMenuTemplateId } from '@/lib/menu-template'
import type { WelcomeRestaurantFields } from '@/templates/luxury-editorial/types/menu-types'
import { WelcomeClient } from './welcome-client'
import { LuxuryWelcomeClient } from './luxury-welcome-client'
import { LuxuryPublicThemeReset } from './luxury-public-theme'
import { WelcomeLogo } from './welcome-logo'
import { WelcomeText } from './welcome-text'
import { WelcomeContact } from './welcome-contact'
import { WelcomeLanguageButtons } from './welcome-language-buttons'
import { WelcomeMenuPrefetch } from './welcome-menu-prefetch'
import { SocialMediaIcons } from '@/components/social-media-icons'
import { RestaurantData } from '@/lib/get-restaurant-data'
import { getCachedThemeForSlug, DEFAULT_THEME } from '@/lib/theme-server'
import { TrackPageView } from '@/components/track-page-view'

// ISR: welcome content changes infrequently; admin saves trigger tag invalidation.
export const revalidate = 30
export const runtime = 'nodejs'

interface PageProps {
  params: {
    slug: string
  }
}

async function fetchWelcomeRestaurant(slug: string) {
  return prisma.restaurant.findUnique({
    where: { slug },
    select: {
      id: true,
      nameKu: true,
      nameEn: true,
      nameAr: true,
      logoMediaId: true,
      logoR2Url: true,
      welcomeBgR2Url: true,
      welcomeBgMimeType: true,
      welcomeOverlayColor: true,
      welcomeOverlayOpacity: true,
      welcomeTextEn: true,
      googleMapsUrl: true,
      phoneNumber: true,
      instagramUrl: true,
      snapchatUrl: true,
      tiktokUrl: true,
      welcomeBackgroundMediaId: true,
      serviceChargePercent: true,
      menuTemplateId: true,
      updatedAt: true,
    },
  })
}

export default async function WelcomePage({ params }: PageProps) {
  const { slug } = params

  try {
    const restaurant = await fetchWelcomeRestaurant(slug)

    if (!restaurant) {
      notFound()
    }

    // Transform to RestaurantData format
    const restaurantData: RestaurantData = {
      id: restaurant.id,
      nameKu: restaurant.nameKu,
      nameEn: restaurant.nameEn,
      nameAr: restaurant.nameAr,
      logoMediaId: restaurant.logoMediaId,
      logo: null,
      footerLogoMediaId: null,
      footerLogo: null,
      welcomeBackgroundMediaId: restaurant.welcomeBackgroundMediaId,
      welcomeBackground: null,
      logoR2Url: restaurant.logoR2Url,
      welcomeBgR2Url: restaurant.welcomeBgR2Url,
      welcomeBgMimeType: restaurant.welcomeBgMimeType,
      welcomeOverlayColor: restaurant.welcomeOverlayColor || '#000000',
      welcomeOverlayOpacity: restaurant.welcomeOverlayOpacity ?? 0.5,
      welcomeTextEn: restaurant.welcomeTextEn,
      googleMapsUrl: restaurant.googleMapsUrl,
      phoneNumber: restaurant.phoneNumber,
      instagramUrl: restaurant.instagramUrl,
      snapchatUrl: restaurant.snapchatUrl,
      tiktokUrl: restaurant.tiktokUrl,
      serviceChargePercent: restaurant.serviceChargePercent ?? 0,
      brandColors: null,
      updatedAt: restaurant.updatedAt || new Date(),
    }

    if (parseMenuTemplateId(restaurant.menuTemplateId) === 'luxury-editorial') {
      const uiSettings = await prisma.uiSettings.findUnique({
        where: { restaurantId: restaurant.id },
        select: { headerLogoSize: true },
      })
      const luxuryRestaurant: WelcomeRestaurantFields = {
        id: restaurant.id,
        nameKu: restaurant.nameKu,
        nameEn: restaurant.nameEn,
        nameAr: restaurant.nameAr,
        logoMediaId: restaurant.logoMediaId,
        logo: null,
        footerLogoMediaId: null,
        footerLogo: null,
        welcomeBackgroundMediaId: restaurant.welcomeBackgroundMediaId,
        welcomeBackground: null,
        logoR2Key: null,
        logoR2Url: restaurant.logoR2Url,
        footerLogoR2Key: null,
        footerLogoR2Url: null,
        welcomeBgR2Key: null,
        welcomeBgR2Url: restaurant.welcomeBgR2Url,
        welcomeBgMimeType: restaurant.welcomeBgMimeType,
        welcomeOverlayColor: restaurant.welcomeOverlayColor || '#000000',
        welcomeOverlayOpacity: restaurant.welcomeOverlayOpacity ?? 0.5,
        welcomeTextEn: restaurant.welcomeTextEn,
        googleMapsUrl: restaurant.googleMapsUrl,
        phoneNumber: restaurant.phoneNumber,
        instagramUrl: restaurant.instagramUrl,
        snapchatUrl: restaurant.snapchatUrl,
        tiktokUrl: restaurant.tiktokUrl,
        serviceChargePercent: restaurant.serviceChargePercent ?? 0,
        brandColors: null,
        updatedAt: restaurant.updatedAt || new Date(),
      }

      return (
        <>
          <LuxuryPublicThemeReset />
          <TrackPageView slug={slug} page="welcome" />
          <WelcomeMenuPrefetch slug={slug} template="luxury-editorial" />
          <LuxuryWelcomeClient
            slug={slug}
            restaurant={luxuryRestaurant}
            headerLogoSize={uiSettings?.headerLogoSize ?? 48}
          />
        </>
      )
    }

    const logoUrl =
      restaurant.logoR2Url ||
      (restaurant.logoMediaId ? `/assets/${restaurant.logoMediaId}` : null)

    const themePayload = await getCachedThemeForSlug(slug)
    const appBg = themePayload?.theme.appBg || DEFAULT_THEME.appBg

    return (
      <WelcomeClient restaurant={restaurantData}>
        <WelcomeMenuPrefetch slug={slug} template="classic" />
        <TrackPageView slug={slug} page="welcome" />
        <WelcomeLogo restaurant={restaurantData} isLoaded={true} />
        <WelcomeText restaurant={restaurantData} isLoaded={true} />
        <WelcomeLanguageButtons
          slug={slug}
          logoUrl={logoUrl}
          appBg={appBg}
          isLoaded={true}
        />
        <WelcomeContact restaurant={restaurantData} isLoaded={true} />
        <SocialMediaIcons restaurant={restaurantData} isLoaded={true} />
      </WelcomeClient>
    )
  } catch (error) {
    console.error('[ERROR] Welcome page - Error fetching restaurant:', error)
    throw error
  }
}
