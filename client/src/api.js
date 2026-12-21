import { toDateString } from './utils/date'

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    throw new Error('Cannot reach the server. Is the API running?')
  }

  if (response.status === 204) return null

  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const detail = Array.isArray(body.details) ? body.details.join(', ') : body.error
    throw new Error(detail || `Request failed (${response.status})`)
  }
  return body
}

const today = () => toDateString()

export const getHabits = () => request(`/habits?today=${today()}`)
export const getStats = () => request(`/habits/stats?today=${today()}`)

export const createHabit = (values) =>
  request('/habits', { method: 'POST', body: JSON.stringify({ ...values, today: today() }) })

export const updateHabit = (id, values) =>
  request(`/habits/${id}`, { method: 'PUT', body: JSON.stringify({ ...values, today: today() }) })

export const deleteHabit = (id) => request(`/habits/${id}`, { method: 'DELETE' })

export const toggleHabit = (id, date) =>
  request(`/habits/${id}/toggle`, { method: 'POST', body: JSON.stringify({ date, today: today() }) })
