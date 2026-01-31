'use client'

import { Search, X, Filter, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface ImportedTicket {
  channel: string
  product: string
  teamName: string
  country: string
  assigneeName: string
}

interface FilterBarProps {
  filters: any
  setFilters: (filters: any) => void
  availableTickets?: ImportedTicket[]
}

export default function FilterBar({ filters, setFilters, availableTickets = [] }: FilterBarProps) {
  // Extract unique values for dropdowns
  const uniqueChannels = Array.from(new Set(availableTickets.map(t => t.channel).filter((v) => !!v && String(v).trim() !== ''))).sort()
  const uniqueProducts = Array.from(new Set(availableTickets.map(t => t.product).filter((v) => !!v && String(v).trim() !== ''))).sort()
  const uniqueCountries = Array.from(new Set(availableTickets.map(t => t.country).filter((v) => !!v && String(v).trim() !== ''))).sort()
  const normalizeTeam = (raw: any) => {
    const s = (raw || '').toString().replace(/\uFEFF/g, '').trim().toLowerCase()
    // Check if it's Egypt (any variant)
    const isEgypt = /\b(egypt|eg|egp|eyg|egy|eagypt|مصر)\b/.test(s)
    // Everything else is Global
    return isEgypt ? 'Egypt' : 'Global'
  }
  const uniqueTeams = Array.from(new Set(availableTickets.map(t => normalizeTeam(t.teamName)).filter((v) => !!v && String(v).trim() !== ''))).sort()
  const uniqueAgents = Array.from(new Set(availableTickets.map(t => t.assigneeName).filter((v) => !!v && String(v).trim() !== ''))).sort()

  const handleClearFilters = () => {
    setFilters({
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
  }

  const hasActiveFilters =
    filters.dateRange !== 'all' ||
    filters.channel !== 'all' ||
    filters.status !== 'all' ||
    filters.product !== 'all' ||
    filters.satisfaction !== 'all' ||
    filters.team !== 'all' ||
    filters.agent.length > 0 ||
    filters.country !== 'all' ||
    filters.searchText !== ''

  const activeFilterCount = [
    filters.dateRange !== 'all',
    filters.channel !== 'all',
    filters.status !== 'all',
    filters.product !== 'all',
    filters.satisfaction !== 'all',
    filters.team !== 'all',
    filters.agent.length > 0,
    filters.country !== 'all',
    filters.searchText !== '',
  ].filter(Boolean).length

  return (
    <div className="space-y-4">
      {hasActiveFilters && (
        <div className="flex items-center gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <Filter className="w-4 h-4 text-blue-400" />
          <span className="text-sm text-blue-400">
            {activeFilterCount} active {activeFilterCount === 1 ? 'filter' : 'filters'}
          </span>
          <Badge variant="secondary" className="ml-auto text-xs">{activeFilterCount}</Badge>
        </div>
      )}
      <div className="flex flex-col md:flex-row gap-3 items-end flex-wrap">
        <div className="flex-1 min-w-[250px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by ticket ID, subject, or assignee..."
            value={filters.searchText}
            onChange={(e) => setFilters({ ...filters, searchText: e.target.value })}
            className="pl-10 bg-card border-border"
          />
        </div>

        <Select value={filters.dateRange} onValueChange={(value) => setFilters({ ...filters, dateRange: value })}>
          <SelectTrigger className="w-40 bg-card border-border hover:border-border/80 transition-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
          <SelectTrigger className="w-36 bg-card border-border hover:border-border/80 transition-colors">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.satisfaction} onValueChange={(value) => setFilters({ ...filters, satisfaction: value })}>
          <SelectTrigger className="w-36 bg-card border-border hover:border-border/80 transition-colors">
            <SelectValue placeholder="Satisfaction" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Ratings</SelectItem>
            <SelectItem value="good">Good (4+)</SelectItem>
            <SelectItem value="bad">Bad (&lt;4)</SelectItem>
          </SelectContent>
        </Select>

        {availableTickets.length > 0 && (
          <>
            <Select value={filters.channel} onValueChange={(value) => setFilters({ ...filters, channel: value })}>
              <SelectTrigger className="w-36 bg-card border-border hover:border-border/80 transition-colors">
                <SelectValue placeholder="Channel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Channels</SelectItem>
                {uniqueChannels.map((channel) => (
                  channel && channel.toString().trim() !== '' ? (
                    <SelectItem key={channel} value={channel}>
                      {channel}
                    </SelectItem>
                  ) : null
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.product} onValueChange={(value) => setFilters({ ...filters, product: value })}>
              <SelectTrigger className="w-36 bg-card border-border hover:border-border/80 transition-colors">
                <SelectValue placeholder="Product" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                {uniqueProducts.map((product) => (
                  product && product.toString().trim() !== '' ? (
                    <SelectItem key={product} value={product}>
                      {product}
                    </SelectItem>
                  ) : null
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.team} onValueChange={(value) => setFilters({ ...filters, team: value })}>
              <SelectTrigger className="w-36 bg-card border-border hover:border-border/80 transition-colors">
                <SelectValue placeholder="Team" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Teams</SelectItem>
                {uniqueTeams.map((team) => (
                  team && team.toString().trim() !== '' ? (
                    <SelectItem key={team} value={team}>
                      {team}
                    </SelectItem>
                  ) : null
                ))}
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-36 bg-card border-border hover:border-border/80 justify-between">
                  <span className="truncate">
                    {filters.agent.length === 0 ? 'Agents' : `${filters.agent.length} selected`}
                  </span>
                  <ChevronDown className="w-4 h-4 ml-2 shrink-0" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-3" align="start">
                <div className="space-y-2">
                  <div
                    className="flex items-center w-full px-2 py-1.5 text-sm rounded-md hover:bg-accent cursor-pointer"
                    onClick={() => setFilters({ ...filters, agent: [] })}
                  >
                    <Checkbox checked={filters.agent.length === 0} className="mr-2" onClick={(e) => e.stopPropagation()} />
                    All Agents
                  </div>
                  {uniqueAgents.map((agent) => (
                    agent && agent.toString().trim() !== '' ? (
                      <div
                        key={agent}
                        className="flex items-center w-full px-2 py-1.5 text-sm rounded-md hover:bg-accent cursor-pointer"
                        onClick={() => {
                          const newAgents = filters.agent.includes(agent)
                            ? filters.agent.filter((a: string) => a !== agent)
                            : [...filters.agent, agent]
                          setFilters({ ...filters, agent: newAgents })
                        }}
                      >
                        <Checkbox checked={filters.agent.includes(agent)} className="mr-2" onClick={(e) => e.stopPropagation()} />
                        {agent}
                      </div>
                    ) : null
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <Select value={filters.country} onValueChange={(value) => setFilters({ ...filters, country: value })}>
              <SelectTrigger className="w-36 bg-card border-border hover:border-border/80 transition-colors">
                <SelectValue placeholder="Country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {uniqueCountries.map((country) => (
                  country && country.toString().trim() !== '' ? (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ) : null
                ))}
              </SelectContent>
            </Select>
          </>
        )}

        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearFilters}
            className="text-muted-foreground hover:text-foreground border-red-500/30 hover:bg-red-500/10"
          >
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        )}
        <Button
          variant={filters.status === 'resolved' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilters({ ...filters, status: filters.status === 'resolved' ? 'all' : 'resolved' })}
          className="ml-auto md:ml-2"
        >
          {filters.status === 'resolved' ? '✓ Resolved Only' : 'Hide Open'}
        </Button>
      </div>

      {/* Quick Filter Presets */}
      {availableTickets.length > 0 && (
        <div className="flex gap-2 flex-wrap pt-3 border-t border-border/30">
          <span className="text-xs text-muted-foreground self-center">Quick Filters:</span>
          <Button
            size="sm"
            variant={filters.satisfaction === 'bad' ? 'default' : 'outline'}
            onClick={() => setFilters({ ...filters, satisfaction: filters.satisfaction === 'bad' ? 'all' : 'bad' })}
            className="text-xs"
          >
            📉 Low Ratings
          </Button>
          <Button
            size="sm"
            variant={filters.status === 'open' ? 'default' : 'outline'}
            onClick={() => setFilters({ ...filters, status: filters.status === 'open' ? 'all' : 'open' })}
            className="text-xs"
          >
            ⏳ Open
          </Button>
          <Button
            size="sm"
            variant={Object.values(filters).filter((v, i) => i < 7 && v !== 'all' && v !== '').length > 2 ? 'secondary' : 'outline'}
            onClick={handleClearFilters}
            className="text-xs ml-auto"
          >
            ✕ Reset All
          </Button>
        </div>
      )}
    </div>
  )
}
