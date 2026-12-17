import { FilterX } from 'lucide-react';

const Select = ({ label, value, onChange, children, disabled }) => (
  <label className="block min-w-0 text-xs font-medium text-ink-2">
    {label}
    <select className="input mt-1" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>{children}</select>
  </label>
);

export default function FilterPanel({ filters, onChange, onReset, statusLocked = false }) {
  const set = (k) => (v) => onChange({ ...filters, [k]: v });
  return (
    <div className="card grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-6 xl:items-end">
      <Select label="Status" value={statusLocked ? '' : filters.status} onChange={set('status')} disabled={statusLocked}>
        <option value="">Any status</option><option value="pending">Pending</option><option value="completed">Completed</option>
      </Select>
      <Select label="Priority" value={filters.priority} onChange={set('priority')}>
        <option value="">Any priority</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
      </Select>
      <label className="block min-w-0 text-xs font-medium text-ink-2">Due from
        <input type="date" className="input mt-1" value={filters.dueFrom} onChange={(e) => set('dueFrom')(e.target.value)} />
      </label>
      <label className="block min-w-0 text-xs font-medium text-ink-2">Due to
        <input type="date" className="input mt-1" value={filters.dueTo} onChange={(e) => set('dueTo')(e.target.value)} />
      </label>
      <Select label="Sort by" value={filters.sort} onChange={set('sort')}>
        <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="deadline">Deadline</option><option value="priority">Priority</option>
      </Select>
      <button onClick={onReset} className="btn-secondary"><FilterX className="size-4" />Reset</button>
    </div>
  );
}
