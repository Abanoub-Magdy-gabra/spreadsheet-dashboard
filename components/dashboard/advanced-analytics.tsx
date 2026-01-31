'use client'

import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from 'recharts'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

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

interface AdvancedAnalyticsProps {
  tickets?: ImportedTicket[]
}

export default function AdvancedAnalytics({ tickets = [] }: AdvancedAnalyticsProps) {
  if (tickets.length === 0) return null

  // Agent Performance Leaderboard
  const agentStats = Array.from(
    tickets.reduce((acc, ticket) => {
      const agent = ticket.assigneeName || 'Unassigned'
      if (!acc.has(agent)) {
        acc.set(agent, {
          name: agent,
          tickets: 0,
          resolved: 0,
          avgRating: 0,
          totalRating: 0,
          ratedCount: 0,
        })
      }
      const stat = acc.get(agent)!
      stat.tickets++
      if (ticket.solvedDate && ticket.solvedDate !== 'Pending') stat.resolved++
      const rating = parseFloat(ticket.ratedSatisfaction) || parseFloat(ticket.ticketRating) || 0
      if (rating > 0) {
        stat.totalRating += rating
        stat.ratedCount++
      }
      return acc
    }, new Map<string, any>())
  )
    .map(([, stat]) => ({
      ...stat,
      resolutionRate: stat.tickets > 0 ? Math.round((stat.resolved / stat.tickets) * 100) : 0,
      avgRating: stat.ratedCount > 0 ? (stat.totalRating / stat.ratedCount).toFixed(1) : '0',
    }))
    .sort((a, b) => parseFloat(b.avgRating) - parseFloat(a.avgRating))
    .slice(0, 5)

  // Channel Distribution
  const channelData = Array.from(
    tickets.reduce((acc, ticket) => {
      const channel = ticket.channel || 'Unknown'
      if (!acc.has(channel)) {
        acc.set(channel, { channel, count: 0, resolved: 0, avgRating: 0, ratedCount: 0 })
      }
      const stat = acc.get(channel)!
      stat.count++
      if (ticket.solvedDate && ticket.solvedDate !== 'Pending') stat.resolved++
      const rating = parseFloat(ticket.ratedSatisfaction) || parseFloat(ticket.ticketRating) || 0
      if (rating > 0) {
        stat.avgRating += rating
        stat.ratedCount++
      }
      return acc
    }, new Map<string, any>())
  ).map(([, stat]) => ({
    ...stat,
    avgRating: stat.ratedCount > 0 ? (stat.avgRating / stat.ratedCount).toFixed(1) : '0',
  }))

  // Product Performance
  const productData = Array.from(
    tickets.reduce((acc, ticket) => {
      const product = ticket.product || 'General'
      if (!acc.has(product)) {
        acc.set(product, { product, tickets: 0, resolved: 0, avgRating: 0, ratedCount: 0 })
      }
      const stat = acc.get(product)!
      stat.tickets++
      if (ticket.solvedDate && ticket.solvedDate !== 'Pending') stat.resolved++
      const rating = parseFloat(ticket.ratedSatisfaction) || parseFloat(ticket.ticketRating) || 0
      if (rating > 0) {
        stat.avgRating += rating
        stat.ratedCount++
      }
      return acc
    }, new Map<string, any>())
  )
    .map(([, stat]) => ({
      ...stat,
      resolutionRate: stat.tickets > 0 ? Math.round((stat.resolved / stat.tickets) * 100) : 0,
      avgRating: stat.ratedCount > 0 ? (stat.avgRating / stat.ratedCount).toFixed(1) : '0',
    }))
    .sort((a, b) => b.tickets - a.tickets)

  // Rating Distribution
  const ratingDistribution = [
    { range: '5.0★', count: tickets.filter(t => {
      const r = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
      return r >= 4.5
    }).length },
    { range: '4.0-4.4★', count: tickets.filter(t => {
      const r = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
      return r >= 4.0 && r < 4.5
    }).length },
    { range: '3.0-3.9★', count: tickets.filter(t => {
      const r = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
      return r >= 3.0 && r < 4.0
    }).length },
    { range: '2.0-2.9★', count: tickets.filter(t => {
      const r = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
      return r >= 2.0 && r < 3.0
    }).length },
    { range: '1.0-1.9★', count: tickets.filter(t => {
      const r = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
      return r >= 1.0 && r < 2.0
    }).length },
  ]

  // Status Distribution
  const statusData = [
    { name: 'Open', value: tickets.filter(t => !t.solvedDate || t.solvedDate === 'Pending').length },
    { name: 'Resolved', value: tickets.filter(t => t.solvedDate && t.solvedDate !== 'Pending').length },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-foreground">Advanced Analytics</h2>

      {/* Agent Performance Leaderboard */}
      <Card className="p-6 border-border/50">
        <h3 className="text-sm font-semibold text-foreground mb-4">Top Agents by Rating</h3>
        <div className="space-y-3">
          {agentStats.map((agent, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-card/50 rounded-lg hover:bg-card transition">
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{idx + 1}. {agent.name}</p>
                <div className="flex gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">{agent.tickets} tickets</Badge>
                  <Badge variant="outline" className="text-xs">{agent.resolutionRate}% resolved</Badge>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-yellow-400">⭐ {agent.avgRating}</p>
                <p className="text-xs text-muted-foreground">{agent.ratedCount} ratings</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <Card className="p-6 border-border/50">
          <h3 className="text-sm font-semibold text-foreground mb-4">Rating Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={ratingDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,100,100,0.2)" />
              <XAxis dataKey="range" stroke="rgba(150,150,150,0.6)" />
              <YAxis stroke="rgba(150,150,150,0.6)" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }} />
              <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Channel Performance */}
        <Card className="p-6 border-border/50">
          <h3 className="text-sm font-semibold text-foreground mb-4">Channel Performance</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={channelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,100,100,0.2)" />
              <XAxis dataKey="channel" stroke="rgba(150,150,150,0.6)" angle={-45} textAnchor="end" height={60} />
              <YAxis stroke="rgba(150,150,150,0.6)" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }} />
              <Legend />
              <Bar dataKey="count" fill="#10b981" name="Total" />
              <Bar dataKey="resolved" fill="#06b6d4" name="Resolved" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Product Analysis */}
        <Card className="p-6 border-border/50">
          <h3 className="text-sm font-semibold text-foreground mb-4">Product Analysis</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {productData.map((product, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-card/50 rounded hover:bg-card transition">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{product.product}</p>
                  <div className="w-full bg-slate-700 rounded-full h-2 mt-1">
                    <div
                      className="bg-emerald-500 h-2 rounded-full"
                      style={{ width: `${product.resolutionRate}%` }}
                    />
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="text-xs font-semibold text-foreground">{product.resolutionRate}%</p>
                  <p className="text-xs text-muted-foreground">{product.tickets} tickets</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Status Overview */}
        <Card className="p-6 border-border/50">
          <h3 className="text-sm font-semibold text-foreground mb-4">Status Breakdown</h3>
          <div className="space-y-4">
            {statusData.map((status, idx) => {
              const total = statusData.reduce((sum, s) => sum + s.value, 0)
              const percentage = total > 0 ? ((status.value / total) * 100).toFixed(1) : '0'
              return (
                <div key={idx}>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-foreground">{status.name}</span>
                    <span className="text-sm font-semibold text-foreground">{status.value} ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${status.name === 'Open' ? 'bg-orange-500' : 'bg-emerald-500'}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      {/* KPI Warnings */}
      {(() => {
        const warnings = []
        const openCount = tickets.filter(t => !t.solvedDate || t.solvedDate === 'Pending').length
        const ratedTickets = tickets.filter(t => parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0 > 0)
        const avgRating = ratedTickets.length > 0
          ? ratedTickets.reduce((sum, t) => sum + (parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0), 0) / ratedTickets.length
          : 0
        const lowRatingCount = ratedTickets.filter(t => {
          const r = parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0
          return r < 3
        }).length

        if (openCount > tickets.length * 0.2) warnings.push({ type: 'high-open', msg: `${openCount} open tickets (${((openCount/tickets.length)*100).toFixed(0)}%)` })
        if (avgRating < 3.5) warnings.push({ type: 'low-rating', msg: `Average rating is ${avgRating.toFixed(1)}/5` })
        if (lowRatingCount > 0) warnings.push({ type: 'low-ratings', msg: `${lowRatingCount} tickets with rating < 3.0` })

        return warnings.length > 0 ? (
          <Card className="p-4 border-red-500/30 bg-red-500/5">
            <h3 className="text-sm font-semibold text-red-400 mb-2">⚠️ Performance Alerts</h3>
            <div className="space-y-1">
              {warnings.map((warning, idx) => (
                <p key={idx} className="text-xs text-red-400/80">{warning.msg}</p>
              ))}
            </div>
          </Card>
        ) : null
      })()}
    </div>
  )
}
