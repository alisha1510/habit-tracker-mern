import { fireEvent, render, screen } from '@testing-library/react'
import HabitCard from './HabitCard'
import { toDateString } from '../utils/date'

const today = toDateString()

const habit = {
  id: 'abc123',
  name: 'Read 20 pages',
  description: 'Before bed',
  color: '#10b981',
  completions: [today],
  doneToday: true,
  currentStreak: 4,
  longestStreak: 9,
}

function setup(overrides = {}) {
  const props = { onToggle: vi.fn(), onUpdate: vi.fn(), onDelete: vi.fn(), ...overrides }
  render(<HabitCard habit={habit} today={today} {...props} />)
  return props
}

describe('<HabitCard />', () => {
  test('shows name, streak and best streak', () => {
    setup()
    expect(screen.getByText('Read 20 pages')).toBeInTheDocument()
    expect(screen.getByText(/4 day streak/)).toBeInTheDocument()
    expect(screen.getByText('Best 9')).toBeInTheDocument()
  })

  test('the check button toggles today', () => {
    const { onToggle } = setup()
    fireEvent.click(screen.getByRole('button', { name: /Undo Read 20 pages for today/ }))
    expect(onToggle).toHaveBeenCalledWith('abc123', today)
  })

  test('marks today as done in the 7 day strip', () => {
    setup()
    expect(screen.getAllByRole('button', { name: /: done$/ })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: /: not done$/ })).toHaveLength(6)
  })

  test('delete asks for confirmation first', () => {
    const { onDelete } = setup()
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false)
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onDelete).not.toHaveBeenCalled()

    window.confirm.mockReturnValueOnce(true)
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledWith('abc123')
  })
})
