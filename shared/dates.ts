import type { Period } from './types'

export function validDay(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) && shift(value, 0) === value
}

export function shift(date: string, days: number) {
  return new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10)
}

export function calendar({ from, to }: Period) {
  const length = (Date.parse(to) - Date.parse(from)) / 86400000 + 1
  return Array.from({ length }, (_, i) => shift(from, i))
}
