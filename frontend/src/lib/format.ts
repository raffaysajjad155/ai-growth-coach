const labels: Record<string, string> = {
  missing_error_handling: 'Missing error handling',
  no_input_validation: 'No input validation',
  outdated_syntax: 'Outdated syntax',
  array_bounds_error: 'Array bounds error',
  inefficient_loop: 'Inefficient loop',
  uncategorized: 'Uncategorized',
  clean: 'Clean',
}
export const category = (key: string) =>
  labels[key] ??
  key.replace(/[_-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
export const shortName = (email: string) => email.split('@')[0]
export const shortDate = (date: string) =>
  new Date(date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
export function ago(date: string) {
  const seconds = Math.max(0, (Date.now() - Date.parse(date)) / 1000)
  if (seconds < 60) return 'just now'
  for (const [size, unit] of [
    [86400, 'day'],
    [3600, 'hour'],
    [60, 'minute'],
  ] as const) {
    if (seconds >= size)
      return new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(
        -Math.floor(seconds / size),
        unit,
      )
  }
  return shortDate(date)
}
