import type { Issue, Row, Usage } from '../shared/types'
import { calendar, validDay } from '../shared/dates.ts'

const services = ['auth-api', 'ledger', 'media-resize', 'notifications',
  'payments-api', 'reports', 'search', 'web-gateway']

type Candidate = {
  row: Row
  original: string
  source: number
  cost: unknown
}

function count(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function resolveDay(group: Candidate[], service: string) {
  if (group.length === 1) return group[0]
  const exact = group.filter(item => item.original === service)
  return exact.length === 1 ? exact[0] : null
}

export function clean(input: unknown): Usage {
  if (!Array.isArray(input)) throw new Error('Expected a usage array')
  const seen = new Set<string>()
  const groups = new Map<string, Candidate[]>()
  const issues: Issue[] = []
  const rows: Row[] = []
  const dates: string[] = []

  input.forEach((item, index) => {
    const source = index + 1
    const { date, service, region, requests, errors, p95_ms, cost_usd } = item ?? {}
    if (!validDay(date) || typeof service !== 'string' ||
        typeof region !== 'string' || !region.trim() ||
        !count(requests) || !count(errors) || errors > requests) {
      issues.push({ code: 'invalid', source, message: 'Excluded invalid identifiers or traffic counts.' })
      return
    }

    const key = JSON.stringify([date, service, region, requests, errors, p95_ms, cost_usd],
      (_, value) => value === undefined ? { absent: true } : value)
    if (seen.has(key)) {
      issues.push({ code: 'duplicate', source, date, service, message: 'Exact duplicate removed. Counted once.' })
      return
    }
    seen.add(key)
    const name = service.trim().toLowerCase()
    if (!services.includes(name)) {
      issues.push({ code: 'invalid', source, date, service, message: 'Unknown service excluded.' })
      return
    }
    dates.push(date)
    const cents = typeof cost_usd === 'number' ? Math.round(cost_usd * 100) : NaN
    const row: Row = {
      date, service: name, region, requests, errors,
      p95_ms: Number.isFinite(p95_ms) && p95_ms >= 0 ? p95_ms : null,
      costCents: count(cents) && cents / 100 === cost_usd ? cents : null,
    }
    const id = date + name
    const group = groups.get(id) ?? []
    group.push({ row, original: service, source, cost: cost_usd })
    groups.set(id, group)
  })

  if (!dates.length) throw new Error('No usable service days')
  dates.sort()
  const period = { from: dates[0], to: dates[dates.length - 1] }
  const days = calendar(period)
  for (const date of days) {
    for (const service of services) {
      const group = groups.get(date + service) ?? []
      const chosen = resolveDay(group, service)
      for (const item of group) {
        if (item !== chosen) {
          issues.push({ code: 'conflict', date, service, source: item.source,
            message: `Excluded “${item.original}” (${item.row.requests.toLocaleString('en-US')} requests). Conflicting records for this day.` })
        }
      }
      if (!chosen) {
        issues.push({ code: 'missing_day', date, service, message: 'No confirmed record. Traffic is unknown.' })
        continue
      }

      const { row, source, original, cost } = chosen
      const info = { date, service, source }
      if (original !== service) issues.push({ ...info, code: 'renamed', message: `Standardised “${original}”.` })
      if (row.p95_ms === null) issues.push({ ...info, code: 'latency', message: 'P95 unavailable. Traffic retained.' })
      if (row.costCents === null) {
        const reason = typeof cost === 'number' && cost < 0 ? `Unconfirmed adjustment of −$${Math.abs(cost)}.` : 'Cost unavailable.'
        issues.push({ ...info, code: 'cost', message: reason + ' Cost set aside. Traffic retained.' })
      }
      rows.push(row)
    }
  }
  if (!rows.length) throw new Error('No confirmed records')
  issues.sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''))
  return { ...period, services, rows, issues,
    coverage: { input: input.length, expected: services.length * days.length, accepted: rows.length } }
}
