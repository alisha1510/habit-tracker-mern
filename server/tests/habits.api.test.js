jest.mock('../src/models/Habit', () => require('./fakeHabitModel'));

const request = require('supertest');
const mongoose = require('mongoose');
const createApp = require('../src/app');
const FakeHabit = require('./fakeHabitModel');
const { addDays, utcToday } = require('../src/utils/dates');

process.env.NODE_ENV = 'test';
const app = createApp();
const TODAY = utcToday();

async function createHabit(body = { name: 'Read 20 pages' }) {
  const res = await request(app).post('/api/habits').send(body);
  return res.body;
}

beforeEach(() => FakeHabit.reset());

describe('POST /api/habits', () => {
  test('creates a habit with defaults', async () => {
    const res = await request(app).post('/api/habits').send({ name: '  Meditate  ' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      name: 'Meditate',
      color: '#4f46e5',
      completions: [],
      doneToday: false,
      currentStreak: 0,
    });
    expect(res.body.id).toBeDefined();
  });

  test.each([
    ['missing name', {}],
    ['too short', { name: 'a' }],
    ['too long', { name: 'x'.repeat(61) }],
    ['bad color', { name: 'Run', color: 'red' }],
    ['long description', { name: 'Run', description: 'x'.repeat(201) }],
  ])('rejects %s with 400', async (_label, body) => {
    const res = await request(app).post('/api/habits').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  test('ignores fields clients should not set', async () => {
    const res = await request(app)
      .post('/api/habits')
      .send({ name: 'Stretch', completions: ['2020-01-01'] });
    expect(res.status).toBe(201);
    expect(res.body.completions).toEqual([]);
  });

  test('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/habits')
      .set('Content-Type', 'application/json')
      .send('{"name": ');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/valid JSON/);
  });
});

describe('GET /api/habits', () => {
  test('lists habits in creation order', async () => {
    await createHabit({ name: 'First' });
    await createHabit({ name: 'Second' });
    const res = await request(app).get('/api/habits').query({ today: TODAY });
    expect(res.status).toBe(200);
    expect(res.body.map((h) => h.name)).toEqual(['First', 'Second']);
  });

  test('rejects an invalid today parameter', async () => {
    const res = await request(app).get('/api/habits').query({ today: '2026-02-30' });
    expect(res.status).toBe(400);
  });
});

describe('GET/PUT/DELETE /api/habits/:id', () => {
  test('gets one habit', async () => {
    const habit = await createHabit();
    const res = await request(app).get(`/api/habits/${habit.id}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Read 20 pages');
  });

  test('returns 400 for a malformed id and 404 for an unknown one', async () => {
    expect((await request(app).get('/api/habits/not-an-id')).status).toBe(400);
    const unknown = new mongoose.Types.ObjectId();
    expect((await request(app).get(`/api/habits/${unknown}`)).status).toBe(404);
  });

  test('updates editable fields and validates them', async () => {
    const habit = await createHabit();
    const ok = await request(app)
      .put(`/api/habits/${habit.id}`)
      .send({ name: 'Read 30 pages', color: '#10b981' });
    expect(ok.status).toBe(200);
    expect(ok.body).toMatchObject({ name: 'Read 30 pages', color: '#10b981' });

    const bad = await request(app).put(`/api/habits/${habit.id}`).send({ name: '' });
    expect(bad.status).toBe(400);
  });

  test('deletes a habit', async () => {
    const habit = await createHabit();
    expect((await request(app).delete(`/api/habits/${habit.id}`)).status).toBe(204);
    expect((await request(app).get(`/api/habits/${habit.id}`)).status).toBe(404);
  });
});

describe('POST /api/habits/:id/toggle', () => {
  test('marks a day done, then undoes it', async () => {
    const habit = await createHabit();
    const on = await request(app).post(`/api/habits/${habit.id}/toggle`).send({ date: TODAY });
    expect(on.status).toBe(200);
    expect(on.body.doneToday).toBe(true);
    expect(on.body.currentStreak).toBe(1);

    const off = await request(app).post(`/api/habits/${habit.id}/toggle`).send({ date: TODAY });
    expect(off.body.doneToday).toBe(false);
    expect(off.body.completions).toEqual([]);
  });

  test('builds a streak across consecutive days', async () => {
    const habit = await createHabit();
    for (const offset of [-2, -1, 0]) {
      await request(app)
        .post(`/api/habits/${habit.id}/toggle`)
        .send({ date: addDays(TODAY, offset), today: TODAY });
    }
    const res = await request(app).get(`/api/habits/${habit.id}`).query({ today: TODAY });
    expect(res.body.currentStreak).toBe(3);
    expect(res.body.longestStreak).toBe(3);
  });

  test('rejects future and malformed dates', async () => {
    const habit = await createHabit();
    const future = await request(app)
      .post(`/api/habits/${habit.id}/toggle`)
      .send({ date: addDays(TODAY, 5) });
    expect(future.status).toBe(400);

    const bad = await request(app).post(`/api/habits/${habit.id}/toggle`).send({ date: 'today' });
    expect(bad.status).toBe(400);
  });

  test('returns 404 for an unknown habit', async () => {
    const unknown = new mongoose.Types.ObjectId();
    const res = await request(app).post(`/api/habits/${unknown}/toggle`).send({ date: TODAY });
    expect(res.status).toBe(404);
  });
});

describe('GET /api/habits/stats', () => {
  test('is zeroed with no habits', async () => {
    const res = await request(app).get('/api/habits/stats').query({ today: TODAY });
    expect(res.body).toEqual({
      totalHabits: 0,
      completedToday: 0,
      bestCurrentStreak: 0,
      longestStreakEver: 0,
      weeklyCompletionRate: 0,
    });
  });

  test('summarises habits', async () => {
    const a = await createHabit({ name: 'Habit A' });
    await createHabit({ name: 'Habit B' });
    await request(app).post(`/api/habits/${a.id}/toggle`).send({ date: TODAY });

    const res = await request(app).get('/api/habits/stats').query({ today: TODAY });
    expect(res.status).toBe(200);
    expect(res.body.totalHabits).toBe(2);
    expect(res.body.completedToday).toBe(1);
    expect(res.body.bestCurrentStreak).toBe(1);
    // Habit A: 1/7 days, Habit B: 0/7 -> average 7.14% -> 7
    expect(res.body.weeklyCompletionRate).toBe(7);
  });
});

describe('misc', () => {
  test('health check and unknown routes', async () => {
    expect((await request(app).get('/api/health')).body).toEqual({ status: 'ok' });
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/Route not found/);
  });
});
