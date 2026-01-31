'use client'

import { useState, useMemo } from 'react'
import DashboardHeader from '@/components/dashboard/header'
import InsightsSummary from '@/components/dashboard/insights-summary'
import ExportData from '@/components/dashboard/export-data'
import AdvancedAnalytics from '@/components/dashboard/advanced-analytics'
import PerformanceHeatmap from '@/components/dashboard/performance-heatmap'
import TrendsAndForecast from '@/components/dashboard/trends-forecast'
import AnomalyDetection from '@/components/dashboard/anomaly-detection'
import MetricsGrid from '@/components/dashboard/metrics-grid'
import ChartsSection from '@/components/dashboard/charts-section'
import TicketsTable from '@/components/dashboard/tickets-table'
import FilterBar from '@/components/dashboard/filter-bar'
import CSVImport from '@/components/dashboard/csv-import'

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

export default function Home() {
  const normalizeTeamName = (raw: string) => {
    const s = (raw || '').toString().replace(/\uFEFF/g, '').trim().toLowerCase()
    // Check if it's Egypt (any variant)
    const isEgypt = /\b(egypt|eg|egp|eyg|egy|eagypt|مصر)\b/.test(s)
    // Everything else is Global
    return isEgypt ? 'Egypt' : 'Global'
  }

  const [filters, setFilters] = useState({
    dateRange: 'all',
    channel: 'all',
    status: 'all',
    product: 'all',
    satisfaction: 'all',
    team: 'all',
    agent: [],
    country: 'all',
    searchText: '',
  })
  const [importedTickets, setImportedTickets] = useState<ImportedTicket[]>([])

  const handleImport = (tickets: ImportedTicket[]) => {
    setImportedTickets(tickets)
  }

  // Filter tickets based on selected filters
  const filteredTickets = useMemo(() => {
    return importedTickets.filter(ticket => {
      // Search filter
      if (filters.searchText) {
        const searchLower = filters.searchText.toLowerCase()
        if (
          !ticket.ticketId.toLowerCase().includes(searchLower) &&
          !ticket.subject.toLowerCase().includes(searchLower) &&
          !ticket.assigneeName.toLowerCase().includes(searchLower)
        ) {
          return false
        }
      }

      // Channel filter
      if (filters.channel !== 'all' && ticket.channel.toLowerCase() !== filters.channel.toLowerCase()) {
        return false
      }

      // Status filter
      if (filters.status !== 'all') {
        const isResolved = ticket.solvedDate && ticket.solvedDate !== 'Pending'
        if (filters.status === 'resolved' && !isResolved) {
          return false
        }
        if (filters.status === 'open' && isResolved) {
          return false
        }
      }

      // Product filter
      if (filters.product !== 'all' && ticket.product.toLowerCase() !== filters.product.toLowerCase()) {
        return false
      }

      // Satisfaction filter
      if (filters.satisfaction !== 'all') {
        const satisfaction = parseFloat(ticket.ratedSatisfaction) || parseFloat(ticket.ticketRating) || 0
        if (filters.satisfaction === 'good' && satisfaction < 4) {
          return false
        }
        if (filters.satisfaction === 'bad' && satisfaction >= 4) {
          return false
        }
      }

      // Team filter
      if (filters.team !== 'all') {
        const normalizedTeam = normalizeTeamName(ticket.teamName)
        const countryIsEgypt = /\b(egypt|eg|egp|eyg|egy|eagypt|مصر)\b/i.test(ticket.country || '')
        
        if (filters.team === 'Egypt') {
          // Show Egypt tickets: team is Egypt OR country is Egypt
          const isEgyptTeam = /\b(egypt|eg|egp|eyg|egy|eagypt|مصر)\b/i.test(ticket.teamName || '')
          if (!isEgyptTeam && !countryIsEgypt) return false
        } else if (filters.team === 'Global') {
          // Show Global tickets: team is NOT Egypt AND country is NOT Egypt
          const isEgyptTeam = /\b(egypt|eg|egp|eyg|egy|eagypt|مصر)\b/i.test(ticket.teamName || '')
          if (isEgyptTeam || countryIsEgypt) return false
        }
      }

      // Agent filter
      if (filters.agent.length > 0 && !filters.agent.includes(ticket.assigneeName)) {
        return false
      }

      // Country filter
      if (filters.country !== 'all' && ticket.country.toLowerCase() !== filters.country.toLowerCase()) {
        return false
      }

      // Date range filter
      if (filters.dateRange !== 'all') {
        try {
          const ticketDate = new Date(ticket.createdDate)
          const today = new Date()
          
          if (filters.dateRange === 'today') {
            const ticketDateOnly = new Date(ticketDate.getFullYear(), ticketDate.getMonth(), ticketDate.getDate())
            const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate())
            if (ticketDateOnly.getTime() !== todayDateOnly.getTime()) return false
          } else if (filters.dateRange === 'week') {
            const weekAgo = new Date(today)
            weekAgo.setDate(weekAgo.getDate() - 7)
            if (ticketDate < weekAgo) return false
          } else if (filters.dateRange === 'month') {
            // Filter by current month and year
            if (ticketDate.getMonth() !== today.getMonth() || ticketDate.getFullYear() !== today.getFullYear()) {
              return false
            }
          } else if (filters.dateRange === 'year') {
            // Filter by current year
            if (ticketDate.getFullYear() !== today.getFullYear()) return false
          }
        } catch (e) {
          // Skip invalid dates
        }
      }

      return true
    })
  }, [importedTickets, filters])

  return (
    <main className="min-h-screen bg-background">
      <DashboardHeader />
      <div className="px-6 py-8 space-y-8">
        {/* Print Title and Date */}
        <div className="hidden print:block print-title print-date" data-print-date={new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
        
        {/* Screen Only: CSV Import and Controls */}
        <div className="block print:hidden">
          <CSVImport onImport={handleImport} />
          {importedTickets.length > 0 && (() => {
            const ratedCount = importedTickets.filter(t => parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || 0 > 0).length
            return (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg mt-4">
                <p className="text-sm text-emerald-400">
                  {importedTickets.length} tickets imported • {filteredTickets.length} shown • {ratedCount} rated
                </p>
              </div>
            )
          })()}
          <FilterBar filters={filters} setFilters={setFilters} availableTickets={importedTickets} />
          {filteredTickets.length > 0 && <ExportData tickets={filteredTickets} />}
        </div>

        {/* Print and Screen: Important Content */}
        {filteredTickets.length > 0 && <InsightsSummary importedTickets={importedTickets} filteredTickets={filteredTickets} />}
        {filteredTickets.length > 0 && <AnomalyDetection tickets={filteredTickets} />}
        
        <div className="metric-card">
          <MetricsGrid tickets={filteredTickets} />
        </div>
        
        <div className="chart-container">
          <ChartsSection tickets={filteredTickets} allTickets={importedTickets} />
        </div>
        
        {filteredTickets.length > 0 && <div className="chart-container hidden print:hidden"><TrendsAndForecast tickets={filteredTickets} /></div>}
        {filteredTickets.length > 0 && <AdvancedAnalytics tickets={filteredTickets} />}
        {filteredTickets.length > 0 && <div className="hidden print:hidden"><PerformanceHeatmap tickets={filteredTickets} /></div>}
        
        <TicketsTable tickets={filteredTickets} />
        
        {/* Print Footer */}
        <div className="hidden print:block print-footer">
          <p>Generated on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
          <p>Support Ticket Management Dashboard</p>
        </div>
      </div>
    </main>
  )
}
