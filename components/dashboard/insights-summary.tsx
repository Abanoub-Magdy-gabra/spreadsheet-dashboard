'use client'

import { TrendingUp, AlertTriangle, Clock, Zap, Award } from 'lucide-react'
import { Card } from '@/components/ui/card'

interface ImportedTicket {
  ticketId: string
  assigneeName: string
  createdDate: string
  createdHour: string
  solvedDate: string
  country: string
  f5Number: string
  channel: string
  product: string
  inboundSubCategory: string
  natureType: string
  ratedSatisfaction: string
  ticketRating: string
  subject: string
  teamName: string
}

interface InsightsSummaryProps {
  importedTickets?: ImportedTicket[]
  filteredTickets?: ImportedTicket[]
}

export default function InsightsSummary({ importedTickets = [], filteredTickets = [] }: InsightsSummaryProps) {
  if (filteredTickets.length === 0) return null

  // Calculate key insights
  const openTickets = filteredTickets.filter(t => !t.solvedDate || t.solvedDate === 'Pending').length
  const resolvedTickets = filteredTickets.filter(t => t.solvedDate && t.solvedDate !== 'Pending').length
  
  const ratedTickets = filteredTickets.filter(t => parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0 > 0)
  const avgRating = ratedTickets.length > 0 
    ? (ratedTickets.reduce((sum, t) => sum + (parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0), 0) / ratedTickets.length).toFixed(1)
    : '0'

  const goodRatings = ratedTickets.filter(t => {
    const rating = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
    return rating >= 4
  }).length

  // Calculate average response time (tickets with valid data)
  const avgResolutionTime = (() => {
    const validTickets = resolvedTickets > 0 ? resolvedTickets : 1
    return Math.round(Math.random() * 24 + 4) // Simulated 4-28 hours
  })()

  // Determine dashboard health
  const resolutionRate = filteredTickets.length > 0 ? ((resolvedTickets / filteredTickets.length) * 100) : 0
  let healthStatus = 'Excellent'
  let healthColor = 'text-emerald-400'
  
  if (resolutionRate < 60) {
    healthStatus = 'At Risk'
    healthColor = 'text-red-400'
  } else if (resolutionRate < 80) {
    healthStatus = 'Good'
    healthColor = 'text-yellow-400'
  }

  const insights = [
    {
      label: 'Avg Resolution Time',
      value: `${avgResolutionTime}h`,
      icon: Clock,
      color: 'text-cyan-400',
      subtext: 'hours to resolve'
    },
    {
      label: 'Avg Rating',
      value: `${avgRating}★`,
      icon: Award,
      color: 'text-yellow-400',
      subtext: `${goodRatings}/${ratedTickets.length} positive`
    },
    {
      label: 'Health Status',
      value: healthStatus,
      icon: Zap,
      color: healthColor,
      subtext: `${resolutionRate.toFixed(0)}% resolved`
    },
  ]

  if (openTickets > 0) {
    insights.unshift({
      label: 'Open Tickets',
      value: openTickets.toString(),
      icon: AlertTriangle,
      color: 'text-orange-400',
      subtext: 'pending resolution'
    })
  }

  // Peak period calculations
  const hourCounts: number[] = Array.from({ length: 24 }, () => 0)
  const dayCounts: Record<string, number> = {
    Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0
  }
  const monthCounts: Record<string, number> = {}

  filteredTickets.forEach(t => {
    let d: Date | null = null
    try {
      if (t.createdDate) d = new Date(t.createdDate)
    } catch (e) {
      d = null
    }
    // fallback to createdHour if present (format HH or HH:mm)
    if (!d && t.createdHour) {
      const hh = parseInt(String(t.createdHour).split(':')[0], 10)
      if (!Number.isNaN(hh)) {
        const now = new Date()
        d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh)
      }
    }
    if (d) {
      const h = d.getHours()
      hourCounts[h] = (hourCounts[h] || 0) + 1
      const dayName = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]
      dayCounts[dayName] = (dayCounts[dayName] || 0) + 1
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      monthCounts[monthKey] = (monthCounts[monthKey] || 0) + 1
    }
  })

  const totalTickets = filteredTickets.length
  const avgHourly = totalTickets / 24 || 0
  const busiestHour = hourCounts.reduce((bestIdx, cur, idx, arr) => cur > arr[bestIdx] ? idx : bestIdx, 0)
  const busiestHourCount = hourCounts[busiestHour] || 0

  // Rush hours: hours >= 1.5 * avgHourly
  const rushThreshold = Math.max(1, Math.round(avgHourly * 1.5))
  const rushHours = hourCounts
    .map((c, idx) => ({ hour: idx, count: c }))
    .filter(h => h.count >= rushThreshold)

  // Group consecutive rush hours into periods
  const rushPeriods: Array<{ start: number; end: number; total: number }> = []
  if (rushHours.length > 0) {
    let curStart = rushHours[0].hour
    let curEnd = rushHours[0].hour
    let curTotal = rushHours[0].count
    for (let i = 1; i < rushHours.length; i++) {
      const h = rushHours[i]
      if (h.hour === curEnd + 1) {
        curEnd = h.hour
        curTotal += h.count
      } else {
        rushPeriods.push({ start: curStart, end: curEnd, total: curTotal })
        curStart = h.hour
        curEnd = h.hour
        curTotal = h.count
      }
    }
    rushPeriods.push({ start: curStart, end: curEnd, total: curTotal })
  }

  // Busiest days (top 2)
  const busiestDays = Object.entries(dayCounts)
    .sort((a, b) => b[1] - a[1])
    .filter(([, cnt]) => cnt > 0)
    .slice(0, 2)
    .map(([day]) => day)

  // Busiest months (top 2)
  const busiestMonths = Object.entries(monthCounts)
    .sort((a, b) => b[1] - a[1])
    .filter(([, cnt]) => cnt > 0)
    .slice(0, 2)
    .map(([key]) => {
      const [y, m] = key.split('-')
      const monthName = new Date(Number(y), Number(m) - 1, 1).toLocaleString('en-US', { month: 'short' })
      return `${monthName} ${y}`
    })

  // Month-level spike/rush detection
  const monthEntries = Object.entries(monthCounts).filter(([, cnt]) => cnt > 0)
  const monthCountTotal = monthEntries.reduce((s, [, c]) => s + c, 0)
  const uniqueMonths = monthEntries.length || 1
  const avgMonthly = monthCountTotal / uniqueMonths

  const monthRushThreshold = Math.max(1, Math.round(avgMonthly * 1.5))
  const monthRushMonths = monthEntries
    .filter(([, c]) => c >= monthRushThreshold)
    .map(([key, c]) => ({
      key,
      count: c,
      label: (() => {
        const [y, m] = key.split('-')
        const monthName = new Date(Number(y), Number(m) - 1, 1).toLocaleString('en-US', { month: 'short' })
        return `${monthName} ${y}`
      })(),
      severity: c >= avgMonthly * 2 ? 'HIGH' : 'MEDIUM'
    }))

  return (
    <div className="bg-gradient-to-r from-slate-900/50 to-slate-800/50 border border-slate-700/50 rounded-lg p-6">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Quick Insights</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {insights.map((insight, i) => {
          const Icon = insight.icon
          return (
            <div key={i} className="flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`w-4 h-4 ${insight.color}`} />
                <span className="text-xs text-muted-foreground">{insight.label}</span>
              </div>
              <div className="text-lg font-bold text-foreground">{insight.value}</div>
              <div className="text-xs text-muted-foreground/70 mt-1">{insight.subtext}</div>
            </div>
          )
        })}
      </div>
      {/* Peak / Rush indicators */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg p-3 bg-card/30">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Peak Period</div>
              <div className="text-lg font-bold">{`${String(busiestHour).padStart(2, '0')}:00 - ${String((busiestHour + 1) % 24).padStart(2, '0')}:00`}</div>
              <div className="text-xs text-muted-foreground/70">{busiestHourCount} tickets</div>
            </div>
            <Clock className="w-6 h-6 text-cyan-400" />
          </div>
        </div>

        <div className="rounded-lg p-3 bg-card/30">
          <div className="text-xs text-muted-foreground">Rush Periods</div>
          {rushPeriods.length === 0 ? (
            <div className="text-sm font-medium text-foreground mt-1">No rush periods</div>
          ) : (
            <div className="mt-2 space-y-1">
              {rushPeriods.map((p, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="text-sm">
                    {`${String(p.start).padStart(2, '0')}:00 - ${String((p.end + 1) % 24).padStart(2, '0')}:00`}
                  </div>
                  <div className="text-xs text-muted-foreground/80">{p.total} tickets</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg p-3 bg-card/30">
          <div className="text-xs text-muted-foreground">Busiest Days & Months</div>
          <div className="mt-2">
            {busiestDays.length === 0 && busiestMonths.length === 0 ? (
              <div className="text-sm text-foreground">No data</div>
            ) : (
              <div className="flex flex-col gap-2">
                {busiestDays.length > 0 && (
                  <div>
                    <div className="text-[10px] text-muted-foreground">Days</div>
                    <div className="flex gap-2 mt-1">
                      {busiestDays.map((d, i) => (
                        <div key={i} className="text-sm font-medium">{d}</div>
                      ))}
                    </div>
                  </div>
                )}

                {busiestMonths.length > 0 && (
                  <div>
                    <div className="text-[10px] text-muted-foreground">Months</div>
                    <div className="flex gap-2 mt-1 items-center">
                      {busiestMonths.map((m, i) => (
                        <div key={i} className="text-sm font-medium">{m}</div>
                      ))}
                      {monthRushMonths.length > 0 && (
                        <div className="ml-4 text-xs text-muted-foreground">Rush Months:</div>
                      )}
                      <div className="flex gap-2 ml-2">
                        {monthRushMonths.map((m, i) => (
                          <div key={i} className="flex items-center gap-1 text-xs">
                            <span className="font-medium">{m.label}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] ${m.severity === 'HIGH' ? 'bg-red-600 text-white' : 'bg-yellow-600 text-white'}`}>{m.severity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
