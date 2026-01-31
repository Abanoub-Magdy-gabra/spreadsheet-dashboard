'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  AreaChart,
  Area,
} from 'recharts'
import { TrendingUp, TrendingDown, Activity } from 'lucide-react'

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

interface ChartsSectionProps {
  tickets?: ImportedTicket[]
  allTickets?: ImportedTicket[]
}

const colors = ['#5B65F5', '#00D9FF', '#6B5EFF', '#FF6B9D', '#FFB347', '#98D8C8', '#F7DC6F']

export default function ChartsSection({ tickets = [], allTickets = [] }: ChartsSectionProps) {
  // Generate tickets over time data from imported tickets
  const getTicketsOverTime = () => {
    if (tickets.length === 0) {
      return [
        { day: 'Mon', created: 0, resolved: 0 },
        { day: 'Tue', created: 0, resolved: 0 },
        { day: 'Wed', created: 0, resolved: 0 },
        { day: 'Thu', created: 0, resolved: 0 },
        { day: 'Fri', created: 0, resolved: 0 },
        { day: 'Sat', created: 0, resolved: 0 },
        { day: 'Sun', created: 0, resolved: 0 },
      ]
    }

    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const dayMap: { [key: string]: { created: number; resolved: number } } = {}

    daysOfWeek.forEach(day => {
      dayMap[day] = { created: 0, resolved: 0 }
    })

    tickets.forEach(ticket => {
      try {
        const date = new Date(ticket.createdDate)
        const dayIndex = date.getDay() === 0 ? 6 : date.getDay() - 1
        const day = daysOfWeek[dayIndex]
        dayMap[day].created++

        if (ticket.solvedDate && ticket.solvedDate !== 'Pending') {
          dayMap[day].resolved++
        }
      } catch (e) {
        // Skip invalid dates
      }
    })

    return daysOfWeek.map(day => ({
      day,
      created: dayMap[day].created,
      resolved: dayMap[day].resolved,
    }))
  }

  // Generate channel distribution data
  const getChannelData = () => {
    if (tickets.length === 0) {
      return []
    }

    const channelMap: { [key: string]: number } = {}

    tickets.forEach(ticket => {
      const channel = ticket.channel || 'Other'
      channelMap[channel] = (channelMap[channel] || 0) + 1
    })

    return Object.entries(channelMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }

  // Generate product distribution data
  const getProductData = () => {
    if (tickets.length === 0) {
      return []
    }

    const productMap: { [key: string]: number } = {}

    tickets.forEach(ticket => {
      const product = ticket.product || 'Other'
      productMap[product] = (productMap[product] || 0) + 1
    })

    return Object.entries(productMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }

  // Generate team performance data
  const getTeamData = () => {
    if (tickets.length === 0) {
      return []
    }

    const teamMap: { [key: string]: { count: number; resolved: number; avg: number } } = {}

    tickets.forEach(ticket => {
      const team = ticket.teamName || 'Other'
      if (!teamMap[team]) {
        teamMap[team] = { count: 0, resolved: 0, avg: 0 }
      }
      teamMap[team].count++
      if (ticket.solvedDate && ticket.solvedDate !== 'Pending') {
        teamMap[team].resolved++
      }
      const rating = parseFloat(ticket.ratedSatisfaction) || 0
      teamMap[team].avg = (teamMap[team].avg * (teamMap[team].count - 1) + rating) / teamMap[team].count
    })

    return Object.entries(teamMap)
      .map(([name, data]) => ({
        name,
        tickets: data.count,
        resolved: data.resolved,
        satisfaction: parseFloat(data.avg.toFixed(1)),
      }))
      .sort((a, b) => b.tickets - a.tickets)
      .slice(0, 8) // Top 8 teams
  }

  const ticketsOverTime = getTicketsOverTime()
  const channelData = getChannelData()
  const productData = getProductData()
  const teamData = getTeamData()

  // Generate Egypt vs Global comparison
  const getEgyptVsGlobalData = (sourceTickets: ImportedTicket[]) => {
    const map: Record<string, { tickets: number; resolved: number; satisfactionSum: number; ratedCount: number }> = {
      egypt: { tickets: 0, resolved: 0, satisfactionSum: 0, ratedCount: 0 },
      global: { tickets: 0, resolved: 0, satisfactionSum: 0, ratedCount: 0 },
    }

    const egyptRe = /\b(egypt|eg|egp|eyg|egy|مصر)\b/i
    const globalRe = /\b(global|all|world|international|globle|glopal|glop)\b/i

    sourceTickets.forEach(t => {
      const teamRaw = (t.teamName || '').toString()
      const countryRaw = (t.country || '').toString()

      const teamMatchesEgypt = egyptRe.test(teamRaw)
      const teamMatchesGlobal = globalRe.test(teamRaw)
      const countryMatchesEgypt = egyptRe.test(countryRaw)
      const countryMatchesGlobal = globalRe.test(countryRaw)

      // Count Egypt if either team or country indicates Egypt
      if (teamMatchesEgypt || countryMatchesEgypt) {
        map.egypt.tickets++
        if (t.solvedDate && t.solvedDate !== 'Pending') map.egypt.resolved++
        const rating = parseFloat(t.ratedSatisfaction) || 0
        if (rating > 0) { map.egypt.satisfactionSum += rating; map.egypt.ratedCount++ }
      }

      // Count Global only if team indicates Global or country explicitly indicates global
      if (teamMatchesGlobal || countryMatchesGlobal) {
        map.global.tickets++
        if (t.solvedDate && t.solvedDate !== 'Pending') map.global.resolved++
        const rating = parseFloat(t.ratedSatisfaction) || 0
        if (rating > 0) { map.global.satisfactionSum += rating; map.global.ratedCount++ }
      }
    })

    // Debugging: expose quick stats to console to help diagnose missing Egypt entries
    try {
      const sample = sourceTickets.slice(0, 10).map(t => ({ team: t.teamName, country: t.country }))
      const teamEgyptCount = sourceTickets.filter(t => (t.teamName || '').toString().toLowerCase().includes('egypt')).length
      const countryEgyptCount = sourceTickets.filter(t => (t.country || '').toString().toLowerCase().includes('egypt')).length
      console.debug('[ChartsSection] Egypt detection — sample:', sample)
      console.debug('[ChartsSection] Egypt detection — teamMatches:', teamEgyptCount, 'countryMatches:', countryEgyptCount)
    } catch (e) {
      // ignore
    }

    return [
      {
        name: 'Egypt',
        tickets: map.egypt.tickets,
        resolved: map.egypt.resolved,
        satisfaction: map.egypt.ratedCount ? parseFloat((map.egypt.satisfactionSum / map.egypt.ratedCount).toFixed(1)) : 0,
      },
      {
        name: 'Global',
        tickets: map.global.tickets,
        resolved: map.global.resolved,
        satisfaction: map.global.ratedCount ? parseFloat((map.global.satisfactionSum / map.global.ratedCount).toFixed(1)) : 0,
      },
    ]
  }

  const egyptGlobalData = getEgyptVsGlobalData((allTickets && allTickets.length ? allTickets : tickets))

  // Generate monthly counts and rush detection
  const getMonthlyData = () => {
    if (tickets.length === 0) return []
    const map: Record<string, number> = {}
    tickets.forEach(t => {
      try {
        const d = new Date(t.createdDate)
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        map[key] = (map[key] || 0) + 1
      } catch (e) {
        // ignore
      }
    })
    const entries = Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]))
    const total = entries.reduce((s, [, c]) => s + c, 0)
    const avg = entries.length ? total / entries.length : 0
    const threshold = Math.max(1, Math.round(avg * 1.5))
    const highThreshold = Math.max(1, Math.round(avg * 2))

    return entries.map(([key, count]) => {
      const [y, m] = key.split('-')
      const label = new Date(Number(y), Number(m) - 1, 1).toLocaleString('en-US', { month: 'short' }) + ' ' + y
      let severity: 'NORMAL' | 'MEDIUM' | 'HIGH' = 'NORMAL'
      if (count >= highThreshold) severity = 'HIGH'
      else if (count >= threshold) severity = 'MEDIUM'
      return { month: label, count, severity }
    })
  }

  const monthlyData = getMonthlyData()

  // Generate satisfaction distribution (good vs bad only, from 100%)
  const getSatisfactionDistribution = () => {
    const ratedTickets = tickets.filter(t => parseFloat(t.ratedSatisfaction) > 0)
    const goodCount = ratedTickets.filter(t => parseFloat(t.ratedSatisfaction) >= 4).length
    const badCount = ratedTickets.filter(t => parseFloat(t.ratedSatisfaction) < 4).length
    
    // Only return good and bad, filtered from rated tickets only
    return [
      { name: 'Good (4+)', value: goodCount, fill: '#10b981' },
      { name: 'Bad (<4)', value: badCount, fill: '#ef4444' },
    ].filter(item => item.value > 0)
  }

  const satisfactionData = getSatisfactionDistribution()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Tickets Over Time */}
      <Card className="lg:col-span-2 p-6">
        <h3 className="font-semibold text-foreground mb-4">Tickets Overview</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={ticketsOverTime}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
            <XAxis dataKey="day" stroke="#888" />
            <YAxis stroke="#888" />
            <Tooltip contentStyle={{ backgroundColor: '#1a1d2e', border: '1px solid #2a2d3e' }} />
            <Legend />
            <Line type="monotone" dataKey="created" stroke="#5B65F5" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="resolved" stroke="#00D9FF" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Satisfaction Distribution */}
      <Card className="p-6">
        <h3 className="font-semibold text-foreground mb-4">Satisfaction Rate</h3>
        {satisfactionData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={satisfactionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {satisfactionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1a1d2e', border: '1px solid #2a2d3e' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {satisfactionData.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="text-foreground font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            No data available
          </div>
        )}
      </Card>

      {/* Team Performance */}
      <Card className="p-6">
        <h3 className="font-semibold text-foreground mb-4">Team Performance</h3>
        {teamData.length > 0 ? (
          <div className="space-y-3 max-h-[320px] overflow-y-auto">
            {teamData.map((team, i) => {
              const resolutionRate = team.tickets > 0 ? ((team.resolved / team.tickets) * 100).toFixed(0) : '0'
              return (
                <div key={i} className="p-2 bg-card/50 rounded border border-border/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">{team.name}</span>
                    <span className="text-xs text-yellow-400">★ {team.satisfaction}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{team.tickets} tickets</span>
                    <span className="text-emerald-400">{resolutionRate}% resolved</span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            No data available
          </div>
        )}
      </Card>

      {/* Egypt vs Global Comparison */}
      <Card className="p-6">
        <div className="mb-4">
          <h3 className="font-semibold text-foreground mb-2">Egypt vs Global</h3>
          <p className="text-xs text-muted-foreground">Team performance comparison</p>
        </div>
        {egyptGlobalData.some(d => d.tickets > 0) ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={egyptGlobalData} margin={{ left: 0, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ backgroundColor: '#1a1d2e', border: '1px solid #2a2d3e' }} />
                <Legend />
                <Bar dataKey="tickets" fill="#5B65F5" name="Total Tickets" />
                <Bar dataKey="resolved" fill="#10b981" name="Resolved" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {egyptGlobalData.map((d, i) => {
                const resRate = d.tickets > 0 ? ((d.resolved / d.tickets) * 100).toFixed(1) : '0'
                return (
                  <div key={i} className="p-3 bg-card/50 rounded-lg border border-border/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-foreground">{d.name}</span>
                      <Activity className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tickets:</span>
                        <span className="font-medium">{d.tickets}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Resolved:</span>
                        <span className="text-emerald-400 font-medium">{d.resolved}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Resolution Rate:</span>
                        <span className="font-medium">{resRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Satisfaction:</span>
                        <span className="text-yellow-400 font-medium">★ {d.satisfaction}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">No data available</div>
        )}
      </Card>

      {/* Channel Distribution */}
      <Card className="p-6">
        <div className="mb-4">
          <h3 className="font-semibold text-foreground mb-2">Channel Distribution</h3>
          <p className="text-xs text-muted-foreground">Tickets by communication channel</p>
        </div>
        {channelData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={channelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {channelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1a1d2e', border: '1px solid #2a2d3e' }} formatter={(value) => `${value} tickets`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2 max-h-[200px] overflow-y-auto">
              {channelData.map((item, i) => {
                const percentage = ((item.value / channelData.reduce((s, c) => s + c.value, 0)) * 100).toFixed(1)
                return (
                  <div key={i} className="flex items-center justify-between p-2 bg-card/50 rounded border border-border/30">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
                      <span className="text-sm text-muted-foreground">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-medium">{item.value}</span>
                      <span className="text-xs text-muted-foreground ml-2">({percentage}%)</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            No data available
          </div>
        )}
      </Card>

      {/* Peak Months & Rush */}
      <Card className="p-6">
        <h3 className="font-semibold text-foreground mb-4">Peak Months & Rush</h3>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData} margin={{ left: 0, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
              <XAxis dataKey="month" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1d2e', border: '1px solid #2a2d3e' }} />
              <Bar dataKey="count">
                {monthlyData.map((entry, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={entry.severity === 'HIGH' ? '#ef4444' : entry.severity === 'MEDIUM' ? '#f59e0b' : '#5B65F5'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">No data available</div>
        )}
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#ef4444] rounded" /> HIGH</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#f59e0b] rounded" /> MEDIUM</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#5B65F5] rounded" /> NORMAL</div>
        </div>
      </Card>

      {/* Product Distribution */}
      <Card className="p-6">
        <div className="mb-4">
          <h3 className="font-semibold text-foreground mb-2">Product Distribution</h3>
          <p className="text-xs text-muted-foreground">Tickets by product</p>
        </div>
        {productData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={productData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" />
                <XAxis type="number" stroke="#888" />
                <YAxis dataKey="name" type="category" stroke="#888" width={180} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1a1d2e', border: '1px solid #2a2d3e' }}
                  formatter={(value) => [`${value} tickets`, 'Count']}
                />
                <Bar dataKey="value" fill="#6B5EFF" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2 max-h-[150px] overflow-y-auto">
              {productData.map((item, i) => {
                const total = productData.reduce((s, p) => s + p.value, 0)
                const percentage = ((item.value / total) * 100).toFixed(1)
                return (
                  <div key={i} className="flex items-center justify-between p-2 bg-card/50 rounded border border-border/30">
                    <span className="text-sm text-muted-foreground truncate flex-1">{item.name}</span>
                    <div className="text-right ml-2">
                      <span className="font-medium">{item.value}</span>
                      <span className="text-xs text-muted-foreground ml-2">({percentage}%)</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            No data available
          </div>
        )}
      </Card>
    </div>
  )
}
