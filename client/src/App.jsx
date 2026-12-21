import { useCallback, useEffect, useState } from 'react'
import * as api from './api'
import HabitCard from './components/HabitCard'
import HabitForm from './components/HabitForm'
import StatsBar from './components/StatsBar'
import { toDateString } from './utils/date'
import './App.css'

export default function App() {
  const [habits, setHabits] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [now] = useState(() => new Date())
  const today = toDateString(now)

  const refreshStats = useCallback(() => api.getStats().then(setStats), [])

  useEffect(() => {
    Promise.all([api.getHabits(), api.getStats()])
      .then(([list, summary]) => {
        setHabits(list)
        setStats(summary)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // Run a mutation, surface any failure in the banner, and keep stats in sync.
  async function run(action) {
    setError('')
    try {
      await action()
      await refreshStats()
    } catch (err) {
      setError(err.message)
    }
  }

  const replace = (updated) => setHabits((list) => list.map((h) => (h.id === updated.id ? updated : h)))

  const handleCreate = async (values) => {
    const created = await api.createHabit(values)
    setHabits((list) => [...list, created])
    await refreshStats()
  }

  const handleUpdate = async (id, values) => {
    replace(await api.updateHabit(id, values))
  }

  const handleToggle = (id, date) => run(async () => replace(await api.toggleHabit(id, date)))

  const handleDelete = (id) =>
    run(async () => {
      await api.deleteHabit(id)
      setHabits((list) => list.filter((h) => h.id !== id))
    })

  return (
    <main className="app">
      <header>
        <h1>Habit Tracker</h1>
        <p className="muted">
          {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </header>

      <StatsBar stats={stats} />

      {error && <p className="banner error" role="alert">{error}</p>}

      <section className="panel">
        <h2>New habit</h2>
        <HabitForm onSubmit={handleCreate} />
      </section>

      <section>
        <h2>Your habits</h2>
        {loading && <p className="muted">Loading…</p>}
        {!loading && habits.length === 0 && !error && (
          <p className="muted">No habits yet. Add one above to start a streak.</p>
        )}
        <ul className="grid">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              today={today}
              onToggle={handleToggle}
              onUpdate={async (id, values) => {
                await handleUpdate(id, values)
                await refreshStats()
              }}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      </section>
    </main>
  )
}
