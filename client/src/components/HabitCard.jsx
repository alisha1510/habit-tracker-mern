import { useState } from 'react'
import HabitForm from './HabitForm'
import { lastDays } from '../utils/date'

export default function HabitCard({ habit, today, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const days = lastDays(7)
  const done = new Set(habit.completions)

  if (editing) {
    return (
      <li className="card" style={{ '--accent': habit.color }}>
        <HabitForm
          initial={habit}
          submitLabel="Save changes"
          onCancel={() => setEditing(false)}
          onSubmit={async (values) => {
            await onUpdate(habit.id, values)
            setEditing(false)
          }}
        />
      </li>
    )
  }

  return (
    <li className="card" style={{ '--accent': habit.color }}>
      <div className="card-head">
        <div>
          <h3>{habit.name}</h3>
          {habit.description && <p className="muted">{habit.description}</p>}
        </div>
        <button
          className={`check ${habit.doneToday ? 'done' : ''}`}
          aria-pressed={habit.doneToday}
          aria-label={`${habit.doneToday ? 'Undo' : 'Complete'} ${habit.name} for today`}
          onClick={() => onToggle(habit.id, today)}
        >
          {habit.doneToday ? '✓' : ''}
        </button>
      </div>

      <div className="week" aria-label="Last 7 days">
        {days.map((day) => (
          <button
            key={day.date}
            className={`dot ${done.has(day.date) ? 'filled' : ''}`}
            title={day.title}
            aria-label={`${day.title}: ${done.has(day.date) ? 'done' : 'not done'}`}
            aria-pressed={done.has(day.date)}
            onClick={() => onToggle(habit.id, day.date)}
          >
            {day.label}
          </button>
        ))}
      </div>

      <div className="card-foot">
        <span>🔥 {habit.currentStreak} day streak</span>
        <span className="muted">Best {habit.longestStreak}</span>
        <span className="spacer" />
        <button className="link" onClick={() => setEditing(true)}>Edit</button>
        <button
          className="link danger"
          onClick={() => {
            if (window.confirm(`Delete "${habit.name}" and its history?`)) onDelete(habit.id)
          }}
        >
          Delete
        </button>
      </div>
    </li>
  )
}
