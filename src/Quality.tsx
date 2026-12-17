import { useRef } from 'react'
import type { Usage } from '../shared/types'
import { day } from './format'
import { Icon } from './Icon'

export function Quality({ data }: { data: Usage }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { input, accepted, expected } = data.coverage
  return <>
    <button className="quality" onClick={() => ref.current?.showModal()}>
      <Icon id="database" size={16} />Data quality <span>{data.issues.length} {data.issues.length === 1 ? 'issue' : 'issues'}</span>
    </button>
    <dialog ref={ref} aria-labelledby="quality-title">
      <div className="bar">
        <h2 id="quality-title">Data quality</h2>
        <button aria-label="Close" onClick={() => ref.current?.close()}><Icon id="close" /></button>
      </div>
      <p>Entire file · {day(data.from)} – {day(data.to, true)}</p>
      <p><b>{accepted}/{expected} confirmed service-days</b> from {input} source rows.
        We expect one row per service per day. Missing rows are never counted as zero.</p>
      <ul>{data.issues.map((issue, index) => <li key={index}>
        <b>{issue.date && day(issue.date)} {issue.service}</b>
        {issue.source && <small>Source row {issue.source}</small>}
        <p>{issue.message}</p>
      </li>)}</ul>
    </dialog>
  </>
}
