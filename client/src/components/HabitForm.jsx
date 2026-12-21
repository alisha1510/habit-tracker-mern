import { useState } from 'react'
import { validate } from '../utils/validation'

const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899']

export default function HabitForm({ initial, submitLabel = 'Add habit', onSubmit, onCancel }) {
  const [values, setValues] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    color: initial?.color ?? COLORS[0],
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (field) => (event) => setValues((v) => ({ ...v, [field]: event.target.value }))

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      await onSubmit({ ...values, name: values.name.trim(), description: values.description.trim() })
      if (!initial) setValues({ name: '', description: '', color: values.color })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="habit-form" onSubmit={handleSubmit} noValidate>
      <label>
        Name
        <input value={values.name} onChange={set('name')} placeholder="e.g. Read 20 pages" maxLength={80} />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>

      <label>
        Description (optional)
        <input value={values.description} onChange={set('description')} placeholder="Why it matters" />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </label>

      <div className="color-row" role="radiogroup" aria-label="Color">
        {COLORS.map((color) => (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={values.color === color}
            aria-label={`Color ${color}`}
            className={`swatch ${values.color === color ? 'selected' : ''}`}
            style={{ background: color }}
            onClick={() => setValues((v) => ({ ...v, color }))}
          />
        ))}
      </div>

      {serverError && <p className="banner error" role="alert">{serverError}</p>}

      <div className="form-actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
