import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import HabitForm from './HabitForm'
import { validate } from '../utils/validation'

describe('validate', () => {
  test('requires a 2-60 character name', () => {
    expect(validate({ name: ' a ', description: '' }).name).toMatch(/at least 2/)
    expect(validate({ name: 'x'.repeat(61), description: '' }).name).toMatch(/at most 60/)
    expect(validate({ name: 'Run', description: '' })).toEqual({})
  })

  test('limits description to 200 characters', () => {
    expect(validate({ name: 'Run', description: 'x'.repeat(201) }).description).toBeDefined()
  })
})

describe('<HabitForm />', () => {
  test('shows an error and does not submit an invalid form', () => {
    const onSubmit = vi.fn()
    render(<HabitForm onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add habit' }))
    expect(screen.getByText(/at least 2 characters/)).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('submits trimmed values and clears the form', async () => {
    const onSubmit = vi.fn().mockResolvedValue()
    render(<HabitForm onSubmit={onSubmit} />)
    const name = screen.getByLabelText('Name')
    fireEvent.change(name, { target: { value: '  Meditate  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add habit' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ name: 'Meditate', description: '' })
    await waitFor(() => expect(name).toHaveValue(''))
  })

  test('shows the server error when saving fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Validation failed'))
    render(<HabitForm onSubmit={onSubmit} />)
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Stretch' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add habit' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Validation failed')
  })
})
