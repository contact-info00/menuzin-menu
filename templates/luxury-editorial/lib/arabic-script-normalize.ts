/**
 * Compatible copy of the existing platform helper.
 * NFKC maps Arabic Presentation Forms back to standard letters.
 */
export function normalizeArabicScriptForDisplay(text: string): string {
  if (!text) {
    return text
  }

  return text.normalize('NFKC')
}
