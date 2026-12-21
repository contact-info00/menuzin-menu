import { GoogleGenAI, Type } from '@google/genai'

const TRANSLATE_TIMEOUT_MS = 25000
const PRIMARY_MODEL = 'gemini-3.5-flash-lite'
const FALLBACK_MODEL = 'gemini-3.5-flash'

export type GeminiTranslatorErrorCode =
  | 'missing_key'
  | 'invalid_key'
  | 'rate_limit'
  | 'timeout'
  | 'invalid_json'
  | 'empty'
  | 'request_failed'

export class GeminiTranslatorError extends Error {
  readonly code: GeminiTranslatorErrorCode

  constructor(code: GeminiTranslatorErrorCode, message: string) {
    super(message)
    this.name = 'GeminiTranslatorError'
    this.code = code
  }
}

export type ItemArabicTranslation = {
  name_ar: string
  description_ar: string
}

function getGeminiApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim()
  if (!key) {
    throw new GeminiTranslatorError(
      'missing_key',
      'Arabic translation is unavailable because the Gemini API key is not configured. The item was saved with the English text. You can enter Arabic manually.'
    )
  }
  return key
}

function containsArabicScript(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text)
}

function classifyGeminiError(error: unknown): GeminiTranslatorError {
  if (error instanceof GeminiTranslatorError) {
    return error
  }

  const status =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : undefined
  const message = error instanceof Error ? error.message : String(error ?? '')
  const lowered = message.toLowerCase()

  if (error instanceof Error && (error.name === 'AbortError' || lowered.includes('timeout'))) {
    return new GeminiTranslatorError(
      'timeout',
      'Arabic translation timed out. The item was saved with the English text. You can enter Arabic manually.'
    )
  }

  if (status === 401 || status === 403 || lowered.includes('api key') || lowered.includes('unauthenticated')) {
    return new GeminiTranslatorError(
      'invalid_key',
      'Arabic translation failed because the Gemini API key is invalid. The item was saved with the English text. You can enter Arabic manually.'
    )
  }

  if (status === 429 || lowered.includes('rate') || lowered.includes('quota')) {
    return new GeminiTranslatorError(
      'rate_limit',
      'Arabic translation is temporarily unavailable because of a rate limit. The item was saved with the English text. You can enter Arabic manually.'
    )
  }

  return new GeminiTranslatorError(
    'request_failed',
    'Arabic translation failed. The item was saved with the English text. You can enter Arabic manually.'
  )
}

function parseTranslationJson(raw: string | undefined): ItemArabicTranslation {
  if (!raw?.trim()) {
    throw new GeminiTranslatorError(
      'empty',
      'Arabic translation returned an empty response. The item was saved with the English text. You can enter Arabic manually.'
    )
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new GeminiTranslatorError(
      'invalid_json',
      'Arabic translation returned invalid JSON. The item was saved with the English text. You can enter Arabic manually.'
    )
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new GeminiTranslatorError(
      'invalid_json',
      'Arabic translation returned invalid JSON. The item was saved with the English text. You can enter Arabic manually.'
    )
  }

  const record = parsed as Record<string, unknown>
  const nameAr = typeof record.name_ar === 'string' ? record.name_ar.trim() : ''
  const descriptionAr = typeof record.description_ar === 'string' ? record.description_ar.trim() : ''

  return {
    name_ar: nameAr,
    description_ar: descriptionAr,
  }
}

async function generateTranslation(
  apiKey: string,
  model: string,
  nameEn: string,
  descriptionEn: string
): Promise<ItemArabicTranslation> {
  const ai = new GoogleGenAI({ apiKey })
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), TRANSLATE_TIMEOUT_MS)

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: JSON.stringify({
                name_en: nameEn,
                description_en: descriptionEn,
              }),
            },
          ],
        },
      ],
      config: {
        abortSignal: controller.signal,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name_ar: { type: Type.STRING },
            description_ar: { type: Type.STRING },
          },
          required: ['name_ar', 'description_ar'],
        },
        systemInstruction:
          'You translate restaurant menu item names and descriptions from English into natural, professional Arabic suitable for a restaurant menu. Preserve the actual meaning of food names. Use natural Arabic, not literal word-for-word translation. Preserve numbers, measurements, prices, and brand names. Do not invent ingredients or extra information. If a field is empty, return an empty string for that field. Return only JSON with keys name_ar and description_ar. Do not add explanations.',
      },
    })

    return parseTranslationJson(response.text)
  } finally {
    clearTimeout(timeoutId)
  }
}

/**
 * Translate English item name and description to Arabic in one Gemini request.
 * Empty English fields are returned as empty Arabic strings without inventing text.
 */
export async function translateItemEnglishToArabic(input: {
  nameEn?: string | null
  descriptionEn?: string | null
}): Promise<ItemArabicTranslation> {
  const nameEn = (input.nameEn ?? '').trim()
  const descriptionEn = (input.descriptionEn ?? '').trim()

  if (!nameEn && !descriptionEn) {
    return { name_ar: '', description_ar: '' }
  }

  const apiKey = getGeminiApiKey()
  const models = [PRIMARY_MODEL, FALLBACK_MODEL]
  let lastError: GeminiTranslatorError | null = null

  for (const model of models) {
    try {
      const translated = await generateTranslation(apiKey, model, nameEn, descriptionEn)

      if (nameEn && !translated.name_ar) {
        throw new GeminiTranslatorError(
          'empty',
          'Arabic translation returned an empty item name. The item was saved with the English text. You can enter Arabic manually.'
        )
      }

      if (nameEn && translated.name_ar && !containsArabicScript(translated.name_ar) && translated.name_ar.toLowerCase() === nameEn.toLowerCase()) {
        throw new GeminiTranslatorError(
          'empty',
          'Arabic translation did not return Arabic text for the item name. The item was saved with the English text. You can enter Arabic manually.'
        )
      }

      if (descriptionEn && !translated.description_ar) {
        throw new GeminiTranslatorError(
          'empty',
          'Arabic translation returned an empty item description. The item was saved with the English text. You can enter Arabic manually.'
        )
      }

      return {
        name_ar: nameEn ? translated.name_ar : '',
        description_ar: descriptionEn ? translated.description_ar : '',
      }
    } catch (error) {
      lastError = classifyGeminiError(error)
      if (lastError.code === 'missing_key' || lastError.code === 'invalid_key' || lastError.code === 'rate_limit') {
        throw lastError
      }
      console.error('[Gemini Translator] Request failed', { model, code: lastError.code })
    }
  }

  throw lastError ?? classifyGeminiError(new Error('request_failed'))
}
