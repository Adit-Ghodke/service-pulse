import { threshold, type Report } from './metrics'
import { day, name, number, percent, rateChange } from './format'
import { Icon } from './Icon'

export function ServiceTable({ view, select }: { view: Report, select: (id: string) => void }) {
  const focused = view.summary.length === 1
  const end = day(view.days.at(-1)!)
  return <section className="panel table">
    <div className="sectionHead">
      <h2>{focused ? name(view.summary[0].service) + ' overview' : <>Service breakdown <span>{view.summary.length}</span></>}</h2>
      <details>
        <summary>How we compare</summary>
        <p>We compare the selected dates with the preceding {view.days.length} {view.days.length === 1 ? 'day' : 'days'}.
          Each period needs complete reporting and positive traffic. We divide total errors by total requests
          before rounding. Rate change is measured in percentage points (pp).</p>
        <p>A rise of at least {threshold.points.toFixed(2)} pp with at least {threshold.errors} current errors flags a service.
          These demo thresholds filter out small increases and low volumes. Flagged services with more errors rank first.</p>
        <p>P95 is the daily response time that 95% of requests met or beat on {end}. Coverage counts confirmed days in the selected period.</p>
      </details>
    </div>
    <small className="hint">Scroll sideways for change, requests, P95 and coverage →</small>
    <div className="scroll" tabIndex={0} role="region" aria-label="Service metrics">
      <table>
        <caption className="sr">Usage by service</caption>
        <thead><tr>
          <th scope="col">Service</th><th scope="col">Error rate</th><th scope="col">Errors</th>
          <th scope="col">Rate change</th><th scope="col">Requests</th>
          <th scope="col">P95 · {end}</th><th scope="col">Coverage</th>
        </tr></thead>
        <tbody>{view.summary.map(row => <tr key={row.service} className={row.flagged ? 'flagged' : ''}>
          <th scope="row">
            <div className="identity">
              <span className={'symbol ' + row.service}><Icon id={row.service} /></span>
              <div>{focused ? name(row.service) :
                <button onClick={() => select(row.service)}>{name(row.service)}<span aria-hidden="true">›</span></button>}
                <small>{row.region}</small>
              </div>
            </div>
          </th>
          <td><b>{percent(row.rate)}</b></td>
          <td>{row.days ? number(row.errors) : '—'}</td>
          <td>{row.change === null ? <span className="reason">{row.reason}</span> :
            <span className={row.flagged ? 'flag' : ''}>
              {row.flagged && <><span className="sr">Flagged</span>↑ </>}
              {rateChange(row.change)}</span>}</td>
          <td>{row.days ? number(row.requests) : '—'}</td>
          <td>{row.latency == null ? <span className="reason">{row.latency === null ? 'Unavailable' : 'No record'}</span>
            : number(row.latency) + ' ms'}</td>
          <td>{row.days}/{view.days.length} {view.days.length === 1 ? 'day' : 'days'}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </section>
}
