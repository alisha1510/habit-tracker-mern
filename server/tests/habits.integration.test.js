/**
 * Runs against a REAL MongoDB. Skipped unless TEST_MONGODB_URI is set, e.g.
 *   TEST_MONGODB_URI=mongodb://127.0.0.1:27017/habit-tracker-test npm test
 * It wipes the habits collection of that database, so never point it at real data.
 */
const request = require('supertest');
const mongoose = require('mongoose');
const createApp = require('../src/app');
const Habit = require('../src/models/Habit');
const { utcToday } = require('../src/utils/dates');

const uri = process.env.TEST_MONGODB_URI;
const run = uri ? describe : describe.skip;

run('habits API against a real MongoDB', () => {
  const app = createApp();
  const today = utcToday();

  beforeAll(() => mongoose.connect(uri));
  afterAll(() => mongoose.disconnect());
  beforeEach(() => Habit.deleteMany({}));

  test('persists a habit and its completions', async () => {
    const created = await request(app).post('/api/habits').send({ name: 'Drink water' });
    expect(created.status).toBe(201);

    await request(app).post(`/api/habits/${created.body.id}/toggle`).send({ date: today });

    const stored = await Habit.findById(created.body.id).lean();
    expect(stored.name).toBe('Drink water');
    expect(stored.completions).toEqual([today]);
  });

  test('toggling twice does not duplicate the day', async () => {
    const created = await request(app).post('/api/habits').send({ name: 'Walk' });
    const url = `/api/habits/${created.body.id}/toggle`;
    await request(app).post(url).send({ date: today });
    await request(app).post(url).send({ date: today });

    expect((await Habit.findById(created.body.id)).completions).toEqual([]);
  });

  test('delete removes the document', async () => {
    const created = await request(app).post('/api/habits').send({ name: 'Journal' });
    await request(app).delete(`/api/habits/${created.body.id}`);
    expect(await Habit.countDocuments()).toBe(0);
  });
});
