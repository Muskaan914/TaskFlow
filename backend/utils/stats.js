const { classify } = require('./deadline');

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const pad = (n) => String(n).padStart(2, '0');

/** Convert a Date to the user's local "YYYY-MM-DD" using their UTC offset (minutes east of UTC). */
function localDateKey(date, tzOffsetMin) {
  const d = new Date(date.getTime() + tzOffsetMin * 60000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

function addDays(key, n) {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/**
 * Pure function: computes every analytics number from a user's own task list.
 * @param tasks plain task objects (already restricted to one owner by the caller)
 */
function computeStats(tasks, { today, nowTime, tzOffsetMin = 0 }) {
  const counts = { total: tasks.length, pending: 0, completed: 0, overdue: 0, dueToday: 0, upcoming: 0 };
  const byPriority = { low: 0, medium: 0, high: 0 };

  for (const t of tasks) {
    byPriority[t.priority] += 1;
    const c = classify(t, today, nowTime);
    if (t.status === 'completed') counts.completed += 1;
    else counts.pending += 1;
    if (c === 'overdue') counts.overdue += 1;
    if (c === 'today') counts.dueToday += 1;
    if (c === 'upcoming') counts.upcoming += 1;
  }

  const completionRate = counts.total ? Math.round((counts.completed / counts.total) * 100) : 0;

  // Last 7 local days (oldest -> newest): created vs completed
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const weekly = days.map((date) => ({ date, created: 0, completed: 0 }));
  const idx = Object.fromEntries(days.map((d, i) => [d, i]));

  // Last 4 weeks (oldest -> newest) of completions, for the trend line
  const weekStarts = Array.from({ length: 4 }, (_, i) => addDays(today, -6 - 7 * (3 - i)));
  const trend = weekStarts.map((start) => ({ weekStart: start, completed: 0 }));

  const weekdayTotals = Array(7).fill(0);

  for (const t of tasks) {
    if (t.createdAt) {
      const k = localDateKey(new Date(t.createdAt), tzOffsetMin);
      if (k in idx) weekly[idx[k]].created += 1;
    }
    if (t.status === 'completed' && t.completedAt) {
      const k = localDateKey(new Date(t.completedAt), tzOffsetMin);
      if (k in idx) weekly[idx[k]].completed += 1;
      for (let w = 3; w >= 0; w -= 1) {
        const start = weekStarts[w];
        if (k >= start && k <= addDays(start, 6)) {
          trend[w].completed += 1;
          break;
        }
      }
      weekdayTotals[new Date(`${k}T00:00:00Z`).getUTCDay()] += 1;
    }
  }

  const completedThisWeek = weekly.reduce((s, d) => s + d.completed, 0);
  const best = Math.max(...weekdayTotals);
  const mostProductiveDay = best > 0 ? DAY_NAMES[weekdayTotals.indexOf(best)] : null;

  return {
    counts,
    completionRate,
    byPriority,
    weekly,
    trend,
    insights: {
      completedThisWeek,
      mostProductiveDay,
      completionRate,
      overdue: counts.overdue,
    },
  };
}

module.exports = { computeStats, localDateKey, addDays };
