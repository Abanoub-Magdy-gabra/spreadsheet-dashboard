'use client'

import React, { useState, useMemo, useRef, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown, ChevronDown } from 'lucide-react'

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

interface TicketsTableProps {
  tickets?: ImportedTicket[]
}

const getStatusColor = (solvedDate: string) => {
  if (!solvedDate || solvedDate === 'Pending') {
    return 'bg-red-500/20 text-red-400'
  }
  return 'bg-emerald-500/20 text-emerald-400'
}

const getChannelColor = (channel: string) => {
  switch (channel?.toLowerCase()) {
    case 'email':
      return 'bg-blue-500/20 text-blue-400'
    case 'chat':
      return 'bg-cyan-500/20 text-cyan-400'
    case 'phone':
      return 'bg-violet-500/20 text-violet-400'
    case 'social':
      return 'bg-pink-500/20 text-pink-400'
    default:
      return 'bg-muted'
  }
}

const getSatisfactionColor = (rating: number) => {
  if (rating >= 4) return 'text-emerald-400'
  if (rating >= 3) return 'text-yellow-400'
  return 'text-red-400'
}

const SortIcon = ({ col, sortBy, sortOrder }: { col: 'ticketId' | 'subject' | 'channel' | 'status' | 'createdDate', sortBy: string | null, sortOrder: 'asc' | 'desc' }) => {
  if (sortBy !== col) return <ArrowUpDown className="w-3 h-3 opacity-40 inline ml-1" />
  return sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 inline ml-1" /> : <ArrowDown className="w-3 h-3 inline ml-1" />
}

export default function TicketsTable({ tickets = [] }: TicketsTableProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState<'ticketId' | 'subject' | 'channel' | 'status' | 'createdDate' | null>(null)
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [expandedTeams, setExpandedTeams] = useState<Set<string>>(new Set())
  const itemsPerPage = 15

  // Group tickets by team (teamName column)
  const ticketsByTeam = useMemo(() => {
    const map = new Map<string, ImportedTicket[]>()
    for (const t of tickets) {
      const team = (t.teamName || '').trim() || 'Unassigned'
      if (!map.has(team)) map.set(team, [])
      map.get(team)!.push(t)
    }
    // Sort each team's tickets
    const sortTickets = (arr: ImportedTicket[]) => {
      return [...arr].sort((a, b) => {
        if (!sortBy) return 0
        let aVal: any = a[sortBy as keyof ImportedTicket] || ''
        let bVal: any = b[sortBy as keyof ImportedTicket] || ''
        if (sortBy === 'status') {
          aVal = (a.solvedDate && a.solvedDate !== 'Pending') ? 'resolved' : 'open'
          bVal = (b.solvedDate && b.solvedDate !== 'Pending') ? 'resolved' : 'open'
        }
        const cmp = String(aVal).localeCompare(String(bVal))
        return sortOrder === 'asc' ? cmp : -cmp
      })
    }
    const entries = Array.from(map.entries()).map(([team, list]) => [team, sortTickets(list)] as const)
    entries.sort((a, b) => a[0].localeCompare(b[0]))
    return entries
  }, [tickets, sortBy, sortOrder])

  const teamNames = useMemo(() => ticketsByTeam.map(([name]) => name), [ticketsByTeam])
  const teamKey = teamNames.length > 0 ? teamNames.join(',') : ''
  const lastTeamKeyRef = useRef<string>('')
  const LARGE_LIST = 400
  // Expand all teams once when team list first loads; if many tickets, start collapsed to avoid freeze
  useEffect(() => {
    if (teamKey && teamKey !== lastTeamKeyRef.current) {
      lastTeamKeyRef.current = teamKey
      setExpandedTeams(tickets.length > LARGE_LIST ? new Set() : new Set(teamKey.split(',')))
    }
  }, [teamKey, tickets.length])
  const toggleTeam = (team: string) => {
    setExpandedTeams(prev => {
      const next = new Set(prev)
      if (next.has(team)) next.delete(team)
      else next.add(team)
      return next
    })
  }
  const expandAll = () => setExpandedTeams(new Set(teamNames))
  const collapseAll = () => setExpandedTeams(new Set())

  const totalPages = Math.ceil(tickets.length / itemsPerPage)
  const startIdx = (currentPage - 1) * itemsPerPage
  const endIdx = startIdx + itemsPerPage

  const sortedTickets = [...tickets].sort((a, b) => {
    if (!sortBy) return 0
    let aVal: any = a[sortBy as keyof ImportedTicket] || ''
    let bVal: any = b[sortBy as keyof ImportedTicket] || ''
    if (sortBy === 'status') {
      aVal = (a.solvedDate && a.solvedDate !== 'Pending') ? 'resolved' : 'open'
      bVal = (b.solvedDate && b.solvedDate !== 'Pending') ? 'resolved' : 'open'
    }
    const cmp = String(aVal).localeCompare(String(bVal))
    return sortOrder === 'asc' ? cmp : -cmp
  })

  const displayTickets = sortedTickets.slice(startIdx, endIdx)
  const isGroupedByTeam = tickets.length > 0

  // Summary stats
  const ratedTickets = tickets.filter(t => parseFloat(t.ratedSatisfaction) > 0)
  const ratedCount = ratedTickets.length
  const goodCount = ratedTickets.filter(t => parseFloat(t.ratedSatisfaction) >= 4).length
  const badCount = ratedTickets.filter(t => parseFloat(t.ratedSatisfaction) < 4).length
  const goodPct = ratedCount > 0 ? Math.round((goodCount / ratedCount) * 100) : 0
  const badPct = ratedCount > 0 ? Math.round((badCount / ratedCount) * 100) : 0
  const resolvedCount = tickets.filter(t => t.solvedDate && t.solvedDate !== 'Pending').length
  const resolvedPct = tickets.length > 0 ? Math.round((resolvedCount / tickets.length) * 100) : 0

  const handleSort = (col: 'ticketId' | 'subject' | 'channel' | 'status' | 'createdDate') => {
    if (sortBy === col) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(col)
      setSortOrder('asc')
    }
    setCurrentPage(1)
  }

  const exportFilteredCSV = () => {
    if (!tickets || tickets.length === 0) return
    const headers = [
      'Ticket ID',
      'Assignee Name',
      'Ticket Created - Date',
      'Ticket Created - Hour',
      'Ticket Solved - Date',
      'Country',
      'F5 Number',
      'Channel',
      'Product',
      'Inbound Sub-Category',
      'Nature Type',
      'Rated Satisfaction',
      'Ticket Rating',
      'Subject',
      'Team',
    ]
    const rows = tickets.map(t => [
      t.ticketId,
      t.assigneeName,
      t.createdDate,
      t.createdHour,
      t.solvedDate,
      t.country,
      t.f5Number,
      t.channel,
      t.product,
      t.inboundSubCategory,
      t.natureType,
      t.ratedSatisfaction,
      t.ticketRating,
      '"' + (t.subject?.replace(/"/g, '""') || '') + '"',
      t.teamName,
    ])

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `filtered_tickets_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  return (
    <Card className="p-6 border-border/50">
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <div>
          <h3 className="font-semibold text-foreground">
            {tickets.length > 0 ? `Imported Tickets (${tickets.length.toLocaleString()} total)` : 'Tickets Table'}
            {isGroupedByTeam && ticketsByTeam.length > 0 && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">• {ticketsByTeam.length} team{ticketsByTeam.length !== 1 ? 's' : ''}</span>
            )}
          </h3>
          {tickets.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground mt-1">
                {ratedCount} rated ({goodPct}% good / {badPct}% bad) • {resolvedCount} resolved ({resolvedPct}%)
              </p>
              <div className="flex gap-2 flex-wrap items-center">
                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded">{resolvedCount} ✓ Resolved</span>
                <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">{tickets.length - resolvedCount} ⏳ Open</span>
                {isGroupedByTeam && ticketsByTeam.length > 1 && (
                  <>
                    <Button type="button" size="sm" variant="ghost" className="h-6 text-xs text-muted-foreground" onClick={expandAll}>Expand all</Button>
                    <Button type="button" size="sm" variant="ghost" className="h-6 text-xs text-muted-foreground" onClick={collapseAll}>Collapse all</Button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={exportFilteredCSV} className="text-muted-foreground">
            Export filtered CSV
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground cursor-pointer hover:text-foreground transition" onClick={() => handleSort('ticketId')}>
                Ticket ID <SortIcon col="ticketId" sortBy={sortBy} sortOrder={sortOrder} />
              </TableHead>
              <TableHead className="text-muted-foreground text-center font-semibold">Rating</TableHead>
              <TableHead className="text-muted-foreground cursor-pointer hover:text-foreground transition" onClick={() => handleSort('subject')}>
                Subject <SortIcon col="subject" sortBy={sortBy} sortOrder={sortOrder} />
              </TableHead>
              <TableHead className="text-muted-foreground cursor-pointer hover:text-foreground transition" onClick={() => handleSort('status')}>
                Status <SortIcon col="status" sortBy={sortBy} sortOrder={sortOrder} />
              </TableHead>
              <TableHead className="text-muted-foreground cursor-pointer hover:text-foreground transition" onClick={() => handleSort('channel')}>
                Channel <SortIcon col="channel" sortBy={sortBy} sortOrder={sortOrder} />
              </TableHead>
              <TableHead className="text-muted-foreground">Product</TableHead>
              <TableHead className="text-muted-foreground">Assignee</TableHead>
              <TableHead className="text-muted-foreground cursor-pointer hover:text-foreground transition" onClick={() => handleSort('createdDate')}>
                Created <SortIcon col="createdDate" sortBy={sortBy} sortOrder={sortOrder} />
              </TableHead>
              <TableHead className="text-muted-foreground">Team</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isGroupedByTeam && ticketsByTeam.length > 0 ? (
              ticketsByTeam.map(([teamName, teamTickets]) => {
                const isExpanded = expandedTeams.has(teamName)
                return (
                  <React.Fragment key={`team-${teamName}`}>
                    <TableRow
                      className="border-border bg-muted/40 hover:bg-muted/60 cursor-pointer font-medium"
                      onClick={() => toggleTeam(teamName)}
                    >
                      <TableCell colSpan={9} className="py-2">
                        <div className="flex items-center gap-2">
                          <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                          <span className="text-foreground">{teamName}</span>
                          <span className="text-muted-foreground text-sm font-normal">({teamTickets.length} ticket{teamTickets.length !== 1 ? 's' : ''})</span>
                        </div>
                      </TableCell>
                    </TableRow>
                    {isExpanded && teamTickets.map((ticket: ImportedTicket, idx: number) => {
                      const satisfaction = parseFloat(ticket.ratedSatisfaction) || parseFloat(ticket.ticketRating) || 0
                      const rowKey = `${teamName}-${ticket.ticketId || 'ticket'}-${idx}`
                      return (
                        <TableRow key={rowKey} className="border-border hover:bg-card/50 transition-colors">
                          <TableCell className="font-mono text-sm text-primary font-medium">{ticket.ticketId}</TableCell>
                          <TableCell className="text-sm font-medium text-center">
                            {satisfaction > 0 ? (
                              <span className={getSatisfactionColor(satisfaction)}>★ {satisfaction.toFixed(1)}</span>
                            ) : (
                              <span className="text-muted-foreground text-xs">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-foreground max-w-xs truncate" title={ticket.subject}>
                            {ticket.subject}
                          </TableCell>
                          <TableCell>
                            <Badge className={`${getStatusColor(ticket.solvedDate)} border-0 text-xs`}>
                              {ticket.solvedDate && ticket.solvedDate !== 'Pending' ? 'Resolved' : 'Open'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={`${getChannelColor(ticket.channel)} border-0 text-xs`}>
                              {ticket.channel}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground text-xs">{ticket.product}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{ticket.assigneeName}</TableCell>
                          <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{ticket.createdDate}</TableCell>
                          <TableCell className="text-sm text-muted-foreground text-xs">{ticket.teamName}</TableCell>
                        </TableRow>
                      )
                    })}
                  </React.Fragment>
                )
              })
            ) : displayTickets.length > 0 ? (
              displayTickets.map((ticket, idx) => {
                const satisfaction = parseFloat(ticket.ratedSatisfaction) || parseFloat(ticket.ticketRating) || 0
                const rowKey = `${ticket.ticketId || 'ticket'}-${startIdx + idx}`
                return (
                  <TableRow key={rowKey} className="border-border hover:bg-card/50 transition-colors">
                    <TableCell className="font-mono text-sm text-primary font-medium">{ticket.ticketId}</TableCell>
                    <TableCell className="text-sm font-medium text-center">
                      {satisfaction > 0 ? (
                        <span className={getSatisfactionColor(satisfaction)}>★ {satisfaction.toFixed(1)}</span>
                      ) : (
                        <span className="text-muted-foreground text-xs">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-foreground max-w-xs truncate" title={ticket.subject}>
                      {ticket.subject}
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(ticket.solvedDate)} border-0 text-xs`}>
                        {ticket.solvedDate && ticket.solvedDate !== 'Pending' ? 'Resolved' : 'Open'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getChannelColor(ticket.channel)} border-0 text-xs`}>
                        {ticket.channel}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground text-xs">{ticket.product}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{ticket.assigneeName}</TableCell>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{ticket.createdDate}</TableCell>
                    <TableCell className="text-sm text-muted-foreground text-xs">{ticket.teamName}</TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                  No tickets found. Upload a CSV file to see your data here.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination (flat list only) */}
      {!isGroupedByTeam && totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
          <div className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="border-border"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="border-border"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
