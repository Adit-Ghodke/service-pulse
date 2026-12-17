import type { Report } from './metrics'
import { day, name, number, percent } from './format'

type Daily = Report['daily']
type Metric = 'rate' | 'errors' | 'requests'

function points(daily: Daily, metric: Metric, width: number, height: number, ceiling?: number) {
  const values = daily.map(d => d.reported ? d[metric] : null)
  const valid = values.filter(v => v !== null)
  const min = ceiling ? 0 : Math.min(...valid)
  const max = ceiling ?? Math.max(...valid)
  return values.map((v, i) => v === null ? null : {
    x: i * width / (values.length - 1),
    y: max === min ? height / 2 : height * (max - v) / (max - min),
    complete: daily[i].complete,
  })
}

function line(plot: ReturnType<typeof points>) {
  return plot.map((p, i) => p ? `${plot[i - 1] ? 'L' : 'M'}${p.x},${p.y}` : '').join(' ')
}

export function Sparkline({ daily, metric }: { daily: Daily, metric: Metric }) {
  if (daily.length < 2 || daily.some(d => !d.complete || d[metric] === null)) return null
  const path = line(points(daily, metric, 120, 35))
  return <div className="mini" aria-hidden="true"><svg className="spark" viewBox="-3 -4 126 50">
    <defs><linearGradient id={metric} x2="0" y2="1">
      <stop stopColor="currentColor" stopOpacity=".21" />
      <stop offset="1" stopColor="currentColor" stopOpacity="0" />
    </linearGradient></defs>
    <path d={path + ' V46 H0 Z'} fill={`url(#${metric})`} />
    <path d={path} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
  </svg><small>{day(daily[0].date)} – {day(daily.at(-1)!.date)}</small></div>
}

export function Trend({ view }: { view: Report }) {
  const { daily, summary } = view
  const focused = summary.length === 1
  const latency = focused ? summary[0].latencyComparison : null
  const ceiling = Math.max(0.1, Math.ceil(Math.max(...daily.map(d => d.rate ?? 0)) * 10) / 10)
  const intervals = Math.min(6, daily.length - 1)
  const ticks = Array.from({ length: intervals + 1 }, (_, i) =>
    Math.round(i * (daily.length - 1) / (intervals || 1)))
  const plot = daily.length > 1 ? points(daily, 'rate', 800, 160, ceiling) : []
  return <section className="panel trend">
    <h2>{focused && name(summary[0].service) + ' · '}Daily error rate</h2>
    {latency && <p>{daily.length === 1 ? 'Daily P95' : 'Average of daily P95 values'} was{' '}
      <b>{number(Math.round(latency.current))} ms</b>, compared with {number(Math.round(latency.prior))} ms
      over the previous {daily.length === 1 ? 'day' : `${daily.length} days`}.</p>}
    {daily.length > 1 && daily.some(d => d.rate !== null) && <>
      <div className="chart" aria-hidden="true">
        {[1, .75, .5, .25, 0].map(n => <span key={n}>{percent(n * ceiling)}</span>)}
        <svg viewBox="0 0 800 160" preserveAspectRatio="none">
          <path d={line(plot)} fill="none" stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </svg>
        {plot.map((p, i) => p && <i key={i} className={p.complete ? '' : 'incomplete'}
          style={{ left: p.x / 8 + '%', top: p.y / 1.6 + '%' }}
          title={day(daily[i].date) + ' · ' + percent(daily[i].rate)} />)}
        <div>{ticks.map(i =>
          <small key={i} style={{ left: i * 100 / (daily.length - 1) + '%' }}>{day(daily[i].date)}</small>)}</div>
      </div>
      {daily.some(d => !d.complete) && <p>Hollow points show partial coverage. Gaps indicate unavailable rates.</p>}
    </>}
    <details open={focused || daily.length === 1} key={String(focused) + daily.length}>
      <summary>Daily figures</summary>
      <div className="scroll" tabIndex={0} role="region" aria-label="Daily figures">
        <table>
          <caption className="sr">Daily service usage, latest first</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Error rate</th><th scope="col">Errors</th>
            <th scope="col">Requests</th>{focused && <><th scope="col">P95</th><th scope="col">Cost</th></>}
            <th scope="col">Services</th></tr></thead>
          <tbody>{daily.toReversed().map(d => <tr key={d.date}>
            <th scope="row">{day(d.date)}</th><td>{percent(d.rate)}</td>
            <td>{d.reported ? number(d.errors) : '—'}</td><td>{d.reported ? number(d.requests) : '—'}</td>
            {focused && <><td>{d.latency == null ? 'Unavailable' : number(d.latency) + ' ms'}</td>
              <td>{d.cost == null ? 'Unavailable' : '$' + (d.cost / 100).toFixed(2)}</td></>}
            <td>{d.reported}/{summary.length}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </details>
  </section>
}
