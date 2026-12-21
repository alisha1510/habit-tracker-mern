import { lastDays, toDateString } from './date'

describe('date helpers', () => {
  test('toDateString uses the local calendar day with zero padding', () => {
    expect(toDateString(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  test('lastDays returns oldest first, ending on the given day', () => {
    const days = lastDays(3, new Date(2026, 2, 2))
    expect(days.map((d) => d.date)).toEqual(['2026-02-28', '2026-03-01', '2026-03-02'])
  })

  test('lastDays crosses a year boundary', () => {
    const days = lastDays(2, new Date(2027, 0, 1))
    expect(days.map((d) => d.date)).toEqual(['2026-12-31', '2027-01-01'])
  })
})
