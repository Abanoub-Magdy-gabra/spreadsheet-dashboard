'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TrendingUp, TrendingDown, AlertTriangle, Zap, Target } from 'lucide-react'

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

interface PerformanceHeatmapProps {
  tickets?: ImportedTicket[]
}

export default function PerformanceHeatmap({ tickets = [] }: PerformanceHeatmapProps) {
  if (tickets.length === 0) return null

  // Create agent x metric heatmap
  const agents = Array.from(new Set(tickets.map(t => t.assigneeName || 'Unassigned')))
  
  const agentMetrics = agents.map(agent => {
    const agentTickets = tickets.filter(t => (t.assigneeName || 'Unassigned') === agent)
    const resolved = agentTickets.filter(t => t.solvedDate && t.solvedDate !== 'Pending').length
    const ratedTickets = agentTickets.filter(t => parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0 > 0)
    const avgRating = ratedTickets.length > 0
      ? ratedTickets.reduce((sum, t) => sum + (parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0), 0) / ratedTickets.length
      : 0

    return {
      agent,
      tickets: agentTickets.length,
      resolutionRate: agentTickets.length > 0 ? (resolved / agentTickets.length) * 100 : 0,
      avgRating: avgRating.toFixed(1),
      ratedCount: ratedTickets.length,
    }
  }).sort((a, b) => b.resolutionRate - a.resolutionRate)

  const getHeatColor = (value: number, type: 'resolution' | 'rating') => {
    if (type === 'resolution') {
      if (value >= 90) return 'bg-emerald-600'
      if (value >= 70) return 'bg-emerald-500'
      if (value >= 50) return 'bg-yellow-500'
      if (value >= 30) return 'bg-orange-500'
      return 'bg-red-600'
    } else {
      const rating = parseFloat(value as any)
      if (rating >= 4.5) return 'bg-emerald-600'
      if (rating >= 4) return 'bg-emerald-500'
      if (rating >= 3.5) return 'bg-yellow-500'
      if (rating >= 3) return 'bg-orange-500'
      return 'bg-red-600'
    }
  }

  const metrics = [
    {
      label: 'Resolution Rate',
      key: 'resolutionRate',
      format: (v: any) => `${Math.round(parseFloat(v))}%`,
      type: 'resolution' as const,
    },
    {
      label: 'Avg Rating',
      key: 'avgRating',
      format: (v: any) => `${v}★`,
      type: 'rating' as const,
    },
  ]

  return (
    <Card className="p-6 border-border/50">
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-2">Agent Performance Heatmap</h3>
        <p className="text-xs text-muted-foreground">Color intensity indicates performance level</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/30">
              <th className="text-left py-2 px-3 text-muted-foreground font-medium">Agent</th>
              {metrics.map((metric) => (
                <th key={metric.key} className="text-center py-2 px-3 text-muted-foreground font-medium">
                  {metric.label}
                </th>
              ))}
              <th className="text-center py-2 px-3 text-muted-foreground font-medium">Tickets</th>
            </tr>
          </thead>
          <tbody>
            {agentMetrics.map((agent, idx) => (
              <tr key={idx} className="border-b border-border/20 hover:bg-card/30 transition">
                <td className="py-3 px-3 text-foreground font-medium truncate">{agent.agent}</td>
                {metrics.map((metric) => {
                  const value = agent[metric.key as keyof typeof agent]
                  return (
                    <td key={metric.key} className="py-3 px-3 text-center">
                      <div className={`inline-block px-3 py-1 rounded font-semibold text-white text-xs ${getHeatColor(parseFloat(value as string), metric.type)}`}>
                        {metric.format(value)}
                      </div>
                    </td>
                  )
                })}
                <td className="py-3 px-3 text-center text-muted-foreground">{agent.tickets}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
