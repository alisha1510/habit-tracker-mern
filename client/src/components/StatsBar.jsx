export default function StatsBar({ stats }) {
  if (!stats) return null

  const items = [
    { label: 'Done today', value: `${stats.completedToday}/${stats.totalHabits}` },
    { label: 'Best streak', value: `${stats.bestCurrentStreak}d` },
    { label: 'Longest ever', value: `${stats.longestStreakEver}d` },
    { label: '7-day rate', value: `${stats.weeklyCompletionRate}%` },
  ]

  return (
    <section className="stats" aria-label="Summary">
      {items.map((item) => (
        <div key={item.label} className="stat">
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </div>
      ))}
    </section>
  )
}
