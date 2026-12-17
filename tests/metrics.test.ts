import { expect, test } from 'vitest'
import { report, totals, latest } from '../src/metrics'
import { clean } from '../server/clean'
import { rateChange } from '../src/format'
import raw from '../data/service-usage.json'

const data = clean(raw)
const row = data.rows[0]

test('weights by requests, including days without errors', () => {
  expect(totals([{ ...row, requests: 100, errors: 10 }, { ...row, requests: 900, errors: 0 }]).rate).toBe(1)
  expect(totals([]).rate).toBeNull()
  expect(totals([{ ...row, requests: 0, errors: 0 }]).rate).toBeNull()
})

test('scope changes every full-month metric', () => {
  expect(report(data, { ...data, service: '' })).toMatchObject({ requests: 44229319, errors: 167518, reported: 239 })
  expect(report(data, { ...data, service: 'search' })).toMatchObject({ requests: 6930654, errors: 79002, reported: 30 })
})

test('latest week uses the preceding full week and skips an incomplete gateway baseline', () => {
  const view = report(data, latest(data))
  expect(view).toMatchObject({ requests: 10454127, errors: 62655, comparable: 7,
    prior: { from: '2026-10-17', to: '2026-10-23' },
    priority: { service: 'search', errors: 42156, requests: 1564182,
      previous: { requests: 1605568, errors: 13495 } } })
  expect(view.priority?.change).toBeCloseTo(1.85)
  expect(view.summary.find(s => s.service === 'web-gateway')?.change).toBeNull()
})

function sample(errors: number, other: number, ledgerRequests = 20000) {
  const rows = ['ledger', 'reports'].flatMap((service, i) => [
    { ...row, service, date: '2026-10-01', requests: 20000, errors: 0 },
    { ...row, service, date: '2026-10-02', requests: i ? 20000 : ledgerRequests, errors: i ? other : errors },
  ])
  return report({ ...data, rows }, { from: '2026-10-02', to: '2026-10-02', service: '' })
}

test('includes the exact threshold and ranks qualifying services by error volume', () => {
  expect(sample(100, 99).priority?.service).toBe('ledger')
  expect(sample(100, 120).priority?.service).toBe('reports')
  expect(sample(0, 0).priority).toBeUndefined()
})

test('a large rate increase cannot override the 100-error minimum', () => {
  const view = sample(99, 0, 1000)
  expect(view.summary[0].change).toBeCloseTo(9.9)
  expect(view.priority).toBeUndefined()
})

test('high volume cannot override the half-point minimum', () => {
  const view = sample(400, 0, 100000)
  expect(view.summary[0].change).toBeCloseTo(0.4)
  expect(view.priority).toBeUndefined()
})

test('ties use the larger rate increase, then alphabetical service name', () => {
  expect(sample(200, 200, 30000).priority?.service).toBe('reports')
  expect(sample(200, 200).priority?.service).toBe('ledger')
})

test('a single day has exact values, missing days stay unknown', () => {
  const last = { from: data.to, to: data.to, service: 'search' }
  const view = report(data, last)
  expect(view.daily).toHaveLength(1)
  expect(view.daily[0]).toMatchObject({ requests: 276439, errors: 9911, latency: 1389, cost: 13204 })
  expect(view.rate).toBeCloseTo(3.59)
  const gap = report(data, { from: '2026-10-19', to: '2026-10-19', service: 'web-gateway' })
  expect(gap.reported).toBe(0)
  expect(gap.daily[0].rate).toBeNull()
  const month = report(data, { ...data, service: '' })
  expect(month.daily[18].complete).toBe(false)
  expect(month.comparable).toBe(0)
  expect(month.priority).toBeUndefined()
})

test('error share keeps the all-service denominator when focused and marks partial periods', () => {
  const filters = latest(data)
  const focused = { ...filters, service: 'search' }
  const view = report(data, focused)
  expect(view.priority?.share).toBeCloseTo(67.3, 1)
  expect(view.priority?.share).toEqual(report(data, filters).priority?.share)
  expect(view.partial).toBe(false)
  expect(report(data, { ...focused, from: data.from }).partial).toBe(true)
  expect(sample(0, 0).summary[0].share).toBeNull()
})

test('compares average daily P95 only across two complete sets of measurements', () => {
  const filters = { ...latest(data), service: 'search' }
  const latency = report(data, filters).summary[0].latencyComparison
  expect(latency?.prior).toBeCloseTo(330.86)
  expect(latency?.current).toBeCloseTo(1058.71)
  const rows = data.rows.map(r => r.date === '2026-10-18' ? { ...r, p95_ms: null } : r)
  const view = report({ ...data, rows }, filters)
  expect(view.summary[0].latencyComparison).toBeNull()
  expect(view.priority?.service).toBe('search')
})

test('tiny movements retain their direction without signed zero', () => {
  expect(rateChange(0.001)).toBe('<0.01 pp rise')
  expect(rateChange(-0.001)).toBe('<0.01 pp fall')
  expect(rateChange(0)).toBe('No change')
  expect(rateChange(0.005)).toBe('+0.01 pp')
})
