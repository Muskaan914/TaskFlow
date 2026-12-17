import CalendarView from '../components/CalendarView';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { useTasks } from '../context/TasksContext';

export default function CalendarPage() {
  const { tasks, loading, error, refresh, openDetail, openForm, setComplete } = useTasks();
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Calendar</h1>
        <p className="text-sm text-ink-2">See every deadline at a glance. Select a day to view or add tasks.</p>
      </header>
      <ErrorBanner message={error} onRetry={refresh} />
      {loading ? <LoadingSpinner /> : (
        <CalendarView tasks={tasks} onOpenTask={openDetail} onAddTask={(date) => openForm({ defaults: { dueDate: date } })} onToggle={(t) => setComplete(t, t.status !== 'completed')} />
      )}
    </div>
  );
}
