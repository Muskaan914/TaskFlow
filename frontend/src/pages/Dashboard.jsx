import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, ListTodo, Plus, Flag } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import QuickAdd from '../components/QuickAdd';
import TaskList from '../components/TaskList';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { WeeklyBarChart } from '../components/AnalyticsChart';
import { Insights } from './Analytics';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TasksContext';
import { taskApi } from '../services/api';
import { byDeadline, classify, formatLongDate, greeting, toDateKey } from '../utils/date';

function Section({ title, icon: Icon, to, children }) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold text-ink"><Icon className="size-[18px] text-primary" />{title}</h2>
        {to && <Link to={to} className="text-sm font-semibold text-primary hover:underline">View all</Link>}
      </div>
      {children}
    </section>
  );
}
const Empty = ({ children }) => <p className="rounded-xl bg-surface-2 px-4 py-6 text-center text-sm text-ink-2">{children}</p>;

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, loading, error, refresh, version, openForm } = useTasks();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let live = true;
    taskApi.stats().then((s) => live && setStats(s)).catch(() => live && setStats(null));
    return () => { live = false; };
  }, [version]);

  const view = useMemo(() => {
    const today = toDateKey();
    const open = tasks.filter((t) => t.status === 'pending');
    return {
      total: tasks.length,
      pending: open.length,
      completed: tasks.length - open.length,
      overdue: tasks.filter((t) => classify(t) === 'overdue').length,
      today: tasks.filter((t) => t.dueDate === today).sort(byDeadline),
      upcoming: open.filter((t) => classify(t) === 'upcoming').sort(byDeadline).slice(0, 5),
      recent: tasks.filter((t) => t.status === 'completed' && t.completedAt).sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).slice(0, 5),
      priority: open.filter((t) => t.priority === 'high').sort(byDeadline).slice(0, 5),
    };
  }, [tasks]);

  const firstName = user.fullName.split(' ')[0];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-ink-2">{formatLongDate()}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{greeting()}, {firstName}</h1>
          <p className="mt-1 text-ink-2">{view.pending ? `You have ${view.pending} pending task${view.pending === 1 ? '' : 's'}.` : 'You are all caught up.'}</p>
        </div>
        <button className="btn-primary" onClick={() => openForm()}><Plus className="size-4" />Quick Add Task</button>
      </header>

      <ErrorBanner message={error} onRetry={refresh} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Total tasks" value={view.total} icon={ListTodo} />
        <StatCard label="Pending" value={view.pending} icon={Clock} tone="warn" />
        <StatCard label="Completed" value={view.completed} icon={CheckCircle2} tone="success" />
        <StatCard label="Overdue" value={view.overdue} icon={AlertTriangle} tone="danger" />
      </div>

      <QuickAdd />

      {loading ? <LoadingSpinner label="Loading your tasks..." /> : view.total === 0 ? (
        <div className="card"><EmptyState icon={ListTodo} title="Your task list is empty" message="Add your first task above to start planning your day." action={<button className="btn-primary" onClick={() => openForm()}><Plus className="size-4" />Create first task</button>} /></div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Section title="Today's tasks" icon={Clock} to="/tasks">
            {view.today.length ? <TaskList tasks={view.today} compact /> : <Empty>Nothing due today.</Empty>}
          </Section>
          <Section title="Upcoming deadlines" icon={ListTodo} to="/tasks">
            {view.upcoming.length ? <TaskList tasks={view.upcoming} compact /> : <Empty>No upcoming deadlines.</Empty>}
          </Section>
          <Section title="Priority tasks" icon={Flag} to="/tasks">
            {view.priority.length ? <TaskList tasks={view.priority} compact /> : <Empty>No pending high-priority tasks.</Empty>}
          </Section>
          <Section title="Recently completed" icon={CheckCircle2} to="/tasks">
            {view.recent.length ? <TaskList tasks={view.recent} compact /> : <Empty>Completed tasks will show up here.</Empty>}
          </Section>
        </div>
      )}

      {stats && view.total > 0 && (
        <section className="card p-5">
          <h2 className="mb-1 font-bold text-ink">Weekly productivity overview</h2>
          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-center">
            <WeeklyBarChart data={stats.weekly} />
            <div><h3 className="mb-3 text-sm font-semibold text-ink">Insights</h3><Insights stats={stats} /></div>
          </div>
        </section>
      )}
    </div>
  );
}
