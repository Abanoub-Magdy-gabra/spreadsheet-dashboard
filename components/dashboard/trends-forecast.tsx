'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Zap } from 'lucide-react'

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

interface TrendsAndForecastProps {
  tickets?: ImportedTicket[]
}

export default function TrendsAndForecast({ tickets = [] }: TrendsAndForecastProps) {
  if (tickets.length === 0) return null

  // Get trend data by day
  const trendData = Array.from(
    tickets.reduce((acc, ticket) => {
      try {
        const date = new Date(ticket.createdDate)
        const dateStr = date.toISOString().split('T')[0]
        if (!acc.has(dateStr)) {
          acc.set(dateStr, {
            date: dateStr,
            tickets: 0,
            resolved: 0,
            avgRating: 0,
            ratedCount: 0,
          })
        }
        const data = acc.get(dateStr)!
        data.tickets++
        if (ticket.solvedDate && ticket.solvedDate !== 'Pending') data.resolved++
        const rating = parseFloat(ticket.ratedSatisfaction) || parseFloat(ticket.ticketRating) || 0
        if (rating > 0) {
          data.avgRating += rating
          data.ratedCount++
        }
        return acc
      } catch (e) {
        return acc
      }
    }, new Map<string, any>())
  )
    .map(([, data]) => ({
      ...data,
      resolutionRate: data.tickets > 0 ? Math.round((data.resolved / data.tickets) * 100) : 0,
      avgRating: data.ratedCount > 0 ? (data.avgRating / data.ratedCount).toFixed(1) : '0',
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  // Calculate trend indicators
  const avgTicketsPerDay = trendData.length > 0 ? Math.round(trendData.reduce((sum, d) => sum + d.tickets, 0) / trendData.length) : 0
  const latestResolutionRate = trendData.length > 0 ? trendData[trendData.length - 1].resolutionRate : 0
  const earliestResolutionRate = trendData.length > 0 ? trendData[0].resolutionRate : 0
  const rateChange = latestResolutionRate - earliestResolutionRate

  const topPerformingDay = trendData.length > 0 ? trendData.reduce((max, d) => d.avgRating > max.avgRating ? d : max) : null

  // SLA Metrics
  const slaTarget = 85
  const slaCompliance = latestResolutionRate >= slaTarget
  const meetsTarget = trendData.filter(d => d.resolutionRate >= slaTarget).length

  return (
    <div className="space-y-6">
      <Card className="p-6 border-border/50">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-1">Trend Analysis & Forecast</h3>
            <p className="text-xs text-muted-foreground">{trendData.length} days of data</p>
          </div>
          <div className="flex gap-2">
            <Badge variant={slaCompliance ? 'default' : 'destructive'}>
              {slaCompliance ? '✓' : '✗'} SLA {slaTarget}%
            </Badge>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,100,100,0.2)" />
            <XAxis dataKey="date" stroke="rgba(150,150,150,0.6)" tick={{ fontSize: 12 }} />
            <YAxis stroke="rgba(150,150,150,0.6)" />
            <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }} />
            <Legend />
            <Line type="monotone" dataKey="tickets" stroke="#3b82f6" name="Tickets Created" strokeWidth={2} />
            <Line type="monotone" dataKey="resolutionRate" stroke="#10b981" name="Resolution %" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border-border/50">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Avg Tickets/Day</p>
              <h3 className="text-2xl font-bold text-foreground">{avgTicketsPerDay}</h3>
            </div>
            <Zap className="w-5 h-5 text-cyan-400 opacity-60" />
          </div>
        </Card>

        <Card className="p-4 border-border/50">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Resolution Trend</p>
              <h3 className="text-2xl font-bold text-foreground">{rateChange > 0 ? '+' : ''}{rateChange}%</h3>
              <p className="text-xs text-muted-foreground mt-1">{rateChange > 0 ? '📈 Improving' : '📉 Declining'}</p>
            </div>
            {rateChange > 0 ? <TrendingUp className="w-5 h-5 text-emerald-400 opacity-60" /> : <TrendingDown className="w-5 h-5 text-red-400 opacity-60" />}
          </div>
        </Card>

        <Card className="p-4 border-border/50">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">SLA Compliance</p>
              <h3 className="text-2xl font-bold text-foreground">{Math.round((meetsTarget / trendData.length) * 100)}%</h3>
              <p className="text-xs text-muted-foreground mt-1">{meetsTarget}/{trendData.length} days</p>
            </div>
            <Badge variant={slaCompliance ? 'default' : 'destructive'} className="text-xs">
              {slaCompliance ? 'On Track' : 'Below Target'}
            </Badge>
          </div>
        </Card>

        <Card className="p-4 border-border/50">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Best Day Rating</p>
              <h3 className="text-2xl font-bold text-foreground">{topPerformingDay?.avgRating}★</h3>
              <p className="text-xs text-muted-foreground mt-1">{topPerformingDay?.date}</p>
            </div>
            <div className="text-xl">⭐</div>
          </div>
        </Card>
      </div>
    </div>
  )
}
