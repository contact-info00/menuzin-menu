import { trimText } from '@/lib/manual-arabic-fields'
import {
  GeminiTranslatorError,
  translateEnglishNameToArabic,
  type TranslationEntityNoun,
} from '@/lib/gemini-translator'

export type NamedArabicEntity = Exclude<TranslationEntityNoun, 'item'>

export type NamedArabicResolution = {
  nameAr: string
  nameArManual: boolean
  translationWarning?: string
}

function normalizeText(value: string | null | undefined): string {
  return (value ?? '').trim()
}

function warningFromError(error: unknown, entityNoun: NamedArabicEntity): string {
  if (error instanceof GeminiTranslatorError) {
    return error.message
  }
  return `Arabic translation failed. The ${entityNoun} was saved with the English text. You can enter Arabic manually.`
}

export async function resolveNamedArabicForCreate(input: {
  nameEn: string
  nameAr?: unknown
  entityNoun: NamedArabicEntity
}): Promise<NamedArabicResolution> {
  const nameEn = normalizeText(input.nameEn)
  const submittedNameAr = trimText(input.nameAr)
  const nameArManual = submittedNameAr.length > 0

  if (nameArManual) {
    return {
      nameAr: submittedNameAr,
      nameArManual: true,
    }
  }

  try {
    const translatedNameAr = await translateEnglishNameToArabic({
      nameEn,
      entityNoun: input.entityNoun,
    })

    return {
      nameAr: translatedNameAr || nameEn,
      nameArManual: false,
    }
  } catch (error) {
    console.error(`[${input.entityNoun} Arabic] Create translation failed`)
    return {
      nameAr: nameEn,
      nameArManual: false,
      translationWarning: warningFromError(error, input.entityNoun),
    }
  }
}

export async function resolveNamedArabicForUpdate(input: {
  existing: {
    nameEn: string
    nameAr: string
    nameArManual: boolean
  }
  body: Record<string, unknown>
  entityNoun: NamedArabicEntity
}): Promise<Partial<NamedArabicResolution>> {
  const { existing, body, entityNoun } = input
  const nextNameEn = body.nameEn !== undefined ? trimText(body.nameEn) : existing.nameEn
  const nameArProvided = body.nameAr !== undefined
  const submittedNameAr = nameArProvided ? trimText(body.nameAr) : existing.nameAr

  const nameArCleared = nameArProvided && !submittedNameAr
  const nameArEdited =
    nameArProvided && submittedNameAr !== normalizeText(existing.nameAr) && !nameArCleared
  const nameEnChanged = nextNameEn !== normalizeText(existing.nameEn)

  let nameAr = submittedNameAr || existing.nameAr
  let nameArManual = existing.nameArManual

  if (nameArEdited) {
    return {
      nameAr: submittedNameAr,
      nameArManual: true,
    }
  }

  const shouldTranslateName =
    !nameArEdited && (nameArCleared || (nameEnChanged && !existing.nameArManual))

  if (!shouldTranslateName) {
    return {}
  }

  try {
    const translatedNameAr = await translateEnglishNameToArabic({
      nameEn: nextNameEn,
      entityNoun,
    })

    nameAr = translatedNameAr || existing.nameAr
    nameArManual = false

    return { nameAr, nameArManual }
  } catch (error) {
    console.error(`[${entityNoun} Arabic] Update translation failed`)
    return {
      translationWarning: warningFromError(error, entityNoun),
    }
  }
}
