export const number = (n: number) => n.toLocaleString('en-US')
export const percent = (value: number | null) => value === null ? 'Unavailable' : value.toFixed(2) + '%'
export const name = (id: string) => id.split('-').map(word =>
  word === 'api' ? 'API' : word[0].toUpperCase() + word.slice(1)).join(' ')

export function day(date: string, year = false) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: year ? 'numeric' : undefined, timeZone: 'UTC',
  })
}

export function errorSummary(before: number, now: number, traffic: number) {
  const count = now === before ? `stayed at ${number(now)}`
    : `${now > before ? 'rose' : 'fell'} from ${number(before)} to ${number(now)}`
  const amount = Math.abs(traffic) < 0.05 ? 'less than 0.1%' : Math.abs(traffic).toFixed(1) + '%'
  const demand = traffic === 0 ? 'was unchanged' : `${traffic > 0 ? 'rose' : 'fell'} ${amount}`
  return `Errors ${count} while traffic ${demand}.`
}

export function rateChange(points: number) {
  if (points === 0) return 'No change'
  if (Math.abs(points) < 0.005) return points > 0 ? '<0.01 pp rise' : '<0.01 pp fall'
  return (points > 0 ? '+' : '') + points.toFixed(2) + ' pp'
}
