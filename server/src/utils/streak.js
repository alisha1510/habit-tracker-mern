const { addDays } = require('./dates');

/**
 * Current streak: consecutive completed days ending today.
 * If today is not done yet, the streak is still alive when yesterday was done,
 * so it only resets after a full missed day.
 */
function currentStreak(completions, today) {
  const done = new Set(completions);
  let cursor = done.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (done.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Longest run of consecutive days anywhere in the history. */
function longestStreak(completions) {
  const sorted = [...new Set(completions)].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const day of sorted) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

/** Share (0-1) of the last `days` days (including today) that were completed. */
function completionRate(completions, today, days = 7) {
  const done = new Set(completions);
  let hits = 0;
  for (let i = 0; i < days; i += 1) {
    if (done.has(addDays(today, -i))) hits += 1;
  }
  return hits / days;
}

module.exports = { currentStreak, longestStreak, completionRate };
