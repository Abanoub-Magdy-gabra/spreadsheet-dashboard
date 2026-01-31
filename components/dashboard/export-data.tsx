'use client'

import { Download, FileJson, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useState } from 'react'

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

interface ExportDataProps {
  tickets?: ImportedTicket[]
}

export default function ExportData({ tickets = [] }: ExportDataProps) {
  const [exportFormat, setExportFormat] = useState<'csv' | 'json' | 'xlsx'>('csv')

  const handleExport = () => {
    if (tickets.length === 0) return

    const timestamp = new Date().toISOString().split('T')[0]
    
    if (exportFormat === 'csv') {
      const headers = [
        'Ticket ID',
        'Subject',
        'Assignee',
        'Channel',
        'Product',
        'Team',
        'Status',
        'Created Date',
        'Solved Date',
        'Rating',
      ]
      
      const rows = tickets.map(t => [
        t.ticketId,
        `"${t.subject.replace(/"/g, '""')}"`,
        t.assigneeName,
        t.channel,
        t.product,
        t.teamName,
        t.solvedDate === 'Pending' ? 'Open' : 'Resolved',
        t.createdDate,
        t.solvedDate,
        parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || '-',
      ])

      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `tickets_export_${timestamp}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } else if (exportFormat === 'json') {
      const data = tickets.map(t => ({
        ticketId: t.ticketId,
        subject: t.subject,
        assignee: t.assigneeName,
        channel: t.channel,
        product: t.product,
        team: t.teamName,
        status: t.solvedDate === 'Pending' ? 'Open' : 'Resolved',
        createdDate: t.createdDate,
        solvedDate: t.solvedDate,
        rating: parseFloat(t.ratedSatisfaction) || parseFloat(t.ticketRating) || null,
      }))

      const json = JSON.stringify(data, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `tickets_export_${timestamp}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  return (
    <Card className="p-4 border-border/50 bg-gradient-to-r from-blue-500/5 to-cyan-500/5">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-1">Export Dashboard Data</h3>
          <p className="text-xs text-muted-foreground">{tickets.length} tickets available for export</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Select value={exportFormat} onValueChange={(value: any) => setExportFormat(value)}>
            <SelectTrigger className="w-32 bg-card border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csv">CSV</SelectItem>
              <SelectItem value="json">JSON</SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={handleExport}
            disabled={tickets.length === 0}
            size="sm"
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>
    </Card>
  )
}
