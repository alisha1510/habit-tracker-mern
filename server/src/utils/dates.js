const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date written as YYYY-MM-DD (rejects 2026-02-30). */
function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Shift a YYYY-MM-DD string by a number of days (UTC math, so no DST surprises). */
function addDays(value, days) {
  const d = new Date(`${value}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The server's idea of "today" in UTC. Clients should send their own local date. */
function utcToday() {
  return new Date().toISOString().slice(0, 10);
}

module.exports = { isValidDateString, addDays, utcToday };
