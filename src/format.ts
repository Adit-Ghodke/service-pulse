export const number = (n: number) => n.toLocaleString('en-US')
export const percent = (value: number | null) => value === null ? 'Unavailable' : value.toFixed(2) + '%'
export const name = (id: string) => id.split('-').map(word =>
  word === 'api' ? 'API' : word[0].toUpperCase() + word.slice(1)).join(' ')

export function day(date: string, year = false) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: year ? 'numeric' : undefined, timeZone: 'UTC',
  })
}
