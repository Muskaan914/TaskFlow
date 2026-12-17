import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, ListTodo, AlertTriangle, Percent, Lightbulb } from 'lucide-react';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { WeeklyBarChart, PriorityDonut, TrendLine } from '../components/AnalyticsChart';
import { taskApi } from '../services/api';
import { useTasks } from '../context/TasksContext';

export function Insights({ stats }) {
  const i = stats.insights;
  const lines = [
    i.completedThisWeek > 0 ? `You completed ${i.completedThisWeek} task${i.completedThisWeek === 1 ? '' : 's'} in the last 7 days.` : 'No tasks completed in the last 7 days yet.',
    i.mostProductiveDay ? `Your most productive day is ${i.mostProductiveDay}.` : 'Complete a few tasks to discover your most productive day.',
    `Your overall completion rate is ${i.completionRate}%.`,
    i.overdue > 0 ? `${i.overdue} task${i.overdue === 1 ? ' is' : 's are'} overdue. Consider rescheduling or finishing ${i.overdue === 1 ? 'it' : 'them'} first.` : 'Nothing is overdue. Nice work!',
  ];
  return (
    <ul className="space-y-3">
      {lines.map((l) => <li key={l} className="flex gap-3 text-sm text-ink-2"><Lightbulb className="mt-0.5 size-4 shrink-0 text-warn" />{l}</li>)}
    </ul>
  );
}

export default function Analytics() {
  const { version, openForm } = useTasks();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    taskApi.stats().then((s) => live && (setStats(s), setError(''))).catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [version]);

  if (error && !stats) return <ErrorBanner message={error} />;
  if (!stats) return <LoadingSpinner />;
  const c = stats.counts;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Productivity analytics</h1>
        <p className="text-sm text-ink-2">Calculated live from your own task records.</p>
      </header>

      {c.total === 0 ? (
        <div className="card"><EmptyState icon={ListTodo} title="No data yet" message="Create and complete some tasks and your analytics will appear here." action={<button className="btn-primary" onClick={() => openForm()}>Create a task</button>} /></div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
            <StatCard label="Tasks created" value={c.total} icon={ListTodo} />
            <StatCard label="Completed" value={c.completed} icon={CheckCircle2} tone="success" />
            <StatCard label="Pending" value={c.pending} icon={Clock} tone="warn" />
            <StatCard label="Overdue" value={c.overdue} icon={AlertTriangle} tone="danger" />
            <StatCard label="Completion" value={`${stats.completionRate}%`} icon={Percent} />
          </div>

          <section className="card p-5">
            <div className="mb-2 flex items-center justify-between"><h2 className="font-bold text-ink">Completion progress</h2><span className="text-sm font-semibold text-ink">{stats.completionRate}%</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={stats.completionRate} aria-valuemin={0} aria-valuemax={100} aria-label="Completion rate">
              <div className="h-full rounded-full bg-success transition-all" style={{ width: `${stats.completionRate}%` }} />
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card p-5"><h2 className="mb-3 font-bold text-ink">Weekly task activity</h2><WeeklyBarChart data={stats.weekly} /></section>
            <section className="card p-5"><h2 className="mb-3 font-bold text-ink">Priority distribution</h2><PriorityDonut counts={stats.byPriority} /></section>
            <section className="card p-5"><h2 className="mb-3 font-bold text-ink">Productivity trend <span className="text-sm font-normal text-ink-3">(completed per week)</span></h2><TrendLine data={stats.trend} /></section>
            <section className="card p-5"><h2 className="mb-4 font-bold text-ink">Productivity insights</h2><Insights stats={stats} /></section>
          </div>
        </>
      )}
    </div>
  );
}
