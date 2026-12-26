export const MENU_TEMPLATE_IDS = ['classic', 'luxury-editorial'] as const

export type MenuTemplateId = (typeof MENU_TEMPLATE_IDS)[number]

export const DEFAULT_MENU_TEMPLATE_ID: MenuTemplateId = 'classic'

export const MENU_TEMPLATES: Array<{
  id: MenuTemplateId
  displayName: string
}> = [
  { id: 'classic', displayName: 'Original' },
  { id: 'luxury-editorial', displayName: 'Luxury Editorial' },
]

export function isMenuTemplateId(value: unknown): value is MenuTemplateId {
  return (
    typeof value === 'string' &&
    (MENU_TEMPLATE_IDS as readonly string[]).includes(value)
  )
}

export function parseMenuTemplateId(
  value: string | null | undefined
): MenuTemplateId {
  return isMenuTemplateId(value) ? value : DEFAULT_MENU_TEMPLATE_ID
}
