const fs = require('fs')
const path = require('path')

const csvPath = path.join(__dirname, 'test.csv')
const csv = fs.readFileSync(csvPath, 'utf8')

function splitCSVLine(line, delimChar) {
  const res = []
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
  return res.map(s => s.trim())
}

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim())
  const sampleLine = lines[0] || ''
  let delimChar = ','
  const commaCount = (sampleLine.match(/,/g) || []).length
  const tabCount = (sampleLine.match(/\t/g) || []).length
  const semicolonCount = (sampleLine.match(/;/g) || []).length
  if (tabCount > commaCount && tabCount >= semicolonCount) delimChar = '\t'
  else if (semicolonCount > commaCount) delimChar = ';'
  else delimChar = ','

  const headers = splitCSVLine(lines[0], delimChar).map(h => h.replace(/\uFEFF/g, '').trim().toLowerCase())

  const normalize = s => (s || '').toString().replace(/\uFEFF/g, '').trim().toLowerCase()
  const headerIndex = candidates => {
    for (const cand of candidates) {
      const idx = headers.indexOf(normalize(cand))
      if (idx !== -1) return idx
    }
    return -1
  }

  const inferTeamIndex = () => {
    const tokens = ['egypt', 'global', 'globle', 'eagypt']
    const counts = new Array(headers.length).fill(0)
    const sampleSize = Math.min(20, Math.max(0, lines.length - 1))
    for (let i = 1; i <= sampleSize; i++) {
      const vals = splitCSVLine(lines[i], delimChar)
      for (let j = 0; j < headers.length; j++) {
        const v = (vals[j] || '').toLowerCase()
        if (!v) continue
        for (const t of tokens) {
          if (v.includes(t)) { counts[j]++; break }
        }
      }
    }
    let bestIdx = -1, bestCount = 0
    for (let j = 0; j < counts.length; j++) if (counts[j] > bestCount) { bestCount = counts[j]; bestIdx = j }
    if (bestCount > 0) return bestIdx
    const vIdx = headers.indexOf('v')
    if (vIdx !== -1) return vIdx
    return -1
  }

  const inferIdx = inferTeamIndex()

  const normalizeTeamNameVal = raw => {
    const s = (raw || '').toString().replace(/\uFEFF/g, '').trim().toLowerCase()
    if (!s) return 'General'
    const fixed = s.replace(/globle/g, 'global').replace(/eagypt/g, 'egypt')
    if (fixed.includes('egypt')) return 'Egypt'
    if (fixed.includes('global')) return 'Global'
    return fixed.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
  }

  const tickets = []
  for (let i = 1; i < lines.length; i++) {
    const values = splitCSVLine(lines[i], delimChar)
    if (values.some(v => v)) {
      const getVal = (candidates, fallback = '', forceIndex) => {
        let idx = typeof forceIndex === 'number' ? forceIndex : headerIndex(candidates)
        if (idx === -1) return fallback
        const raw = values[idx] ?? ''
        return raw.replace(/^\"|\"$/g, '').trim()
      }
      const ticket = {
        ticketId: getVal(['ticket id', 'ticket_id', 'id', 'ticketid'], `TK-${Date.now()}-${i}`),
        assigneeName: getVal(['assignee name', 'assignee', 'owner', 'agent'], 'Unassigned'),
        createdDate: getVal(['ticket created - date', 'created date', 'createdDate', 'date'], new Date().toISOString().split('T')[0]),
        createdHour: getVal(['ticket created - hour', 'created hour', 'hour'], '00:00'),
        solvedDate: getVal(['ticket solved - date', 'solved date', 'solvedDate', 'resolution date'], 'Pending'),
        country: getVal(['country'], 'N/A'),
        f5Number: getVal(['f5 number (6 digits only)', 'f5 number', 'f5'], 'N/A'),
        channel: getVal(['case natures -> channel [mapped]', 'channel', 'contact channel'], 'Email'),
        product: getVal(['case natures -> product [mapped]', 'product'], 'General'),
        inboundSubCategory: getVal(['case natures -> inbound sub-category [mapped]', 'inbound sub-category', 'category'], 'General'),
        natureType: getVal(['case natures -> nature type [mapped]', 'nature type', 'nature'], 'Support'),
        ratedSatisfaction: getVal(['rated satisfaction ticket rating', 'satisfaction rating', 'rated satisfaction', 'satisfaction', 'rating', 'csat score', 'satisfaction score'], '') || getVal(['ticket satisfaction rating', 'ticket rating', 'customer rating'], ''),
        ticketRating: getVal(['ticket satisfaction rating', 'ticket rating', 'customer rating'], '') || getVal(['rated satisfaction ticket rating', 'satisfaction rating', 'rated satisfaction', 'satisfaction', 'rating', 'csat score'], ''),
        subject: getVal(['ticket subject', 'subject', 'ticket description'], 'No subject'),
        teamName: normalizeTeamNameVal(getVal(['team', 'team name', 'support team'], 'General', inferIdx)),
      }
      tickets.push(ticket)
    }
  }
  return tickets
}

const parsed = parseCSV(csv)
console.log('Parsed tickets:')
console.table(parsed.map(t => ({ ticketId: t.ticketId, teamName: t.teamName, solvedDate: t.solvedDate, rated: t.ratedSatisfaction })))

// Compute Egypt vs Global
const map = { egypt: { tickets: 0, resolved: 0, satisfactionSum: 0, ratedCount: 0 }, global: { tickets: 0, resolved: 0, satisfactionSum: 0, ratedCount: 0 } }
parsed.forEach(t => {
  const team = (t.teamName || '').toLowerCase()
  if (team.includes('egypt')) {
    map.egypt.tickets++
    if (t.solvedDate && t.solvedDate !== 'Pending') map.egypt.resolved++
    const r = parseFloat(t.ratedSatisfaction) || 0
    if (r > 0) { map.egypt.satisfactionSum += r; map.egypt.ratedCount++ }
  }
  if (team.includes('global')) {
    map.global.tickets++
    if (t.solvedDate && t.solvedDate !== 'Pending') map.global.resolved++
    const r = parseFloat(t.ratedSatisfaction) || 0
    if (r > 0) { map.global.satisfactionSum += r; map.global.ratedCount++ }
  }
})

const eg = map.egypt, gl = map.global
console.log('\nEgypt vs Global:')
console.log(`Egypt: ${eg.tickets} tickets • ${eg.resolved} resolved • ${eg.ratedCount? (eg.satisfactionSum/eg.ratedCount).toFixed(1) : 0}% avg`)
console.log(`Global: ${gl.tickets} tickets • ${gl.resolved} resolved • ${gl.ratedCount? (gl.satisfactionSum/gl.ratedCount).toFixed(1) : 0}% avg`)
