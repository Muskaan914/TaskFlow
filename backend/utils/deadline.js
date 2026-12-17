/**
 * Deadline helpers. Dates are "YYYY-MM-DD" strings and times "HH:mm" strings in the
 * user's local calendar, so plain string comparison is correct and timezone-safe.
 */
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function classify(task, today, nowTime) {
  if (task.status === 'completed') return 'completed'; // completed is never overdue
  if (task.dueDate < today) return 'overdue';
  if (task.dueDate === today) {
    if (task.dueTime && task.dueTime < nowTime) return 'overdue';
    return 'today';
  }
  return 'upcoming';
}

module.exports = { DATE_RE, TIME_RE, classify };
