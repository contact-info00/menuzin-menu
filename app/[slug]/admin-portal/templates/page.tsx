'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Check, LayoutTemplate } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  adminNotifyError,
  adminNotifySuccess,
} from '@/lib/admin-notifications'
import {
  DEFAULT_MENU_TEMPLATE_ID,
  MENU_TEMPLATES,
  parseMenuTemplateId,
  type MenuTemplateId,
} from '@/lib/menu-template'
import { SettingsSkeleton } from '../components/admin-skeleton'

const TEMPLATE_DETAILS: Record<
  MenuTemplateId,
  { description: string }
> = {
  classic: {
    description: 'The current welcome page and menu used by this restaurant.',
  },
  'luxury-editorial': {
    description: 'A dark editorial welcome and menu with its own typography and layout.',
  },
}

export default function TemplatesPage() {
  const router = useRouter()
  const params = useParams()
  const slug = params.slug as string
  const [selectedId, setSelectedId] = useState<MenuTemplateId>(DEFAULT_MENU_TEMPLATE_ID)
  const [isLoading, setIsLoading] = useState(true)
  const [savingId, setSavingId] = useState<MenuTemplateId | null>(null)

  const handleAuthError = useCallback(async (response: Response, errorData: { error?: string; message?: string }) => {
    if (response.status !== 401 && response.status !== 403) {
      return false
    }

    if (errorData.error === 'SESSION_RESTAURANT_MISMATCH') {
      try {
        await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' })
      } catch {
        // Ignore logout errors
      }
      adminNotifyError('You are logged into another restaurant. Please login again.')
    } else {
      adminNotifyError(errorData.message || 'Session expired. Please login again.')
    }

    router.push(`/${slug}/admin-portal/login`)
    return true
  }, [router, slug])

  useEffect(() => {
    const loadTemplate = async () => {
      try {
        const response = await fetch(`/api/admin/template?slug=${encodeURIComponent(slug)}`, {
          cache: 'no-store',
          credentials: 'include',
        })
        const data = await response.json().catch(() => ({}))

        if (!response.ok) {
          if (await handleAuthError(response, data)) return
          adminNotifyError(data.message || 'Failed to load templates')
          return
        }

        setSelectedId(parseMenuTemplateId(data.menuTemplateId))
      } catch (error) {
        console.error('Error loading templates:', error)
        adminNotifyError('Failed to load templates')
      } finally {
        setIsLoading(false)
      }
    }

    void loadTemplate()
  }, [handleAuthError, slug])

  const handleSelect = async (templateId: MenuTemplateId) => {
    if (savingId || templateId === selectedId) return

    const previousId = selectedId
    setSelectedId(templateId)
    setSavingId(templateId)

    try {
      const response = await fetch('/api/admin/template', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ slug, menuTemplateId: templateId }),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setSelectedId(previousId)
        if (await handleAuthError(response, data)) return
        adminNotifyError(data.message || 'Failed to save template')
        return
      }

      setSelectedId(parseMenuTemplateId(data.menuTemplateId))
      adminNotifySuccess(
        `${MENU_TEMPLATES.find((template) => template.id === templateId)?.displayName || 'Template'} saved`
      )
    } catch (error) {
      console.error('Error saving template:', error)
      setSelectedId(previousId)
      adminNotifyError('Failed to save template')
    } finally {
      setSavingId(null)
    }
  }

  if (isLoading) {
    return <SettingsSkeleton />
  }

  return (
    <div className="min-h-screen p-2 sm:p-4" style={{ backgroundColor: '#F7F9F8' }}>
      <div className="max-w-4xl mx-auto">
        <div
          className="admin-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 mb-4 sm:mb-6"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #D1D5DB',
            borderRadius: '0.75rem',
            padding: '1rem 1.5rem',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          }}
        >
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold" style={{ color: '#0F172A' }}>
              Templates
            </h1>
            <p className="mt-1 text-sm" style={{ color: '#475569' }}>
              Choose the welcome and menu design for this restaurant.
            </p>
          </div>
          <Button
            onClick={() => router.push(`/${slug}/admin-portal`)}
            style={{
              backgroundColor: '#27C499',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem 1rem',
              fontWeight: '500',
              cursor: 'pointer',
              fontSize: '0.875rem',
            }}
            className="w-full sm:w-auto"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#20B08A'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#27C499'
            }}
          >
            Back
          </Button>
        </div>

        <div
          className="admin-card mb-4 sm:mb-6"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #D1D5DB',
            borderRadius: '0.75rem',
            padding: '1rem 1.5rem',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          }}
        >
          <p style={{ color: '#475569' }}>
            The public welcome and menu pages use the template saved here. Luxury Editorial keeps its own colors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MENU_TEMPLATES.map((template) => {
            const isSelected = selectedId === template.id
            const isSaving = savingId === template.id

            return (
              <button
                key={template.id}
                type="button"
                onClick={() => handleSelect(template.id)}
                disabled={Boolean(savingId)}
                className="admin-card text-left group transition-all hover:scale-[1.02]"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: isSelected ? '2px solid #27C499' : '1px solid #D1D5DB',
                  borderRadius: '0.75rem',
                  padding: '1.5rem',
                  boxShadow: isSelected
                    ? '0 0 0 3px rgba(39, 196, 153, 0.18)'
                    : '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                  cursor: savingId ? 'wait' : 'pointer',
                  opacity: savingId && !isSaving ? 0.7 : 1,
                }}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <LayoutTemplate
                    className="w-8 h-8 group-hover:scale-110 transition-transform"
                    style={{ color: '#27C499' }}
                  />
                  {isSelected && (
                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full"
                      style={{ backgroundColor: '#E8F8F3', color: '#0F766E' }}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Selected
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold mb-2" style={{ color: '#0F172A' }}>
                  {template.displayName}
                </h2>
                <p style={{ color: '#475569' }}>{TEMPLATE_DETAILS[template.id].description}</p>
                {isSaving && (
                  <p className="mt-3 text-sm font-medium" style={{ color: '#0F766E' }}>
                    Saving...
                  </p>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
