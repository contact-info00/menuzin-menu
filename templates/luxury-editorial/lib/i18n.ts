import { normalizeArabicScriptForDisplay } from './arabic-script-normalize'
import type { Language } from './language'

/**
 * Compatible with lib/i18n.ts on the existing platform.
 * Names do not fall back when the selected language value is empty.
 */
export function getLocalizedText(
  text: { nameKu: string; nameEn: string; nameAr: string },
  lang: Language
): string {
  switch (lang) {
    case 'ku':
      return normalizeArabicScriptForDisplay(text.nameKu)
    case 'en':
      return text.nameEn
    case 'ar':
      return text.nameAr
    default:
      return text.nameEn
  }
}

/**
 * Compatible with lib/i18n.ts on the existing platform.
 * Kurdish and Arabic descriptions fall back to English.
 */
export function getLocalizedDescription(
  text: {
    descriptionKu?: string | null
    descriptionEn?: string | null
    descriptionAr?: string | null
  },
  lang: Language
): string {
  switch (lang) {
    case 'ku': {
      const kurdish = text.descriptionKu || text.descriptionEn || ''
      return normalizeArabicScriptForDisplay(kurdish)
    }
    case 'en':
      return text.descriptionEn || ''
    case 'ar':
      return text.descriptionAr || text.descriptionEn || ''
    default:
      return text.descriptionEn || ''
  }
}

export const chromeCopy = {
  all: { en: 'All', ku: 'هەموو', ar: 'الكل' },
  categories: { en: 'Categories', ku: 'پۆلەکان', ar: 'الفئات' },
  search: { en: 'Search', ku: 'گەڕان', ar: 'بحث' },
  searchPlaceholder: {
    en: 'Search our menu...',
    ku: 'لە لیستەکەماندا بگەڕێ...',
    ar: 'ابحث في قائمتنا...',
  },
  clearSearch: { en: 'Clear search', ku: 'سڕینەوەی گەڕان', ar: 'مسح البحث' },
  close: { en: 'Close', ku: 'داخستن', ar: 'إغلاق' },
  closeCategories: {
    en: 'Close categories',
    ku: 'داخستنی پۆلەکان',
    ar: 'إغلاق الفئات',
  },
  noSections: {
    en: 'No sections available.',
    ku: 'هیچ بەشێک بەردەست نییە.',
    ar: 'لا توجد أقسام متاحة.',
  },
  noItemsInSection: {
    en: 'No items found in this section.',
    ku: 'هیچ بابەتێک لەم بەشەدا نەدۆزرایەوە.',
    ar: 'لم يتم العثور على عناصر في هذا القسم.',
  },
  noSearchResults: {
    en: 'No matching items found.',
    ku: 'هیچ بابەتێکی هاوتا نەدۆزرایەوە.',
    ar: 'لم يتم العثور على عناصر مطابقة.',
  },
  emptyCategory: {
    en: 'No items in this category.',
    ku: 'هیچ بابەتێک لەم پۆلەدا نییە.',
    ar: 'لا توجد عناصر في هذه الفئة.',
  },
  itemImage: {
    en: 'Item photograph',
    ku: 'وێنەی بابەت',
    ar: 'صورة العنصر',
  },
  categoriesTitle: {
    en: 'Categories',
    ku: 'پۆلەکان',
    ar: 'الفئات',
  },
  selectLanguage: {
    en: 'Select language',
    ku: 'زمان هەڵبژێرە',
    ar: 'اختر اللغة',
  },
  language: {
    en: 'Language',
    ku: 'زمان',
    ar: 'اللغة',
  },
  location: { en: 'Location', ku: 'شوێن', ar: 'الموقع' },
  phone: { en: 'Phone', ku: 'تەلەفۆن', ar: 'الهاتف' },
} as const

export function chromeText(
  key: keyof typeof chromeCopy,
  lang: Language
): string {
  return chromeCopy[key][lang]
}
