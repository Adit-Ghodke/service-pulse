import { expect, test } from 'vitest'
import raw from '../data/service-usage.json'
import { clean } from '../server/clean'

const row = raw[0]

test('deduplicates first and resolves aliases independently of order', () => {
  const rows = [row, { ...row }, { ...row, service: 'Auth-API', errors: 90 }]
  for (const input of [rows, [...rows].reverse()]) {
    const { rows: accepted, issues } = clean(input)
    expect(accepted).toHaveLength(1)
    expect(accepted[0].errors).toBe(row.errors)
    expect(issues.map(i => i.code)).toEqual(expect.arrayContaining(['duplicate', 'conflict']))
  }
})

test('normalises a lone variant and sets aside competing exact records', () => {
  const result = clean([row, { ...row, errors: 1 }, { ...raw[1], service: ' Payments-API ' }])
  expect(result.rows.map(r => r.service)).toEqual(['payments-api'])
  expect(result.issues.filter(i => i.code === 'conflict')).toHaveLength(2)
})

test('rejects bad days, unknown services and invalid traffic without coercion', () => {
  for (const input of [null, [], [null], [{ ...row, date: '2026-02-30' }],
    [{ ...row, service: 'other' }], [{ ...row, requests: '100' }],
    [{ ...row, errors: null }], [{ ...row, errors: row.requests + 1 }]]) {
    expect(() => clean(input)).toThrow()
  }
})

test('missing and disputed values preserve traffic', () => {
  const result = clean([{ ...row, p95_ms: null, cost_usd: -2 }])
  expect(result.rows[0]).toMatchObject({ requests: row.requests, errors: row.errors, p95_ms: null, costCents: null })
  expect(result.issues.map(i => i.code)).toEqual(expect.arrayContaining(['latency', 'cost']))
})

test('reconciles input, coverage and money without filling in the gap', () => {
  const { coverage, rows, issues } = clean(raw)
  expect(coverage).toEqual({ input: 241, accepted: 239, expected: 240 })
  expect(rows).toEqual(clean([...raw].reverse()).rows)
  expect(issues).toHaveLength(6)
  expect(issues).toContainEqual(expect.objectContaining({ code: 'missing_day', service: 'web-gateway', date: '2026-10-19' }))
  expect(rows.filter(r => r.p95_ms !== null)).toHaveLength(237)
  expect(rows.filter(r => r.costCents !== null)).toHaveLength(238)
  expect(rows.reduce((sum, r) => sum + (r.costCents ?? 0), 0)).toBe(1671325)
})
