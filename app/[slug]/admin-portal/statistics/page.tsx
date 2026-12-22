'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

interface PeriodTotals {
  today: number
  last7Days: number
  last30Days: number
  allTime: number
}

interface Statistics {
  linkOpens: PeriodTotals
  menuOpens: PeriodTotals
  feedbackOpens: PeriodTotals
  dailyLinkOpens: { date: string; count: number }[]
  funnel: {
    menuFromLink: number
    feedbackFromMenu: number
    submittedFromFeedbackPage: number
  }
  feedback: {
    total: number
    last30Days: number
    averageStaff: number
    averageService: number
    averageHygiene: number
    withComment: number
  }
  menu: {
    sections: number
    categories: number
    activeItems: number
    inactiveItems: number
  }
}

const cardStyle = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #D1D5DB',
  borderRadius: '0.75rem',
  padding: '1.25rem',
  boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
}

export default function StatisticsPage() {
  const router = useRouter()
  const params = useParams()
  const slug = params.slug as string
  const [stats, setStats] = useState<Statistics | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/admin/statistics')
        if (response.ok) {
          setStats(await response.json())
        }
      } catch (error) {
        console.error('Error loading statistics:', error)
      } finally {
        setIsLoading(false)
      }
    }
    void load()
  }, [])

  const maxDaily = Math.max(1, ...(stats?.dailyLinkOpens.map((day) => day.count) || [1]))

  return (
    <div className="min-h-screen p-2 sm:p-4" style={{ backgroundColor: '#F7F9F8' }}>
      <div className="max-w-6xl mx-auto">
        <div className="admin-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 sm:mb-6" style={cardStyle}>
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold" style={{ color: '#0F172A' }}>Statistics</h1>
            <p className="text-sm mt-1" style={{ color: '#475569' }}>
              Link opens are counted from the welcome page. Counts start when this feature is live.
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
            }}
            size="sm"
          >
            Back
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12" style={{ color: '#475569' }}>Loading statistics...</div>
        ) : !stats ? (
          <div className="text-center py-12" style={{ color: '#475569' }}>Could not load statistics.</div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            <section>
              <h2 className="text-lg font-bold mb-3" style={{ color: '#0F172A' }}>Link opens</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <StatCard label="Today" value={stats.linkOpens.today} />
                <StatCard label="Last 7 days" value={stats.linkOpens.last7Days} />
                <StatCard label="Last 30 days" value={stats.linkOpens.last30Days} />
                <StatCard label="All time" value={stats.linkOpens.allTime} />
              </div>
            </section>

            <section style={cardStyle}>
              <h2 className="text-lg font-bold mb-3" style={{ color: '#0F172A' }}>Customer path</h2>
              <Metric label="Menu opens compared with link opens" value={`${stats.funnel.menuFromLink}%`} />
              <Metric label="Feedback page opens compared with menu opens" value={`${stats.funnel.feedbackFromMenu}%`} />
              <Metric label="Submitted feedback compared with feedback page opens" value={`${stats.funnel.submittedFromFeedbackPage}%`} />
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div style={cardStyle}>
                <h2 className="text-lg font-bold mb-3" style={{ color: '#0F172A' }}>Menu opens</h2>
                <PeriodRow totals={stats.menuOpens} />
              </div>
              <div style={cardStyle}>
                <h2 className="text-lg font-bold mb-3" style={{ color: '#0F172A' }}>Feedback page opens</h2>
                <PeriodRow totals={stats.feedbackOpens} />
              </div>
            </section>

            <section style={cardStyle}>
              <h2 className="text-lg font-bold mb-4" style={{ color: '#0F172A' }}>Link opens in the last 14 days</h2>
              <div className="flex items-end gap-1 sm:gap-2 h-36">
                {stats.dailyLinkOpens.map((day) => (
                  <div key={day.date} className="flex-1 flex flex-col items-center justify-end h-full">
                    <span className="text-[10px] sm:text-xs mb-1" style={{ color: '#475569' }}>{day.count}</span>
                    <div
                      className="w-full rounded-t"
                      style={{
                        height: `${Math.max(6, (day.count / maxDaily) * 100)}%`,
                        backgroundColor: day.count > 0 ? '#27C499' : '#E5E7EB',
                      }}
                    />
                    <span className="text-[10px] mt-1" style={{ color: '#64748B' }}>{day.date.slice(5)}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div style={cardStyle}>
                <h2 className="text-lg font-bold mb-3" style={{ color: '#0F172A' }}>Feedback</h2>
                <Metric label="Total feedback" value={String(stats.feedback.total)} />
                <Metric label="Last 30 days" value={String(stats.feedback.last30Days)} />
                <Metric label="With a comment" value={String(stats.feedback.withComment)} />
                <Metric label="Average staff rating" value={stats.feedback.averageStaff.toFixed(1)} />
                <Metric label="Average service rating" value={stats.feedback.averageService.toFixed(1)} />
                <Metric label="Average hygiene rating" value={stats.feedback.averageHygiene.toFixed(1)} />
              </div>
              <div style={cardStyle}>
                <h2 className="text-lg font-bold mb-3" style={{ color: '#0F172A' }}>Menu</h2>
                <Metric label="Active sections" value={String(stats.menu.sections)} />
                <Metric label="Active categories" value={String(stats.menu.categories)} />
                <Metric label="Active items" value={String(stats.menu.activeItems)} />
                <Metric label="Hidden items" value={String(stats.menu.inactiveItems)} />
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div style={cardStyle}>
      <div className="text-sm" style={{ color: '#475569' }}>{label}</div>
      <div className="text-2xl sm:text-3xl font-bold mt-1" style={{ color: '#0F172A' }}>{value}</div>
    </div>
  )
}

function PeriodRow({ totals }: { totals: PeriodTotals }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Metric label="Today" value={String(totals.today)} />
      <Metric label="Last 7 days" value={String(totals.last7Days)} />
      <Metric label="Last 30 days" value={String(totals.last30Days)} />
      <Metric label="All time" value={String(totals.allTime)} />
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b last:border-b-0" style={{ borderColor: '#E5E7EB' }}>
      <span className="text-sm" style={{ color: '#475569' }}>{label}</span>
      <span className="font-semibold" style={{ color: '#0F172A' }}>{value}</span>
    </div>
  )
}
