/** Local calendar date as YYYY-MM-DD (not UTC, so "today" matches the user's day). */
export function toDateString(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** The last `count` days ending at `from`, oldest first. */
export function lastDays(count = 7, from = new Date()) {
  const days = []
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() - i)
    days.push({
      date: toDateString(d),
      label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      title: d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
    })
  }
  return days
}
