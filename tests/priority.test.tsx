import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { clean } from '../server/clean'
import { report } from '../src/metrics'
import { Priority } from '../src/Priority'
import raw from '../data/service-usage.json'

test('a rising error rate can coincide with fewer errors or the same count', () => {
  for (const [previous, message] of [[200, 'Errors fell from 200 to 100'], [100, 'Errors stayed at 100']] as const) {
    const data = clean([
      { ...raw[0], date: '2026-10-01', requests: 20000, errors: previous },
      { ...raw[0], date: '2026-10-02', requests: 5000, errors: 100 },
    ])
    const view = report(data, { service: raw[0].service, from: data.to, to: data.to })
    const html = renderToStaticMarkup(<Priority view={view} select={() => {}} />)
    const text = html.replace(/<[^>]+>/g, '')
    expect(text).toContain(message)
    expect(text).toContain('traffic fell 75.0%')
    expect(text).toContain('2.00%')
  }
})
