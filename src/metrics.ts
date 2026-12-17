import type { Period, Row, Usage } from '../shared/types'
import { calendar, shift } from '../shared/dates'

export interface Filters extends Period {
  service: string
}

export function totals(rows: Row[]) {
  const requests = rows.reduce((sum, row) => sum + row.requests, 0)
  const errors = rows.reduce((sum, row) => sum + row.errors, 0)
  return { requests, errors, rate: requests ? 100 * errors / requests : null }
}

function averageP95(rows: Row[]) {
  const values = rows.map(row => row.p95_ms).filter(ms => ms !== null)
  if (!values.length || values.length !== rows.length) return null
  return values.reduce((sum, ms) => sum + ms, 0) / values.length
}

export const threshold = { points: 0.5, errors: 100 }

export function latest(data: Usage): Filters {
  const start = shift(data.to, -6)
  return { from: start < data.from ? data.from : start, to: data.to, service: '' }
}

export function report(data: Usage, filters: Filters) {
  const days = calendar(filters)
  const prior = { from: shift(filters.from, -days.length), to: shift(filters.from, -1) }
  const baseline = calendar(prior)
  const services = data.services.filter(s => !filters.service || s === filters.service)
  const periodRows = data.rows.filter(r => days.includes(r.date))
  const current = filters.service ? periodRows.filter(r => r.service === filters.service) : periodRows
  const all = totals(periodRows)
  const partial = periodRows.length < days.length * data.services.length
  const summary = services.map(service => {
    const rows = current.filter(r => r.service === service)
    const endRow = rows.find(r => r.date === filters.to)
    const before = data.rows.filter(r => r.service === service && baseline.includes(r.date))
    const now = totals(rows)
    const previous = totals(before)
    const share = all.errors ? 100 * now.errors / all.errors : null
    const missing = days.find(date => !rows.some(r => r.date === date))
      ?? baseline.find(date => !before.some(r => r.date === date))
    const reason = prior.from < data.from ? 'Insufficient history'
      : missing ? 'Incomplete comparison'
      : !now.requests || !previous.requests ? 'No traffic to compare' : null

    // Subtract fractions before dividing so an exact threshold isn't lost to rounding.
    const change = reason ? null : 100 * (now.errors * previous.requests - previous.errors * now.requests)
      / (now.requests * previous.requests)
    const flagged = change !== null && change >= threshold.points && now.errors >= threshold.errors
    const traffic = reason ? null : 100 * (now.requests - previous.requests) / previous.requests
    const priorP95 = averageP95(before)
    const currentP95 = averageP95(rows)
    const latencyComparison = !reason && priorP95 !== null && currentP95 !== null
      ? { prior: priorP95, current: currentP95 } : null
    return { service, latencyComparison, region: rows[0]?.region, days: rows.length, latency: endRow?.p95_ms,
      ...now, share, previous, missing, reason, change, traffic, flagged }
  }).sort((a, b) => Number(b.flagged) - Number(a.flagged) || b.errors - a.errors ||
    (b.change ?? 0) - (a.change ?? 0) || a.service.localeCompare(b.service))

  const daily = days.map(date => {
    const rows = current.filter(r => r.date === date)
    const only = services.length === 1 ? rows[0] : undefined
    return { date, ...totals(rows), reported: rows.length, complete: rows.length === services.length,
      latency: only?.p95_ms, cost: only?.costCents }
  })
  return { daily, partial, ...(filters.service ? totals(current) : all), summary, days, reported: current.length, expected: days.length * services.length,
    prior, priority: summary.find(s => s.flagged), comparable: summary.filter(s => !s.reason).length }
}

export type Report = ReturnType<typeof report>
