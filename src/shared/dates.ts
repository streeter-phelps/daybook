// Dates are local calendar days stored as YYYY-MM-DD, so they sort as text
// and never shift with the time zone.

export function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const today = () => toDay(new Date())

export function fromDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function isDay(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    toDay(fromDay(value)) === value
  )
}

export function formatDay(day: string, options: Intl.DateTimeFormatOptions): string {
  return fromDay(day).toLocaleDateString(undefined, options)
}

export const longDay = (day: string) =>
  formatDay(day, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

export function addDays(day: string, count: number): string {
  const date = fromDay(day)
  date.setDate(date.getDate() + count)
  return toDay(date)
}

/** The last `count` days, oldest first, ending today. */
export function recentDays(count: number): string[] {
  const last = today()
  return Array.from({ length: count }, (_, i) => addDays(last, i - count + 1))
}
