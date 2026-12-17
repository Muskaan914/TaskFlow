// Pure-logic and no-database tests (validation + auth guards run before any DB access).
process.env.NODE_ENV = 'test';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { classify } = require('../utils/deadline');
const { computeStats, addDays } = require('../utils/stats');
const { startServer, client, VALID_PW } = require('./helpers');
const app = require('../app');

test('classify: completed task is never overdue', () => {
  const t = { status: 'completed', dueDate: '2020-01-01', dueTime: '' };
  assert.equal(classify(t, '2026-12-16', '10:00'), 'completed');
});

test('classify: overdue / today / upcoming', () => {
  const now = ['2026-12-16', '10:00'];
  assert.equal(classify({ status: 'pending', dueDate: '2026-12-15', dueTime: '' }, ...now), 'overdue');
  assert.equal(classify({ status: 'pending', dueDate: '2026-12-16', dueTime: '09:00' }, ...now), 'overdue');
  assert.equal(classify({ status: 'pending', dueDate: '2026-12-16', dueTime: '18:00' }, ...now), 'today');
  assert.equal(classify({ status: 'pending', dueDate: '2026-12-16', dueTime: '' }, ...now), 'today');
  assert.equal(classify({ status: 'pending', dueDate: '2026-12-17', dueTime: '' }, ...now), 'upcoming');
});

test('computeStats: counts, rate, weekly buckets and insights come from the task data', () => {
  const today = '2026-12-16'; // a Wednesday
  const tasks = [
    { priority: 'high', status: 'completed', dueDate: '2026-12-16', dueTime: '', createdAt: '2026-12-14T08:00:00Z', completedAt: '2026-12-15T08:00:00Z' },
    { priority: 'low', status: 'pending', dueDate: '2026-12-10', dueTime: '', createdAt: '2026-12-01T08:00:00Z' },
    { priority: 'medium', status: 'pending', dueDate: '2026-12-20', dueTime: '', createdAt: '2026-12-16T08:00:00Z' },
    { priority: 'medium', status: 'completed', dueDate: '2026-11-01', dueTime: '', createdAt: '2026-11-01T08:00:00Z', completedAt: '2026-12-15T10:00:00Z' },
  ];
  const s = computeStats(tasks, { today, nowTime: '12:00', tzOffsetMin: 0 });
  assert.deepEqual(s.counts, { total: 4, pending: 2, completed: 2, overdue: 1, dueToday: 0, upcoming: 1 });
  assert.equal(s.completionRate, 50);
  assert.deepEqual(s.byPriority, { low: 1, medium: 2, high: 1 });
  assert.equal(s.weekly.length, 7);
  assert.equal(s.weekly[6].date, today);
  assert.equal(s.weekly.find((d) => d.date === '2026-12-15').completed, 2);
  assert.equal(s.insights.completedThisWeek, 2);
  assert.equal(s.insights.mostProductiveDay, 'Tuesday');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('computeStats: empty task list is safe', () => {
  const s = computeStats([], { today: '2026-12-16', nowTime: '00:00' });
  assert.equal(s.completionRate, 0);
  assert.equal(s.insights.mostProductiveDay, null);
});

test('API: unauthenticated requests to every protected route are rejected with 401', async () => {
  const { server, base } = await startServer(app);
  const c = client(base);
  try {
    const id = '64b7f0f0f0f0f0f0f0f0f0f0';
    const calls = [
      c.get('/tasks'), c.get('/tasks/stats'), c.post('/tasks', { title: 'x', dueDate: '2026-12-20' }),
      c.get(`/tasks/${id}`), c.put(`/tasks/${id}`, { title: 'x' }), c.patch(`/tasks/${id}/complete`, {}),
      c.del(`/tasks/${id}`), c.get('/auth/me'), c.get('/users/profile'),
      c.put('/users/profile', { fullName: 'Abc' }), c.patch('/users/change-password', {}),
    ];
    for (const r of await Promise.all(calls)) assert.equal(r.status, 401);
  } finally { server.close(); }
});

test('API: a forged / garbage token is rejected', async () => {
  const { server, base } = await startServer(app);
  try {
    const res = await fetch(`${base}/tasks`, { headers: { Authorization: 'Bearer not.a.token' } });
    assert.equal(res.status, 401);
  } finally { server.close(); }
});

test('API: registration validation (no database needed)', async () => {
  const { server, base } = await startServer(app);
  const c = client(base);
  try {
    let r = await c.post('/auth/register', { fullName: 'A', email: 'nope', password: 'short', confirmPassword: 'x' });
    assert.equal(r.status, 400);
    assert.ok(r.body.errors.fullName && r.body.errors.email && r.body.errors.password && r.body.errors.confirmPassword);
    r = await c.post('/auth/register', { fullName: 'Ann Lee', email: 'a@b.co', password: 'alllowercase1', confirmPassword: 'alllowercase1' });
    assert.equal(r.status, 400);
    assert.match(r.body.errors.password, /uppercase/);
    r = await c.post('/auth/login', { email: 'bad', password: '' });
    assert.equal(r.status, 400);
    assert.equal((await fetch(`${base}/nope`)).status, 404);
  } finally { server.close(); }
});
