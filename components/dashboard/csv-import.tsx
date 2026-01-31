'use client'

import React from "react"

import { useState } from 'react'
import { Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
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

interface CSVImportProps {
  onImport: (tickets: ImportedTicket[]) => void
}

export default function CSVImport({ onImport }: CSVImportProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [delimiter, setDelimiter] = useState<'auto' | 'comma' | 'tab' | 'semicolon'>('auto')

  const parseCSV = (csv: string): ImportedTicket[] => {
    const lines = csv.split(/\r?\n/).filter((line) => line.trim())
    if (lines.length < 2) {
      throw new Error('CSV file is empty')
    }

    const normalize = (s: string) => s.replace(/\uFEFF/g, '').trim().toLowerCase()

    // determine delimiter: user-selected or auto-detected
    const sampleLine = lines[0] || ''
    let delimChar = ','
    if (delimiter && delimiter !== 'auto') {
      delimChar = delimiter === 'comma' ? ',' : delimiter === 'tab' ? '\t' : ';'
    } else {
      const commaCount = (sampleLine.match(/,/g) || []).length
      const tabCount = (sampleLine.match(/\t/g) || []).length
      const semicolonCount = (sampleLine.match(/;/g) || []).length
      if (tabCount > commaCount && tabCount >= semicolonCount) delimChar = '\t'
      else if (semicolonCount > commaCount) delimChar = ';'
      else delimChar = ','
    }

    const splitCSVLine = (line: string) => {
      const res: string[] = []
      let cur = ''
      let inQuotes = false
      for (let i = 0; i < line.length; i++) {
        const ch = line[i]
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cur += '"'
            i++
          } else {
            inQuotes = !inQuotes
          }
          continue
        }
        if (ch === delimChar && !inQuotes) {
          res.push(cur)
          cur = ''
          continue
        }
        cur += ch
      }
      res.push(cur)
      return res.map((s) => s.trim())
    }

    const headers = splitCSVLine(lines[0]).map((h) => normalize(h))

    const headerIndex = (candidates: string[]) => {
      for (const cand of candidates) {
        const idx = headers.indexOf(normalize(cand))
        if (idx !== -1) return idx
      }
      return -1
    }

    const inferTeamIndex = () => {
      // Look for columns whose values match known team tokens (e.g., egypt, global, typos)
      const tokens = ['egypt', 'eyg', 'egy', 'eg', 'global', 'globle', 'glopal', 'glop', 'glopal taem', 'glopal team', 'eagypt']
      const counts = new Array(headers.length).fill(0)
      const sampleSize = Math.min(20, Math.max(0, lines.length - 1))
      for (let i = 1; i <= sampleSize; i++) {
        const vals = splitCSVLine(lines[i])
        for (let j = 0; j < headers.length; j++) {
          const v = (vals[j] || '').toLowerCase()
          if (!v) continue
          for (const t of tokens) {
            if (v.includes(t)) {
              counts[j]++
              break
            }
          }
        }
      }
      let bestIdx = -1
      let bestCount = 0
      for (let j = 0; j < counts.length; j++) {
        if (counts[j] > bestCount) {
          bestCount = counts[j]
          bestIdx = j
        }
      }
      if (bestCount > 0) return bestIdx
      // fallback: header 'v' (common malformed export)
      const vIdx = headers.indexOf('v')
      if (vIdx !== -1) return vIdx
      return -1
    }

    const tickets: ImportedTicket[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = splitCSVLine(lines[i])
      if (values.some((v) => v)) {
        const getVal = (candidates: string[], fallback = '', forceIndex?: number) => {
          let idx = typeof forceIndex === 'number' ? forceIndex : headerIndex(candidates)
          if (idx === -1) return fallback
          const raw = values[idx] ?? ''
          // strip surrounding quotes if present
          return raw.replace(/^\"|\"$/g, '').trim()
        }

        const ticketIdRaw = getVal(['ticket id', 'ticket_id', 'id', 'ticketid'])
        const ticketId = ticketIdRaw || `TK-${Date.now()}-${i}`

        // Check if there's a Status column; if so, use it to determine solvedDate
        const statusFromColumn = getVal(['status', 'ticket status', 'case status'])
        let solvedDateValue = 'Pending'
        if (statusFromColumn) {
          const statusLower = statusFromColumn.toLowerCase()
          if (statusLower === 'resolved' || statusLower === 'closed' || statusLower === 'completed') {
            // Ticket is resolved, use today's date or extracted date
            const resolvedDateFromColumn = getVal(['ticket solved - date', 'solved date', 'solvedDate', 'resolution date', 'closed date', 'completed date'])
            solvedDateValue = resolvedDateFromColumn || new Date().toISOString().split('T')[0]
          } else if (statusLower === 'open' || statusLower === 'pending') {
            // Ticket is open, keep as Pending
            solvedDateValue = 'Pending'
          } else {
            // Fallback to the solvedDate column if exists
            solvedDateValue = getVal(['ticket solved - date', 'solved date', 'solvedDate', 'resolution date'], 'Pending')
          }
        } else {
          // No status column, fallback to solvedDate
          solvedDateValue = getVal(['ticket solved - date', 'solved date', 'solvedDate', 'resolution date'], 'Pending')
        }

        const normalizeTeamNameVal = (raw: string) => {
          const s = (raw || '').toString().replace(/\uFEFF/g, '').trim().toLowerCase()
          // Check if it's Egypt (any variant)
          const isEgypt = /\b(egypt|eg|egp|eyg|egy|eagypt|مصر)\b/.test(s)
          // Everything else is Global
          return isEgypt ? 'Egypt' : 'Global'
        }

        // if team header not found, try to infer column by value heuristics
        const inferredTeamIdx = inferTeamIndex()

        const ticket: ImportedTicket = {
          ticketId,
          assigneeName: getVal(['assignee name', 'assignee', 'owner', 'agent'], 'Unassigned'),
          createdDate: getVal(['ticket created - date', 'created date', 'createdDate', 'date'], new Date().toISOString().split('T')[0]),
          createdHour: getVal(['ticket created - hour', 'created hour', 'hour'], '00:00'),
          solvedDate: solvedDateValue,
          country: getVal(['country'], 'N/A'),
          f5Number: getVal(['f5 number (6 digits only)', 'f5 number', 'f5'], 'N/A'),
          channel: getVal(['case natures -> channel [mapped]', 'channel', 'contact channel'], 'Email'),
          product: getVal(['case natures -> product [mapped]', 'product'], 'General'),
          inboundSubCategory: getVal(['case natures -> inbound sub-category [mapped]', 'inbound sub-category', 'category'], 'General'),
          natureType: getVal(['case natures -> nature type [mapped]', 'nature type', 'nature'], 'Support'),
          ratedSatisfaction: getVal(['rated satisfaction ticket rating', 'satisfaction rating', 'rated satisfaction', 'satisfaction', 'rating', 'csat score', 'satisfaction score'], '') || getVal(['ticket satisfaction rating', 'ticket rating', 'customer rating'], ''),
          ticketRating: getVal(['ticket satisfaction rating', 'ticket rating', 'customer rating'], '') || getVal(['rated satisfaction ticket rating', 'satisfaction rating', 'rated satisfaction', 'satisfaction', 'rating', 'csat score'], ''),
          subject: getVal(['ticket subject', 'subject', 'ticket description'], 'No subject'),
          teamName: normalizeTeamNameVal(getVal(['team', 'team name', 'support team'], 'General', inferredTeamIdx)),
        }
        tickets.push(ticket)
      }
    }

    return tickets
  }

  const handleFile = async (file: File) => {
    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      if (!file.name.endsWith('.csv')) {
        throw new Error('Please upload a CSV file')
      }

      const text = await file.text()
      const tickets = parseCSV(text)

      if (tickets.length === 0) {
        throw new Error('No valid tickets found in CSV')
      }

      onImport(tickets)
      setSuccess(`Successfully imported ${tickets.length} tickets`)
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to import CSV'
      setError(errorMessage)
      console.log('[v0] CSV Import Error:', errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  return (
    <Card className="p-6 border-2 border-dashed border-border hover:border-primary/50 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-foreground">Import Tickets from CSV</h3>
          <p className="text-sm text-muted-foreground">Drag and drop your CSV file or click to browse</p>
        </div>
        {(error || success) && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setError(null)
              setSuccess(null)
            }}
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-emerald-500/20 border border-emerald-500/50 rounded-lg">
          <p className="text-sm text-emerald-400">{success}</p>
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging ? 'border-primary bg-primary/10' : 'border-border'
        }`}
      >
        <Upload className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
        <p className="text-sm text-foreground mb-2">Drop your CSV file here or click to select</p>
        <input
          type="file"
          accept=".csv"
          onChange={handleChange}
          disabled={isLoading}
          className="hidden"
          id="csv-upload"
        />
        <Button asChild disabled={isLoading} variant="default" size="sm">
          <label htmlFor="csv-upload" className="cursor-pointer">
            {isLoading ? 'Importing...' : 'Browse Files'}
          </label>
        </Button>
        <div className="mt-3 flex items-center justify-center gap-2">
          <label className="text-xs text-muted-foreground">Delimiter:</label>
          <select
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value as any)}
            className="text-sm bg-card border-border p-1 rounded"
          >
            <option value="auto">Auto</option>
            <option value="comma">Comma (,)</option>
            <option value="tab">Tab (\t)</option>
            <option value="semicolon">Semicolon (;)</option>
          </select>
        </div>
      </div>

      <div className="mt-4 p-3 bg-muted rounded-lg">
        <p className="text-xs text-muted-foreground">
          <strong>Expected CSV columns:</strong> Ticket ID, Assignee Name, Ticket Created - Date, Ticket Created -
          Hour, Ticket Solved - Date, Country, F5 Number, Channel, Product, Inbound Sub-Category, Nature Type,
          Satisfaction Rating, Subject, Team
        </p>
      </div>
    </Card>
  )
}
