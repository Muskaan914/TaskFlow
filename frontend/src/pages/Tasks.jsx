import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Plus, SearchX } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import TaskList from '../components/TaskList';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import useDebounce from '../hooks/useDebounce';
import { useTasks } from '../context/TasksContext';
import { taskApi } from '../services/api';
import { classify } from '../utils/date';

const TABS = [
  { id: 'all', label: 'All', params: {} },
  { id: 'pending', label: 'Pending', params: { status: 'pending' } },
  { id: 'completed', label: 'Completed', params: { status: 'completed' } },
  { id: 'overdue', label: 'Overdue', params: { bucket: 'overdue' } },
  { id: 'today', label: 'Due today', params: { bucket: 'today' } },
  { id: 'upcoming', label: 'Upcoming', params: { bucket: 'upcoming' } },
];
const EMPTY_FILTERS = { status: '', priority: '', dueFrom: '', dueTo: '', sort: 'newest' };

export default function Tasks() {
  const { tasks: allTasks, version, openForm } = useTasks();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const debouncedSearch = useDebounce(search.trim(), 300);

  const tabParams = TABS.find((t) => t.id === tab).params;
  const hasFilters = tab !== 'all' || search || Object.entries(filters).some(([k, v]) => v && !(k === 'sort' && v === 'newest'));

  // Fetch from the API whenever the query changes or a task is created / edited / completed / deleted.
  useEffect(() => {
    let live = true;
    const params = { sort: filters.sort };
    if (debouncedSearch) params.search = debouncedSearch;
    if (filters.priority) params.priority = filters.priority;
    if (filters.dueFrom) params.dueFrom = filters.dueFrom;
    if (filters.dueTo) params.dueTo = filters.dueTo;
    if (filters.status) params.status = filters.status;
    Object.assign(params, tabParams); // tab wins over the status dropdown
    setLoading(true);
    taskApi.list(params)
      .then((r) => { if (live) { setList(r); setError(''); } })
      .catch((e) => live && setError(e.message))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [debouncedSearch, filters, tab, tabParams, version]);

  const counts = useMemo(() => {
    const c = { all: allTasks.length, pending: 0, completed: 0, overdue: 0, today: 0, upcoming: 0 };
    for (const t of allTasks) {
      const s = classify(t);
      if (t.status === 'completed') c.completed += 1; else c.pending += 1;
      if (s in c && s !== 'completed') c[s] += 1;
    }
    return c;
  }, [allTasks]);

  const reset = () => { setTab('all'); setSearch(''); setFilters(EMPTY_FILTERS); };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">My tasks</h1>
          <p className="text-sm text-ink-2">Create, organise and complete your personal tasks.</p>
        </div>
        <button className="btn-primary" onClick={() => openForm()}><Plus className="size-4" />New task</button>
      </header>

      <div role="tablist" aria-label="Task overview" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${tab === t.id ? 'bg-primary text-primary-ink' : 'bg-surface text-ink-2 border border-line hover:bg-surface-2'}`}>
            {t.label}
            <span className={`rounded-full px-1.5 text-xs ${tab === t.id ? 'bg-white/20' : t.id === 'overdue' && counts.overdue ? 'bg-danger-soft text-danger' : 'bg-surface-2'}`}>{counts[t.id]}</span>
          </button>
        ))}
      </div>

      <SearchBar value={search} onChange={setSearch} />
      <FilterPanel filters={filters} onChange={setFilters} onReset={reset} statusLocked={tab === 'pending' || tab === 'completed' || tab === 'overdue' || tab === 'today' || tab === 'upcoming'} />
      <ErrorBanner message={error} />

      {loading && !list.length ? <LoadingSpinner /> : list.length ? (
        <div className={loading ? 'opacity-60 transition' : 'transition'}>
          <p className="mb-3 text-sm text-ink-2">{list.length} task{list.length === 1 ? '' : 's'}</p>
          <TaskList tasks={list} />
        </div>
      ) : (
        <div className="card">
          {hasFilters ? (
            <EmptyState icon={SearchX} title="No tasks match" message="Try a different search or clear your filters." action={<button className="btn-secondary" onClick={reset}>Clear filters</button>} />
          ) : (
            <EmptyState icon={ClipboardList} title="No tasks yet" message="Create your first task to get started." action={<button className="btn-primary" onClick={() => openForm()}><Plus className="size-4" />New task</button>} />
          )}
        </div>
      )}
    </div>
  );
}
