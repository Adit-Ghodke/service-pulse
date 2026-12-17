import { useRef, useState } from 'react'
import type { Period, Usage } from '../shared/types'
import { calendar } from '../shared/dates'
import { latest, type Filters, type Report } from './metrics'
import { day, name } from './format'
import { Icon } from './Icon'

interface Props {
  data: Usage
  filters: Filters
  view: Report
  apply: (filters: Filters) => void
}

export function Toolbar({ data, filters, view, apply }: Props) {
  const [draft, setDraft] = useState<Period | null>(null)
  const [query, setQuery] = useState<string | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const range = { from: data.from, to: data.to }
  const invalid = draft && (!draft.from || !draft.to || draft.from < data.from ||
    draft.to > data.to || draft.from > draft.to)
  const search = query?.trim().toLowerCase().replaceAll('-', ' ') ?? ''
  const matches = data.services.filter(s => name(s).toLowerCase().includes(search))
  function setPeriod(period: Period) {
    apply({ ...period, service: filters.service })
    setDraft(null)
  }
  function select(service: string) {
    apply({ ...filters, service })
    setDraft(null)
    if (query !== null) trigger.current?.focus()
    setQuery(null)
  }
  return <>
    <div className="toolbar">
      <div className="picker" onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setQuery(null)
      }} onKeyDown={event => {
        if (event.key === 'Escape' && query !== null) {
          setQuery(null)
          trigger.current?.focus()
        }
      }}>
        <label className="select">
          <Icon id="layers" />
          <select aria-label="Service" value={filters.service} onChange={e => select(e.target.value)}>
            <option value="">All services</option>
            {data.services.map(s => <option key={s} value={s}>{name(s)}</option>)}
          </select>
          <Icon id="down" size={15} />
        </label>
        <button ref={trigger} aria-label="Find service" aria-expanded={query !== null}
          onClick={() => setQuery(query === null ? '' : null)}><Icon id="search" size={16} /></button>
        {query !== null && <div className="panel results">
          <input type="search" autoFocus aria-label="Find service by name" placeholder="Find service…"
            value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && matches.length === 1) select(matches[0])
            }} />
          {matches.map(s => <button key={s} onClick={() => select(s)}>
            <Icon id={s} size={16} />{name(s)}
          </button>)}
          {!matches.length && <p role="status">No matching services</p>}
        </div>}
      </div>
      <button aria-expanded={!!draft} onClick={() => setDraft(draft ? null : filters)}>
        <Icon id="calendar" />
        {filters.from !== filters.to && day(filters.from) + ' – '}{day(filters.to, true)}
        <Icon id="down" size={15} />
      </button>
      <button className="plain" onClick={() => {
        apply(latest(data))
        setDraft(null)
        setQuery(null)
      }}><Icon id="reset" size={16} />Reset</button>
      <span className="coverage">{view.reported}/{view.expected} service-days reported
        <span> · </span>{view.comparable}/{view.summary.length} comparable</span>
    </div>
    {draft && <form className="panel options" onSubmit={e => {
      e.preventDefault()
      if (!invalid) setPeriod(draft)
    }}>
      <button type="button" onClick={() => setPeriod(latest(data))}>Last 7 days</button>
      <button type="button" onClick={() => setPeriod(range)}>All {calendar(range).length} days</button>
      <label>From <input type="date" required min={data.from} max={data.to} value={draft.from}
        onChange={e => setDraft({ ...draft, from: e.target.value })} /></label>
      <label>To <input type="date" required min={data.from} max={data.to} value={draft.to}
        onChange={e => setDraft({ ...draft, to: e.target.value })} /></label>
      <button className="primary" disabled={!!invalid}>Apply dates</button>
      {invalid && <p role="alert">{draft.from > draft.to && draft.to
        ? 'Start date must be on or before end date.' : 'Choose both dates within the reporting period.'}</p>}
    </form>}
  </>
}
