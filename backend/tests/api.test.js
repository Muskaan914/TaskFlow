// Integration tests against a real (in-memory) MongoDB: auth, CRUD, and the critical privacy suite.
process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { startServer, client, VALID_PW, futureDate } = require('./helpers');

let mongod, server, base, app;

before(async () => {
  let uri = process.env.TEST_MONGODB_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongod = await MongoMemoryServer.create();
    uri = mongod.getUri('taskflow_test');
  }
  await mongoose.connect(uri);
  app = require('../app');
  ({ server, base } = await startServer(app));
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongod?.stop();
});

async function signup(name, email) {
  const c = client(base);
  const r = await c.post('/auth/register', { fullName: name, email, password: VALID_PW, confirmPassword: VALID_PW });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  return { c, user: r.body.user };
}
const mkTask = async (c, over = {}) => {
  const r = await c.post('/tasks', { title: 'Task', dueDate: futureDate(), ...over });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  return r.body.task;
};

test('AUTH: register hashes password, never returns it, blocks duplicates', async () => {
  const { user } = await signup('Ann Lee', 'ann@example.com');
  assert.equal(user.password, undefined);
  const stored = await mongoose.connection.db.collection('users').findOne({ email: 'ann@example.com' });
  assert.notEqual(stored.password, VALID_PW);
  assert.match(stored.password, /^\$2[aby]\$/);
  const dup = await client(base).post('/auth/register', { fullName: 'Ann Two', email: 'ANN@example.com', password: VALID_PW, confirmPassword: VALID_PW });
  assert.equal(dup.status, 409);
});

test('AUTH: login ok / wrong password / unknown email; logout clears session', async () => {
  await signup('Bob Ray', 'bob@example.com');
  const c = client(base);
  const bad = await c.post('/auth/login', { email: 'bob@example.com', password: 'WrongPass1' });
  const unknown = await c.post('/auth/login', { email: 'nobody@example.com', password: VALID_PW });
  assert.equal(bad.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(bad.body.message, unknown.body.message);
  const ok = await c.post('/auth/login', { email: 'bob@example.com', password: VALID_PW });
  assert.equal(ok.status, 200);
  assert.match(ok.headers.getSetCookie().join(';'), /HttpOnly/i);
  assert.equal((await c.get('/auth/me')).status, 200);
  await c.post('/auth/logout');
  c.clearCookie();
  assert.equal((await c.get('/auth/me')).status, 401);
});

test('TASKS: create / read / update / complete / reopen / delete', async () => {
  const { c } = await signup('Cy Dan', 'cy@example.com');
  const t = await mkTask(c, { title: 'Write report', priority: 'high', dueTime: '14:30', description: 'Q4' });
  assert.equal(t.status, 'pending');
  assert.equal(t.priority, 'high');
  assert.equal((await c.get(`/tasks/${t._id}`)).body.task.title, 'Write report');

  const up = await c.put(`/tasks/${t._id}`, { title: 'Write final report', priority: 'low' });
  assert.equal(up.body.task.title, 'Write final report');
  assert.equal(up.body.task.priority, 'low');

  const done = await c.patch(`/tasks/${t._id}/complete`, {});
  assert.equal(done.body.task.status, 'completed');
  assert.ok(done.body.task.completedAt);
  const reopen = await c.patch(`/tasks/${t._id}/complete`, { completed: false });
  assert.equal(reopen.body.task.status, 'pending');
  assert.equal(reopen.body.task.completedAt, null);

  assert.equal((await c.del(`/tasks/${t._id}`)).status, 200);
  assert.equal((await c.get(`/tasks/${t._id}`)).status, 404);
});

test('TASKS: validation of priority, dates, times, title', async () => {
  const { c } = await signup('Di Eve', 'di@example.com');
  const bad = [
    { title: '', dueDate: futureDate() },
    { title: 'x', dueDate: 'tomorrow' },
    { title: 'x', dueDate: '2026-13-45' },
    { title: 'x', dueDate: futureDate(), priority: 'urgent' },
    { title: 'x', dueDate: futureDate(), dueTime: '25:99' },
  ];
  for (const b of bad) assert.equal((await c.post('/tasks', b)).status, 400, JSON.stringify(b));
});

test('TASKS: search, filter, sort and overdue/upcoming/today buckets', async () => {
  const { c } = await signup('Fay Gil', 'fay@example.com');
  await mkTask(c, { title: 'Buy milk', priority: 'low', dueDate: '2026-12-10' });
  await mkTask(c, { title: 'Plan trip', priority: 'high', dueDate: '2026-12-16', dueTime: '18:00' });
  await mkTask(c, { title: 'Missed call', priority: 'medium', dueDate: '2026-12-16', dueTime: '08:00' });
  const done = await mkTask(c, { title: 'Old thing', priority: 'medium', dueDate: '2026-01-01' });
  await c.patch(`/tasks/${done._id}/complete`, {});
  const q = '&today=2026-12-16&time=12:00';
  const titles = async (qs) => (await c.get(`/tasks?${qs}${q}`)).body.tasks.map((t) => t.title);

  assert.deepEqual(await titles('search=MILK'), ['Buy milk']);
  assert.deepEqual((await titles('status=completed')), ['Old thing']);
  assert.deepEqual((await titles('priority=high')), ['Plan trip']);
  assert.deepEqual((await titles('bucket=overdue&sort=deadline')), ['Buy milk', 'Missed call']); // completed excluded
  assert.deepEqual((await titles('bucket=today')), ['Plan trip']);
  assert.deepEqual((await titles('bucket=upcoming')), []);
  assert.deepEqual((await titles('sort=priority')).slice(0, 1), ['Plan trip']);
  assert.deepEqual((await titles('dueFrom=2026-12-11&dueTo=2026-12-16&sort=deadline')), ['Missed call', 'Plan trip']);
  // regex injection is treated as literal text
  assert.deepEqual(await titles('search=.*'), []);
});

test('TASKS: stats endpoint reflects real data', async () => {
  const { c } = await signup('Hal Ivy', 'hal@example.com');
  const a = await mkTask(c, { dueDate: '2026-12-01' });
  await mkTask(c, { dueDate: '2026-12-30' });
  await c.patch(`/tasks/${a._id}/complete`, {});
  const { body } = await c.get('/tasks/stats?today=2026-12-16&time=12:00');
  assert.equal(body.stats.counts.total, 2);
  assert.equal(body.stats.counts.completed, 1);
  assert.equal(body.stats.counts.overdue, 0);
  assert.equal(body.stats.completionRate, 50);
});

test('PROFILE: update name, cannot change email via profile, change password flow', async () => {
  const { c } = await signup('Jo Kim', 'jo@example.com');
  const up = await c.put('/users/profile', { fullName: 'Joanna Kim', email: 'hacker@example.com', themePreference: 'dark' });
  assert.equal(up.body.user.fullName, 'Joanna Kim');
  assert.equal(up.body.user.email, 'jo@example.com');
  assert.equal(up.body.user.themePreference, 'dark');
  assert.equal(up.body.user.password, undefined);

  const wrong = await c.patch('/users/change-password', { currentPassword: 'Nope12345', newPassword: 'NewPassw0rd', confirmPassword: 'NewPassw0rd' });
  assert.equal(wrong.status, 400);
  const weak = await c.patch('/users/change-password', { currentPassword: VALID_PW, newPassword: 'weak', confirmPassword: 'weak' });
  assert.equal(weak.status, 400);
  const ok = await c.patch('/users/change-password', { currentPassword: VALID_PW, newPassword: 'NewPassw0rd', confirmPassword: 'NewPassw0rd' });
  assert.equal(ok.status, 200);
  const fresh = client(base);
  assert.equal((await fresh.post('/auth/login', { email: 'jo@example.com', password: VALID_PW })).status, 401);
  assert.equal((await fresh.post('/auth/login', { email: 'jo@example.com', password: 'NewPassw0rd' })).status, 200);
});

// ---------------------------------------------------------------------------------------------
// CRITICAL PRIVACY SUITE: User A must never touch User B's tasks.
// ---------------------------------------------------------------------------------------------
test('PRIVACY: User A cannot view, edit, complete or delete User B\'s tasks', async () => {
  const A = await signup('User A', 'privacy-a@example.com');
  const B = await signup('User B', 'privacy-b@example.com');
  const taskA = await mkTask(A.c, { title: 'A secret' });
  const taskB = await mkTask(B.c, { title: 'B secret', description: 'private B data' });

  // A's list contains only A's tasks (and vice versa)
  const listA = (await A.c.get('/tasks')).body.tasks;
  assert.deepEqual(listA.map((t) => t.title), ['A secret']);
  assert.ok(!JSON.stringify(listA).includes('B secret'));
  assert.deepEqual((await B.c.get('/tasks')).body.tasks.map((t) => t.title), ['B secret']);

  // READ by id
  const read = await A.c.get(`/tasks/${taskB._id}`);
  assert.equal(read.status, 404);
  assert.ok(!JSON.stringify(read.body).includes('B secret'));

  // EDIT
  assert.equal((await A.c.put(`/tasks/${taskB._id}`, { title: 'HACKED' })).status, 404);
  // COMPLETE and REOPEN
  assert.equal((await A.c.patch(`/tasks/${taskB._id}/complete`, {})).status, 404);
  assert.equal((await A.c.patch(`/tasks/${taskB._id}/complete`, { completed: false })).status, 404);
  // DELETE
  assert.equal((await A.c.del(`/tasks/${taskB._id}`)).status, 404);

  // B's task is completely untouched in the database
  const raw = await mongoose.connection.db.collection('tasks').findOne({ _id: new mongoose.Types.ObjectId(taskB._id) });
  assert.equal(raw.title, 'B secret');
  assert.equal(raw.status, 'pending');
  assert.equal(String(raw.user), B.user._id);

  // Stats are per-user too
  assert.equal((await A.c.get('/tasks/stats')).body.stats.counts.total, 1);

  // Sanity: B can still use their own task, and A's task is also protected from B
  assert.equal((await B.c.get(`/tasks/${taskB._id}`)).status, 200);
  assert.equal((await B.c.del(`/tasks/${taskA._id}`)).status, 404);
  assert.equal((await A.c.get(`/tasks/${taskA._id}`)).status, 200);
});

test('PRIVACY: ownership cannot be spoofed through the request body', async () => {
  const A = await signup('Own A', 'own-a@example.com');
  const B = await signup('Own B', 'own-b@example.com');
  // A tries to create a task "for" B
  const created = await A.c.post('/tasks', { title: 'planted', dueDate: futureDate(), user: B.user._id, userId: B.user._id, status: 'completed' });
  assert.equal(created.status, 201);
  assert.equal(created.body.task.user, A.user._id);
  assert.equal(created.body.task.status, 'pending');
  assert.equal((await B.c.get('/tasks')).body.count, 0);

  // A tries to reassign their own task to B via update
  const taskA = created.body.task;
  const up = await A.c.put(`/tasks/${taskA._id}`, { title: 'still mine', user: B.user._id });
  assert.equal(up.status, 200);
  assert.equal(up.body.task.user, A.user._id);
  assert.equal((await B.c.get(`/tasks/${taskA._id}`)).status, 404);
});

test('PRIVACY: unauthenticated and invalid-id requests leak nothing', async () => {
  const A = await signup('Leak A', 'leak-a@example.com');
  const t = await mkTask(A.c, { title: 'leak check' });
  const anon = client(base);
  assert.equal((await anon.get(`/tasks/${t._id}`)).status, 401);
  assert.equal((await anon.del(`/tasks/${t._id}`)).status, 401);
  assert.equal((await A.c.get('/tasks/not-an-id')).status, 400);
  assert.equal((await A.c.get('/tasks/64b7f0f0f0f0f0f0f0f0f0f0')).status, 404);
});
