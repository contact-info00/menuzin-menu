import { optionalDescription, trimText } from '@/lib/manual-arabic-fields'
import {
  GeminiTranslatorError,
  translateItemEnglishToArabic,
} from '@/lib/gemini-translator'

export type ItemArabicResolution = {
  nameAr: string
  descriptionAr: string | null
  nameArManual: boolean
  descriptionArManual: boolean
  translationWarning?: string
}

function normalizeText(value: string | null | undefined): string {
  return (value ?? '').trim()
}

function warningFromError(error: unknown): string {
  if (error instanceof GeminiTranslatorError) {
    return error.message
  }
  return 'Arabic translation failed. The item was saved with the English text. You can enter Arabic manually.'
}

export async function resolveItemArabicForCreate(input: {
  nameEn: string
  nameAr?: unknown
  descriptionEn?: unknown
  descriptionAr?: unknown
}): Promise<ItemArabicResolution> {
  const nameEn = normalizeText(input.nameEn)
  const submittedNameAr = trimText(input.nameAr)
  const descriptionEn = optionalDescription(input.descriptionEn) ?? null
  const submittedDescriptionAr = optionalDescription(input.descriptionAr) ?? null

  const nameArManual = submittedNameAr.length > 0
  const descriptionArManual = Boolean(submittedDescriptionAr)
  const needsNameTranslation = !nameArManual
  const needsDescriptionTranslation = Boolean(descriptionEn) && !descriptionArManual

  if (!needsNameTranslation && !needsDescriptionTranslation) {
    return {
      nameAr: submittedNameAr || nameEn,
      descriptionAr: submittedDescriptionAr,
      nameArManual,
      descriptionArManual,
    }
  }

  try {
    const translated = await translateItemEnglishToArabic({
      nameEn: needsNameTranslation ? nameEn : '',
      descriptionEn: needsDescriptionTranslation ? descriptionEn : '',
    })

    return {
      nameAr: nameArManual ? submittedNameAr : translated.name_ar || nameEn,
      descriptionAr: descriptionArManual
        ? submittedDescriptionAr
        : translated.description_ar || null,
      nameArManual,
      descriptionArManual,
    }
  } catch (error) {
    console.error('[Item Arabic] Create translation failed')
    return {
      nameAr: submittedNameAr || nameEn,
      descriptionAr: submittedDescriptionAr,
      nameArManual,
      descriptionArManual,
      translationWarning: warningFromError(error),
    }
  }
}

export async function resolveItemArabicForUpdate(input: {
  existing: {
    nameEn: string
    nameAr: string
    descriptionEn: string | null
    descriptionAr: string | null
    nameArManual: boolean
    descriptionArManual: boolean
  }
  body: Record<string, unknown>
}): Promise<Partial<ItemArabicResolution>> {
  const { existing, body } = input
  const nextNameEn = body.nameEn !== undefined ? trimText(body.nameEn) : existing.nameEn
  const nextDescriptionEn =
    body.descriptionEn !== undefined
      ? optionalDescription(body.descriptionEn) ?? null
      : existing.descriptionEn

  const nameArProvided = body.nameAr !== undefined
  const descriptionArProvided = body.descriptionAr !== undefined
  const submittedNameAr = nameArProvided ? trimText(body.nameAr) : existing.nameAr
  const submittedDescriptionAr = descriptionArProvided
    ? optionalDescription(body.descriptionAr) ?? null
    : existing.descriptionAr

  const nameArCleared = nameArProvided && !submittedNameAr
  const nameArEdited = nameArProvided && submittedNameAr !== normalizeText(existing.nameAr) && !nameArCleared
  const descriptionArCleared = descriptionArProvided && !normalizeText(submittedDescriptionAr)
  const descriptionArEdited =
    descriptionArProvided &&
    Boolean(normalizeText(submittedDescriptionAr)) &&
    normalizeText(submittedDescriptionAr) !== normalizeText(existing.descriptionAr)
  const existingDescriptionArEmpty = !normalizeText(existing.descriptionAr)

  const nameEnChanged = nextNameEn !== normalizeText(existing.nameEn)
  const descriptionEnChanged = normalizeText(nextDescriptionEn) !== normalizeText(existing.descriptionEn)

  let nameAr = submittedNameAr || existing.nameAr
  let descriptionAr = submittedDescriptionAr
  let nameArManual = existing.nameArManual
  let descriptionArManual = existing.descriptionArManual

  if (nameArEdited) {
    nameArManual = true
    nameAr = submittedNameAr || existing.nameAr
  }

  if (descriptionArEdited) {
    descriptionArManual = true
    descriptionAr = submittedDescriptionAr
  }

  const shouldTranslateName =
    !nameArEdited && (nameArCleared || (nameEnChanged && !existing.nameArManual))
  // Empty or cleared Arabic descriptions should be filled from English, even when
  // older items were marked manual before a description existed.
  const shouldTranslateDescription =
    !descriptionArEdited &&
    Boolean(nextDescriptionEn) &&
    (descriptionArCleared ||
      existingDescriptionArEmpty ||
      (descriptionEnChanged && !existing.descriptionArManual))
  const shouldClearDescription =
    descriptionEnChanged &&
    !nextDescriptionEn &&
    !descriptionArEdited &&
    (!existing.descriptionArManual || existingDescriptionArEmpty || descriptionArCleared)

  if (!shouldTranslateName && !shouldTranslateDescription && !shouldClearDescription) {
    const result: Partial<ItemArabicResolution> = {}
    if (nameArEdited) {
      result.nameAr = nameAr
      result.nameArManual = true
    }
    if (descriptionArEdited) {
      result.descriptionAr = descriptionAr
      result.descriptionArManual = true
    }
    return result
  }

  if (shouldClearDescription) {
    descriptionAr = null
    descriptionArManual = false
    if (!shouldTranslateName && !shouldTranslateDescription) {
      return { descriptionAr: null, descriptionArManual: false }
    }
  }

  try {
    const translated = await translateItemEnglishToArabic({
      nameEn: shouldTranslateName ? nextNameEn : '',
      descriptionEn: shouldTranslateDescription ? nextDescriptionEn : '',
    })

    if (shouldTranslateName) {
      nameAr = translated.name_ar || existing.nameAr
      nameArManual = false
    }
    if (shouldTranslateDescription && nextDescriptionEn) {
      descriptionAr = translated.description_ar || existing.descriptionAr
      descriptionArManual = false
    }

    return {
      ...(shouldTranslateName || nameArEdited ? { nameAr, nameArManual } : {}),
      ...(shouldTranslateDescription || shouldClearDescription || descriptionArEdited
        ? { descriptionAr, descriptionArManual }
        : {}),
    }
  } catch (error) {
    console.error('[Item Arabic] Update translation failed')
    return {
      ...(nameArEdited ? { nameAr, nameArManual: true } : {}),
      ...(descriptionArEdited ? { descriptionAr, descriptionArManual: true } : {}),
      ...(shouldClearDescription ? { descriptionAr: null, descriptionArManual: false } : {}),
      translationWarning: warningFromError(error),
    }
  }
}
