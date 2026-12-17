const pad = (n) => String(n).padStart(2, '0');

export const toDateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toTimeKey = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const parseDateKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** Mirrors backend/utils/deadline.js. Completed tasks are never overdue. */
export function classify(task, today = toDateKey(), nowTime = toTimeKey()) {
  if (task.status === 'completed') return 'completed';
  if (task.dueDate < today) return 'overdue';
  if (task.dueDate === today) return task.dueTime && task.dueTime < nowTime ? 'overdue' : 'today';
  return 'upcoming';
}

export const STATE_LABEL = { completed: 'Completed', overdue: 'Overdue', today: 'Due today', upcoming: 'Upcoming' };

export function formatDue(task) {
  const date = parseDateKey(task.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  if (!task.dueTime) return date;
  const [h, m] = task.dueTime.split(':').map(Number);
  const t = new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${date}, ${t}`;
}

export const formatLongDate = (d = new Date()) =>
  d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const formatShort = (key) => parseDateKey(key).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
export const weekdayShort = (key) => parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short' });

export function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export const byDeadline = (a, b) =>
  `${a.dueDate} ${a.dueTime || '99:99'}`.localeCompare(`${b.dueDate} ${b.dueTime || '99:99'}`);
