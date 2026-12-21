const { isValidDateString, addDays } = require('../src/utils/dates');
const { currentStreak, longestStreak, completionRate } = require('../src/utils/streak');

describe('dates', () => {
  test('accepts real dates and rejects malformed or impossible ones', () => {
    expect(isValidDateString('2026-12-21')).toBe(true);
    expect(isValidDateString('2028-02-29')).toBe(true); // leap year
    expect(isValidDateString('2027-02-29')).toBe(false);
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('21-12-2026')).toBe(false);
    expect(isValidDateString(20261221)).toBe(false);
    expect(isValidDateString(undefined)).toBe(false);
  });

  test('addDays crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('streaks', () => {
  const today = '2026-12-21';

  test('empty history has no streak', () => {
    expect(currentStreak([], today)).toBe(0);
    expect(longestStreak([])).toBe(0);
  });

  test('counts consecutive days ending today', () => {
    expect(currentStreak(['2026-12-19', '2026-12-20', '2026-12-21'], today)).toBe(3);
  });

  test('streak stays alive if only today is still pending', () => {
    expect(currentStreak(['2026-12-19', '2026-12-20'], today)).toBe(2);
  });

  test('streak resets after a fully missed day', () => {
    expect(currentStreak(['2026-12-18', '2026-12-19'], today)).toBe(0);
  });

  test('a gap splits the run', () => {
    expect(currentStreak(['2026-12-17', '2026-12-19', '2026-12-20', '2026-12-21'], today)).toBe(3);
  });

  test('ignores duplicate entries', () => {
    expect(currentStreak(['2026-12-21', '2026-12-21'], today)).toBe(1);
    expect(longestStreak(['2026-12-21', '2026-12-21'])).toBe(1);
  });

  test('longest streak finds the best run in unsorted history', () => {
    const days = ['2026-12-10', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-11'];
    expect(longestStreak(days)).toBe(3);
  });

  test('completion rate over a 7 day window', () => {
    const days = ['2026-12-21', '2026-12-20', '2026-12-15', '2026-12-01'];
    // 12-15 is 6 days back, so it is inside the window; 12-01 is outside.
    expect(completionRate(days, today, 7)).toBeCloseTo(3 / 7);
  });
});
