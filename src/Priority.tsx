import { Icon } from './Icon'
import { day, errorSummary, name, percent } from './format'
import type { Report } from './metrics'

export function Priority({ view, select }: { view: Report, select: (id: string) => void }) {
  const { priority, summary, prior, comparable } = view
  const focused = summary.length === 1
  const first = summary[0]
  const evidence = first.reason === 'Insufficient history'
    ? 'The file starts after the previous period began. Only current totals are available.'
    : first.missing ? `${name(first.service)} has no confirmed record for ${day(first.missing)}. Both periods need complete coverage.`
    : 'Both periods need positive request totals to compare error rates.'
  return <section className={priority ? 'panel priority' : 'panel neutral'}>
    {priority && <span className="alertIcon"><Icon id="warning" size={23} /></span>}
    <div>
      {priority ? <>
        <div className="headline">
          <h2>Investigate {name(priority.service)}{!focused && ' first'}</h2>
          <strong>{priority.share?.toFixed(1)}% of {view.partial ? 'reported errors (partial coverage)' : 'all errors'}</strong>
        </div>
        <p>Error rate rose from <b>{percent(priority.previous.rate)}</b> to <b>{percent(priority.rate)}</b>.{' '}
          {errorSummary(priority.previous.errors, priority.errors, priority.traffic!)}</p>
        <p className="next"><b>Next step</b> Review {name(priority.service)} logs and deployments around the rise in error rate.</p>
      </> : <>
        <h2>{focused && name(first.service) + ' · '}{comparable ? 'Below the alert threshold' : first.reason}</h2>
        <p>{comparable ? focused ? `Error rate was ${percent(first.rate)}, compared with ${percent(first.previous.rate)} previously.`
          : 'No comparable service crossed the alert threshold.' : evidence}</p>
      </>}
      <small>{comparable ? 'Compared with' : 'Previous period'} {day(prior.from)}{prior.from !== prior.to && ' – ' + day(prior.to)}</small>
    </div>
    {focused ? <button onClick={() => select('')}>All services</button> :
      priority && <button className="primary" onClick={() => select(priority.service)}>View {name(priority.service)} <Icon id="arrow" size={17} /></button>}
  </section>
}
