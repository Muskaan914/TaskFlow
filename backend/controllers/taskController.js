const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const { computeStats } = require('../utils/stats');

const TASK_FIELDS = ['title', 'description', 'priority', 'dueDate', 'dueTime'];
const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };

const pick = (src) => Object.fromEntries(TASK_FIELDS.filter((k) => src[k] !== undefined).map((k) => [k, src[k]]));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/*
 * OWNERSHIP RULE: every query below includes `user: req.user._id`, taken from the verified JWT.
 * A task that exists but belongs to someone else is indistinguishable from one that does not
 * exist: both return 404, so no information about other users' tasks leaks.
 */
const owned = (req, extra = {}) => ({ ...extra, user: req.user._id });
const mustFind = (task) => {
  if (!task) throw new AppError('Task not found.', 404);
  return task;
};

exports.createTask = async (req, res) => {
  // `user` is forced from the token; any `user`/`status` sent in the body is ignored.
  const task = await Task.create({ ...pick(req.body), user: req.user._id });
  res.status(201).json({ success: true, task });
};

exports.getTasks = async (req, res) => {
  const { status, priority, bucket, sort = 'newest', search, dueFrom, dueTo } = req.query;
  const today = req.query.today || new Date().toISOString().slice(0, 10);
  const time = req.query.time || '00:00';

  const filter = owned(req);
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  if (dueFrom || dueTo) filter.dueDate = { ...(dueFrom && { $gte: dueFrom }), ...(dueTo && { $lte: dueTo }) };

  if (bucket) {
    filter.status = 'pending'; // completed tasks are never overdue / upcoming
    const dateConds = {
      overdue: { $or: [{ dueDate: { $lt: today } }, { dueDate: today, dueTime: { $ne: '', $lt: time } }] },
      today: { dueDate: today, $or: [{ dueTime: '' }, { dueTime: { $gte: time } }] },
      upcoming: { dueDate: { $gt: today } },
    }[bucket];
    Object.assign(filter, { $and: [...(filter.$and || []), dateConds] });
  }

  let tasks = await Task.find(filter).lean();
  const byDeadline = (a, b) => `${a.dueDate} ${a.dueTime || '99:99'}`.localeCompare(`${b.dueDate} ${b.dueTime || '99:99'}`);
  const sorters = {
    newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    oldest: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    deadline: byDeadline,
    priority: (a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || byDeadline(a, b),
  };
  tasks = tasks.sort(sorters[sort]);
  res.json({ success: true, count: tasks.length, tasks });
};

exports.getStats = async (req, res) => {
  const tasks = await Task.find(owned(req)).lean();
  const now = new Date();
  const today = req.query.today || now.toISOString().slice(0, 10);
  const nowTime = req.query.time || '00:00';
  const tzOffsetMin = Number(req.query.tzOffset ?? 0);
  res.json({ success: true, stats: computeStats(tasks, { today, nowTime, tzOffsetMin }) });
};

exports.getTask = async (req, res) => {
  const task = mustFind(await Task.findOne(owned(req, { _id: req.params.id })));
  res.json({ success: true, task });
};

exports.updateTask = async (req, res) => {
  const task = mustFind(
    await Task.findOneAndUpdate(owned(req, { _id: req.params.id }), pick(req.body), { returnDocument: 'after', runValidators: true })
  );
  res.json({ success: true, task });
};

exports.setComplete = async (req, res) => {
  const completed = req.body?.completed !== false; // default: complete; {completed:false} reopens
  const update = completed
    ? { status: 'completed', completedAt: new Date() }
    : { status: 'pending', completedAt: null };
  const task = mustFind(await Task.findOneAndUpdate(owned(req, { _id: req.params.id }), update, { returnDocument: 'after' }));
  res.json({ success: true, task });
};

exports.deleteTask = async (req, res) => {
  mustFind(await Task.findOneAndDelete(owned(req, { _id: req.params.id })));
  res.json({ success: true, message: 'Task deleted.' });
};
