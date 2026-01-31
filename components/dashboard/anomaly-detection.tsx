'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, AlertCircle, CheckCircle, Zap } from 'lucide-react'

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

interface AnomalyDetectionProps {
  tickets?: ImportedTicket[]
}

export default function AnomalyDetection({ tickets = [] }: AnomalyDetectionProps) {
  if (tickets.length === 0) return null

  const anomalies: any[] = []

  // 1. Detect agents with unusually low resolution rate
  const agentStats = Array.from(
    tickets.reduce((acc, ticket) => {
      const agent = ticket.assigneeName || 'Unassigned'
      if (!acc.has(agent)) {
        acc.set(agent, { tickets: 0, resolved: 0 })
      }
      const stat = acc.get(agent)!
      stat.tickets++
      if (ticket.solvedDate && ticket.solvedDate !== 'Pending') stat.resolved++
      return acc
    }, new Map<string, any>())
  ).map(([name, stat]) => ({
    name,
    resolutionRate: stat.tickets > 0 ? (stat.resolved / stat.tickets) * 100 : 0,
  }))

  const avgResolution = agentStats.length > 0
    ? agentStats.reduce((sum, a) => sum + a.resolutionRate, 0) / agentStats.length
    : 0

  agentStats.forEach(agent => {
    if (agent.resolutionRate < avgResolution - 20) {
      anomalies.push({
        type: 'low-resolution',
        severity: 'high',
        title: `${agent.name} - Low Resolution Rate`,
        description: `Resolution rate ${agent.resolutionRate.toFixed(0)}% is 20%+ below average`,
        icon: AlertTriangle,
        color: 'text-red-400',
      })
    }
  })

  // 2. Detect channels with poor ratings
  const channelStats = Array.from(
    tickets.reduce((acc, ticket) => {
      const channel = ticket.channel || 'Unknown'
      if (!acc.has(channel)) {
        acc.set(channel, { count: 0, totalRating: 0, ratedCount: 0 })
      }
      const stat = acc.get(channel)!
      stat.count++
      const rating = parseFloat(ticket.ratedSatisfaction) || parseFloat(ticket.ticketRating) || 0
      if (rating > 0) {
        stat.totalRating += rating
        stat.ratedCount++
      }
      return acc
    }, new Map<string, any>())
  ).map(([name, stat]) => ({
    name,
    avgRating: stat.ratedCount > 0 ? stat.totalRating / stat.ratedCount : 0,
  }))

  const avgRating = channelStats.length > 0
    ? channelStats.reduce((sum, c) => sum + c.avgRating, 0) / channelStats.length
    : 0

  channelStats.forEach(channel => {
    if (channel.avgRating < avgRating - 0.5 && channel.avgRating > 0) {
      anomalies.push({
        type: 'poor-rating',
        severity: 'medium',
        title: `${channel.name} Channel - Poor Ratings`,
        description: `Average rating ${channel.avgRating.toFixed(1)}★ is below team average`,
        icon: AlertCircle,
        color: 'text-orange-400',
      })
    }
  })

  // 3. Detect unrated tickets (possible data quality issue)
  const unratedCount = tickets.filter(t => !parseFloat(t.ratedSatisfaction) && !parseFloat(t.ticketRating)).length
  if (unratedCount > tickets.length * 0.3) {
    anomalies.push({
      type: 'unrated',
      severity: 'medium',
      title: 'High Unrated Tickets',
      description: `${Math.round((unratedCount / tickets.length) * 100)}% of tickets lack ratings`,
      icon: AlertCircle,
      color: 'text-yellow-400',
    })
  }

  // 4. Detect high volume days (spikes)
  const ticketsPerDay = Array.from(
    tickets.reduce((acc, ticket) => {
      const date = ticket.createdDate.split('T')[0]
      acc.set(date, (acc.get(date) || 0) + 1)
      return acc
    }, new Map<string, number>())
  )
  const avgDaily = ticketsPerDay.length > 0 ? ticketsPerDay.reduce((sum, [, count]) => sum + count, 0) / ticketsPerDay.length : 0
  const peakDay = Math.max(...ticketsPerDay.map(([, count]) => count))
  
  if (peakDay > avgDaily * 1.5) {
    anomalies.push({
      type: 'volume-spike',
      severity: 'low',
      title: 'Volume Spike Detected',
      description: `Peak volume ${Math.round(peakDay)} is ${Math.round((peakDay / avgDaily) * 100)}% above average`,
      icon: Zap,
      color: 'text-blue-400',
    })
  }

  if (anomalies.length === 0) {
    return (
      <Card className="p-6 border-border/50 border-emerald-500/30 bg-emerald-500/5">
        <div className="flex items-center gap-3">
          <CheckCircle className="w-6 h-6 text-emerald-400" />
          <div>
            <h3 className="text-sm font-semibold text-emerald-400">No Anomalies Detected</h3>
            <p className="text-xs text-muted-foreground">All metrics are within normal ranges</p>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6 border-border/50">
      <h3 className="text-sm font-semibold text-foreground mb-4">Anomaly Detection</h3>
      <div className="space-y-3">
        {anomalies.map((anomaly, idx) => {
          const Icon = anomaly.icon
          return (
            <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-card/50 border border-border/20 hover:bg-card transition">
              <Icon className={`w-5 h-5 ${anomaly.color} mt-0.5 flex-shrink-0`} />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-foreground">{anomaly.title}</p>
                  <Badge variant="outline" className="text-xs">
                    {anomaly.severity.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{anomaly.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
