/** Mirrors the server rules so users get instant feedback; the server still validates. */
export function validate({ name, description }) {
  const errors = {}
  const trimmed = name.trim()
  if (trimmed.length < 2) errors.name = 'Name must be at least 2 characters'
  else if (trimmed.length > 60) errors.name = 'Name must be at most 60 characters'
  if (description.trim().length > 200) errors.description = 'Description must be at most 200 characters'
  return errors
}
