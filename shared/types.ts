export interface Period {
  from: string
  to: string
}

export interface Row {
  date: string
  service: string
  region: string
  requests: number
  errors: number
  p95_ms: number | null
  costCents: number | null
}

export interface Issue {
  code: 'invalid' | 'duplicate' | 'conflict' | 'renamed' | 'latency' | 'cost' | 'missing_day'
  date?: string
  service?: string
  source?: number
  message: string
}

export interface Usage extends Period {
  services: string[]
  coverage: { input: number, expected: number, accepted: number }
  rows: Row[]
  issues: Issue[]
}
