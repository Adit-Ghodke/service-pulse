import { useEffect, useState } from 'react'
import type { Usage } from '../shared/types'
import { Toolbar } from './Filters'
import { Quality } from './Quality'
import { Icon } from './Icon'
import { Trend, Sparkline } from './Trend'
import { report, latest } from './metrics'
import { day, number, percent } from './format'
import { ServiceTable } from './ServiceTable'
import { Priority } from './Priority'
import './styles.css'

const labels = { rate: 'Error rate', errors: 'Recorded errors', requests: 'Requests' }

export default function App() {
  const [data, setData] = useState<Usage>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    fetch('/api/usage').then(response => {
      if (!response.ok) throw Error()
      return response.json()
    }).then(setData).catch(() => setFailed(true))
  }, [attempt])

  return <>
    <header><div className="wrap bar">
      <div className="brand">
        <img width="40" height="40" src="/pulse.svg" alt="" />
        <div><h1>Service operations</h1><small>Daily reliability and traffic</small></div>
      </div>
      {data && <div className="meta"><span>Data through {day(data.to, true)}</span>
        <Quality data={data} /></div>}
    </div></header>
    <main className="wrap">
      {data ? <Dashboard data={data} /> : failed ?
        <section className="panel" role="alert">Couldn’t load service usage. <button onClick={() => {
          setFailed(false)
          setAttempt(attempt + 1)
        }}>Retry</button></section> : <p role="status">Loading service usage…</p>}
    </main>
  </>
}

function Dashboard({ data }: { data: Usage }) {
  const [filters, setFilters] = useState(() => latest(data))
  const select = (service: string) => setFilters({ ...filters, service })
  const view = report(data, filters)
  return <>
    <Toolbar data={data} filters={filters} view={view} apply={setFilters} />
    {!view.reported ? <section className="panel empty" role="status">
      <h2>No records for this period</h2>
      <p>No confirmed traffic was reported for the selection. Requests and errors are unknown.</p>
      <button onClick={() => select('')}>Show all services</button>
    </section> : <>
      <Priority view={view} select={select} />
      <div className="metrics" aria-live="polite">
        {(['rate', 'errors', 'requests'] as const).map(metric =>
          <section className={'panel metric ' + metric} key={metric}>
            <div><span><Icon id={metric} />{labels[metric]}</span>
              <strong>{metric === 'rate' ? percent(view.rate) : number(view[metric])}</strong>
            </div>
            <Sparkline daily={view.daily} metric={metric} />
          </section>)}
      </div>
      {view.reported < view.expected && <p className="partial">Partial totals · Missing service-days are excluded. See Data quality for details.</p>}
      <ServiceTable view={view} select={select} />
      <Trend view={view} />
    </>}
  </>
}
