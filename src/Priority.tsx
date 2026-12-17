import { Icon } from './Icon'
import { day, name, number, percent } from './format'
import type { Report } from './metrics'

export function Priority({ view, select }: { view: Report, select: (id: string) => void }) {
  const { priority, summary, prior, comparable } = view
  const focused = summary.length === 1
  const traffic = priority?.traffic ?? 0
  const trafficText = traffic === 0 ? 'was unchanged' :
    (traffic > 0 ? 'rose ' : 'fell ') + Math.abs(traffic).toFixed(1) + '%'
  const first = summary[0]
  const evidence = first.reason === 'Insufficient history'
    ? 'The file starts after the previous period began. Only current totals are available.'
    : first.missing ? `${name(first.service)} has no confirmed record for ${day(first.missing)}. Both periods need complete coverage.`
    : 'Both periods need positive request totals to compare error rates.'
  return <section className={priority ? 'panel priority' : 'panel neutral'}>
    {priority && <span className="alertIcon"><Icon id="warning" size={23} /></span>}
    <div>
      {priority ? <>
        <h2>Investigate {name(priority.service)}{!focused && ' first'}</h2>
        <p>Error rate rose from <b>{percent(priority.previous.rate)}</b> to <b>{percent(priority.rate)}</b>.
          {' '}Errors rose from {number(priority.previous.errors)} to <b>{number(priority.errors)}</b> while traffic {trafficText}.</p>
        <p className="next"><b>Next step</b> Check {name(priority.service)} logs and recent deployments around the increase.</p>
      </> : <>
        <h2>{comparable ? 'No comparable service crossed the alert threshold' : first.reason}</h2>
        <p>{comparable ? 'Review individual changes below.' : evidence}</p>
      </>}
      <small>{comparable ? 'Compared with' : 'Previous period'} {day(prior.from)}{prior.from !== prior.to && ' – ' + day(prior.to)}</small>
    </div>
    {focused ? <button onClick={() => select('')}>All services</button> :
      priority && <button className="primary" onClick={() => select(priority.service)}>View {name(priority.service)} <Icon id="arrow" size={17} /></button>}
  </section>
}
