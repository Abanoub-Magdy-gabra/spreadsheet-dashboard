'use client'

import { TrendingUp, Clock, CheckCircle, AlertCircle, ThumbsUp, ThumbsDown, Users, Zap, Gauge, Target } from 'lucide-react'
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

interface MetricsGridProps {
  tickets?: ImportedTicket[]
}

export default function MetricsGrid({ tickets = [] }: MetricsGridProps) {
  // Calculate metrics from imported tickets
  const totalTickets = tickets.length
  const resolvedTickets = tickets.filter(t => t.solvedDate && t.solvedDate !== 'Pending').length
  const openTickets = totalTickets - resolvedTickets
  
  // Calculate good vs bad satisfaction (good >= 4, bad < 4)
  // Only count tickets that have a rating value - try ratedSatisfaction first, then ticketRating
  const ratedTickets = tickets.filter(t => {
    const rating = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
    return rating > 0
  })
  const ratedTicketsCount = ratedTickets.length
  
  const goodSatisfactionCount = ratedTickets.filter(t => {
    const rating = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
    return rating >= 4
  }).length
  const badSatisfactionCount = ratedTickets.filter(t => {
    const rating = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
    return rating < 4
  }).length
  
  // Calculate percentages from 100% (only good vs bad)
  const goodSatisfactionRate = ratedTicketsCount > 0 ? ((goodSatisfactionCount / ratedTicketsCount) * 100).toFixed(1) : '0'
  const badSatisfactionRate = ratedTicketsCount > 0 ? ((badSatisfactionCount / ratedTicketsCount) * 100).toFixed(1) : '0'

  // Calculate resolution rate
  const resolutionRate = totalTickets > 0 ? ((resolvedTickets / totalTickets) * 100).toFixed(1) : '0'

  // Count unique assignees and teams
  const uniqueAssignees = new Set(tickets.map(t => t.assigneeName)).size
  const uniqueTeams = new Set(tickets.map(t => t.teamName)).size

  // Calculate average satisfaction
  const avgSatisfaction = ratedTickets.length > 0 
    ? (ratedTickets.reduce((sum, t) => sum + (parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0), 0) / ratedTickets.length).toFixed(1)
    : '0'

  // Calculate agent productivity
  const agentProductivity = totalTickets > 0 ? (totalTickets / uniqueAssignees).toFixed(1) : '0'

  // Calculate first contact resolution (using solved date as proxy)
  const fcr = totalTickets > 0 ? ((resolvedTickets / totalTickets) * 100).toFixed(1) : '0'

  // Count high satisfaction tickets
  const highSatisfactionCount = ratedTickets.filter(t => {
    const rating = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
    return rating >= 4.5
  }).length
  const highSatisfactionRate = ratedTickets.length > 0 ? ((highSatisfactionCount / ratedTickets.length) * 100).toFixed(1) : '0'

  const metrics = [
    {
      label: 'Total Tickets',
      value: totalTickets.toLocaleString(),
      change: openTickets > 0 ? `${openTickets} open` : '✓ All Resolved',
      icon: AlertCircle,
      color: openTickets > 0 ? 'text-blue-400' : 'text-emerald-400',
    },
    {
      label: 'Resolution Rate',
      value: `${resolutionRate}%`,
      change: `${resolvedTickets} resolved`,
      icon: CheckCircle,
      color: 'text-emerald-400',
    },
    {
      label: 'Good Satisfaction',
      value: `${goodSatisfactionRate}%`,
      change: `${goodSatisfactionCount} of ${ratedTicketsCount}`,
      icon: ThumbsUp,
      color: 'text-emerald-400',
    },
    {
      label: 'Bad Satisfaction',
      value: `${badSatisfactionRate}%`,
      change: `${badSatisfactionCount} of ${ratedTicketsCount}`,
      icon: ThumbsDown,
      color: 'text-red-400',
    },
    {
      label: 'Avg Rating',
      value: `${avgSatisfaction}/5`,
      change: ratedTicketsCount > 0 ? `${ratedTicketsCount} rated` : 'No ratings',
      icon: TrendingUp,
      color: 'text-yellow-400',
    },
    {
      label: 'Team Members',
      value: uniqueAssignees.toLocaleString(),
      change: `${uniqueTeams} teams`,
      icon: Users,
      color: 'text-cyan-400',
    },
    {
      label: 'Agent Productivity',
      value: `${agentProductivity}`,
      change: `tickets per agent`,
      icon: Gauge,
      color: 'text-violet-400',
    },
    {
      label: 'Excellence Rate',
      value: `${highSatisfactionRate}%`,
      change: `${highSatisfactionCount} highly rated`,
      icon: Target,
      color: 'text-pink-400',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric, i) => {
        const Icon = metric.icon
        return (
          <Card key={i} className="p-5 hover:bg-card/80 transition-all border-border/50 hover:border-border hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wider">{metric.label}</p>
                <h3 className="text-xl font-bold text-foreground mb-2">{metric.value}</h3>
                <p className="text-xs text-emerald-400/80">{metric.change}</p>
              </div>
              <Icon className={`w-7 h-7 ${metric.color} opacity-50 flex-shrink-0`} />
            </div>
          </Card>
        )
      })}
    </div>
  )
}
