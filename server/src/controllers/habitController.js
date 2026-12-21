const Habit = require('../models/Habit');
const ApiError = require('../utils/ApiError');
const { isValidDateString, addDays, utcToday } = require('../utils/dates');
const { currentStreak, longestStreak, completionRate } = require('../utils/streak');

const EDITABLE_FIELDS = ['name', 'description', 'color'];

function pickEditable(body = {}) {
  return EDITABLE_FIELDS.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});
}

/** Clients send their local date so streaks follow the user's day, not the server's. */
function resolveDate(value) {
  if (value === undefined) return utcToday();
  if (!isValidDateString(value)) {
    throw new ApiError(400, 'Date must be a real date in YYYY-MM-DD format');
  }
  return value;
}

function toSummary(habit, today) {
  const completions = [...habit.completions].sort();
  return {
    id: habit._id,
    name: habit.name,
    description: habit.description,
    color: habit.color,
    completions,
    doneToday: completions.includes(today),
    currentStreak: currentStreak(completions, today),
    longestStreak: longestStreak(completions),
    createdAt: habit.createdAt,
  };
}

async function findOr404(id) {
  const habit = await Habit.findById(id);
  if (!habit) throw new ApiError(404, 'Habit not found');
  return habit;
}

async function listHabits(req, res) {
  const today = resolveDate(req.query.today);
  const habits = await Habit.find().sort({ createdAt: 1 });
  res.json(habits.map((h) => toSummary(h, today)));
}

async function getStats(req, res) {
  const today = resolveDate(req.query.today);
  const habits = await Habit.find();
  const summaries = habits.map((h) => toSummary(h, today));
  const rates = habits.map((h) => completionRate(h.completions, today, 7));

  res.json({
    totalHabits: habits.length,
    completedToday: summaries.filter((s) => s.doneToday).length,
    bestCurrentStreak: Math.max(0, ...summaries.map((s) => s.currentStreak)),
    longestStreakEver: Math.max(0, ...summaries.map((s) => s.longestStreak)),
    weeklyCompletionRate: rates.length
      ? Math.round((rates.reduce((a, b) => a + b, 0) / rates.length) * 100)
      : 0,
  });
}

async function getHabit(req, res) {
  const today = resolveDate(req.query.today);
  res.json(toSummary(await findOr404(req.params.id), today));
}

async function createHabit(req, res) {
  const today = resolveDate(req.body?.today);
  const habit = await Habit.create(pickEditable(req.body));
  res.status(201).json(toSummary(habit, today));
}

async function updateHabit(req, res) {
  const today = resolveDate(req.body?.today);
  const habit = await Habit.findByIdAndUpdate(req.params.id, pickEditable(req.body), {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!habit) throw new ApiError(404, 'Habit not found');
  res.json(toSummary(habit, today));
}

async function deleteHabit(req, res) {
  const habit = await Habit.findByIdAndDelete(req.params.id);
  if (!habit) throw new ApiError(404, 'Habit not found');
  res.status(204).end();
}

/** Mark a day done, or undo it if it was already done. */
async function toggleCompletion(req, res) {
  const today = resolveDate(req.body?.today ?? req.body?.date);
  const date = resolveDate(req.body?.date ?? req.body?.today);

  // Allow one day of slack so users ahead of UTC (e.g. India) can log "today".
  if (date > addDays(utcToday(), 1)) {
    throw new ApiError(400, 'Cannot complete a habit for a future date');
  }

  const habit = await findOr404(req.params.id);
  const update = habit.completions.includes(date)
    ? { $pull: { completions: date } }
    : { $addToSet: { completions: date } };

  const updated = await Habit.findByIdAndUpdate(req.params.id, update, {
    returnDocument: 'after',
  });
  if (!updated) throw new ApiError(404, 'Habit not found');
  res.json(toSummary(updated, today));
}

module.exports = {
  listHabits,
  getStats,
  getHabit,
  createHabit,
  updateHabit,
  deleteHabit,
  toggleCompletion,
};
