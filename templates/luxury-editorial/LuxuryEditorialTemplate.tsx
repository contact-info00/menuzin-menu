'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { appearanceToCssVars, mapAppearance } from './adapters/appearance'
import { BottomNav } from './components/BottomNav'
import { CategorySection } from './components/CategorySection'
import { CategorySheet } from './components/CategorySheet'
import { ImageModal } from './components/ImageModal'
import { MenuLanguageSwitcher } from './components/MenuLanguageSwitcher'
import { RestaurantHeader } from './components/RestaurantHeader'
import { SearchField } from './components/SearchField'
import { UpperNav } from './components/UpperNav'
import { chromeText, getLocalizedText } from './lib/i18n'
import {
  defaultImageResolver,
  resolveItemImage,
  resolveLogoImage,
  type ImageResolver,
} from './lib/image-url'
import { getTemplateDirection, type Language } from './lib/language'
import {
  getActiveCategories,
  getActiveSections,
  groupItemsByCategory,
  itemsForCategory,
  pickDefaultCategory,
  pickDefaultSection,
} from './lib/menu-filters'
import { filterItemsByQuery } from './lib/search'
import type { LuxuryEditorialTemplateProps } from './types/template-props'
import type { MenuItem } from './types/menu-types'
import './styles/luxury-editorial.css'

export function LuxuryEditorialTemplate({
  data,
  language,
  tagline = null,
  imageResolver = defaultImageResolver,
  onSelectSection,
  onSelectCategory,
  onSelectItem,
  onCloseItem,
  onSearchChange,
  onChangeLanguage,
}: LuxuryEditorialTemplateProps) {
  const sections = useMemo(() => getActiveSections(data.sections), [data.sections])
  const itemsByCategoryId = useMemo(() => {
    if (Object.keys(data.initialCategoryItems).length > 0) {
      return data.initialCategoryItems
    }
    return groupItemsByCategory(data.initialAllItems)
  }, [data.initialAllItems, data.initialCategoryItems])

  const defaultSection =
    sections.find((section) => section.id === data.initialSectionId) ??
    pickDefaultSection(sections)
  const defaultCategory =
    defaultSection?.categories.find(
      (category) => category.id === data.initialCategoryId
    ) ?? pickDefaultCategory(defaultSection)

  const [activeSectionId, setActiveSectionId] = useState<string | null>(
    defaultSection?.id ?? null
  )
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(
    defaultCategory?.id ?? null
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [categorySheetOpen, setCategorySheetOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const activeSection =
    sections.find((section) => section.id === activeSectionId) ?? defaultSection
  const categories = activeSection
    ? getActiveCategories(activeSection.categories)
    : []

  const appearance = useMemo(() => {
    const backgroundUrl = data.theme?.menuBackgroundR2Url
      ? imageResolver({
          imageR2Url: data.theme.menuBackgroundR2Url,
          imageMediaId: null,
        })
      : null
    return mapAppearance(data.theme, data.uiSettings, backgroundUrl)
  }, [data.theme, data.uiSettings, imageResolver])

  const cssVars = useMemo(() => appearanceToCssVars(appearance), [appearance])
  const direction = getTemplateDirection(language)
  const restaurantName = getLocalizedText(data.restaurant, language)
  const logoUrl = resolveLogoImage(
    data.restaurant.logoR2Url,
    data.restaurant.logoMediaId,
    imageResolver
  )

  const itemHasImage = useCallback(
    (item: MenuItem) => Boolean(resolveItemImage(item, imageResolver)),
    [imageResolver]
  )

  const visibleCategories = useMemo(() => {
    const query = searchQuery.trim()
    return categories
      .map((category) => {
        const items = itemsForCategory(
          category.id,
          itemsByCategoryId,
          data.initialAllItems
        )
        const filtered = filterItemsByQuery(items, query, language)
        return { category, items: filtered }
      })
      .filter(({ items }) => (query ? items.length > 0 : true))
  }, [
    categories,
    data.initialAllItems,
    itemsByCategoryId,
    language,
    searchQuery,
  ])

  const handleSelectSection = (sectionId: string) => {
    const section = sections.find((entry) => entry.id === sectionId) ?? null
    const firstCategory = pickDefaultCategory(section)
    setActiveSectionId(sectionId)
    setActiveCategoryId(firstCategory?.id ?? null)
    setSearchQuery('')
    setCategorySheetOpen(false)
    onSelectSection?.(sectionId)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectCategory = (categoryId: string) => {
    setActiveCategoryId(categoryId)
    setCategorySheetOpen(false)
    onSelectCategory?.(categoryId)
    window.requestAnimationFrame(() => {
      const node = document.getElementById(`category-${categoryId}`)
      if (!node) return
      const top = node.getBoundingClientRect().top + window.scrollY - 24
      window.scrollTo({ top, behavior: 'smooth' })
    })
  }

  const handleAll = () => {
    setSearchQuery('')
    onSearchChange?.('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    onSearchChange?.(query)
  }

  const handleOpenImage = (item: MenuItem) => {
    const url = resolveItemImage(item, imageResolver)
    if (!url) return
    setSelectedItem(item)
    setSelectedImageUrl(url)
    onSelectItem?.(item.id)
  }

  const handleCloseImage = useCallback(() => {
    setSelectedItem(null)
    setSelectedImageUrl(null)
    onCloseItem?.()
  }, [onCloseItem])

  useEffect(() => {
    if (!sections.some((section) => section.id === activeSectionId)) {
      const next = pickDefaultSection(sections)
      setActiveSectionId(next?.id ?? null)
      setActiveCategoryId(pickDefaultCategory(next)?.id ?? null)
    }
  }, [activeSectionId, sections])

  const searching = Boolean(searchQuery.trim())
  const hasVisibleItems = visibleCategories.some(({ items }) => items.length > 0)

  return (
    <div
      data-menu-template="luxury-editorial"
      dir={direction}
      style={cssVars}
    >
      {appearance.menuBackgroundUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="le-bg-image"
          src={appearance.menuBackgroundUrl}
          alt=""
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      ) : null}

      <MenuLanguageSwitcher
        language={language}
        cssVars={cssVars}
        onChangeLanguage={(next) => onChangeLanguage?.(next)}
      />

      <div className="le-shell">
        <RestaurantHeader
          name={restaurantName}
          logoUrl={logoUrl}
          tagline={tagline}
          language={language}
        />
        <UpperNav
          language={language}
          allActive={!searching}
          onAll={handleAll}
          onCategories={() => setCategorySheetOpen(true)}
        />
        <SearchField
          ref={searchRef}
          language={language}
          value={searchQuery}
          onChange={handleSearchChange}
        />

        {sections.length === 0 ? (
          <p className="le-empty">{chromeText('noSections', language)}</p>
        ) : !activeSection || categories.length === 0 ? (
          <p className="le-empty">{chromeText('noItemsInSection', language)}</p>
        ) : searching && !hasVisibleItems ? (
          <p className="le-empty">{chromeText('noSearchResults', language)}</p>
        ) : (
          visibleCategories.map(({ category, items }) => (
            <CategorySection
              key={category.id}
              category={category}
              items={items}
              language={language}
              currency={data.uiSettings.currency}
              itemHasImage={itemHasImage}
              onOpenImage={handleOpenImage}
            />
          ))
        )}
      </div>

      <BottomNav
        sections={sections}
        activeSectionId={activeSection?.id ?? null}
        language={language}
        onSelectSection={handleSelectSection}
      />

      <CategorySheet
        open={categorySheetOpen}
        categories={categories}
        activeCategoryId={activeCategoryId}
        language={language}
        onSelect={handleSelectCategory}
        onClose={() => setCategorySheetOpen(false)}
      />

      <ImageModal
        open={Boolean(selectedItem && selectedImageUrl)}
        imageUrl={selectedImageUrl}
        language={language}
        cssVars={cssVars}
        direction={direction}
        onClose={handleCloseImage}
      />
    </div>
  )
}

export default LuxuryEditorialTemplate

export type { ImageResolver, Language }
