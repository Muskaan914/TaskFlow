import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { PRIORITY_STYLE } from './PriorityBadge';
import TaskCard from './TaskCard';
import { toDateKey, parseDateKey, byDeadline, classify } from '../utils/date';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const key = (y, m, d) => toDateKey(new Date(y, m, d));

export default function CalendarView({ tasks, onOpenTask, onAddTask, onToggle }) {
  const todayKey = toDateKey();
  const [cursor, setCursor] = useState(() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), 1); });
  const [selected, setSelected] = useState(todayKey);

  const byDate = useMemo(() => {
    const map = {};
    for (const t of tasks) (map[t.dueDate] ||= []).push(t);
    for (const k of Object.keys(map)) map[k].sort(byDeadline);
    return map;
  }, [tasks]);

  const y = cursor.getFullYear(), m = cursor.getMonth();
  const startOffset = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((startOffset + daysInMonth) / 7) * 7 }, (_, i) => {
    const day = i - startOffset + 1;
    return day < 1 || day > daysInMonth ? null : { day, k: key(y, m, day) };
  });

  const move = (n) => setCursor(new Date(y, m + n, 1));
  const goToday = () => { const n = new Date(); setCursor(new Date(n.getFullYear(), n.getMonth(), 1)); setSelected(todayKey); };
  const selectedTasks = byDate[selected] || [];

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <section className="card overflow-hidden">
        <header className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-lg font-bold text-ink">{cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
          <div className="flex items-center gap-1.5">
            <button onClick={goToday} className="btn-secondary !px-3 !py-1.5">Today</button>
            <button onClick={() => move(-1)} className="btn-ghost !p-2" aria-label="Previous month"><ChevronLeft className="size-5" /></button>
            <button onClick={() => move(1)} className="btn-ghost !p-2" aria-label="Next month"><ChevronRight className="size-5" /></button>
          </div>
        </header>

        <div className="grid grid-cols-7 border-b border-line bg-surface-2 text-center text-xs font-semibold text-ink-2">
          {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((c, i) => {
            if (!c) return <div key={i} className="min-h-16 border-b border-r border-line bg-surface-2/40 sm:min-h-28" />;
            const list = byDate[c.k] || [];
            const isToday = c.k === todayKey, isSel = c.k === selected;
            return (
              <div
                key={c.k}
                role="button"
                tabIndex={0}
                aria-label={`${parseDateKey(c.k).toDateString()}, ${list.length} tasks`}
                aria-pressed={isSel}
                onClick={() => setSelected(c.k)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSelected(c.k))}
                className={`min-h-16 cursor-pointer border-b border-r border-line p-1 text-left transition hover:bg-primary-soft/50 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-primary sm:min-h-28 sm:p-1.5 ${isSel ? 'bg-primary-soft' : ''}`}
              >
                <span className={`inline-grid size-6 place-items-center rounded-full text-xs font-semibold ${isToday ? 'bg-primary text-primary-ink' : 'text-ink'}`}>{c.day}</span>
                {/* mobile: dots */}
                <div className="mt-1 flex flex-wrap gap-0.5 sm:hidden">
                  {list.slice(0, 6).map((t) => <span key={t._id} className={`size-1.5 rounded-full ${PRIORITY_STYLE[t.priority].dot}`} />)}
                </div>
                {/* sm+: pills */}
                <div className="mt-1 hidden space-y-1 sm:block">
                  {list.slice(0, 3).map((t) => (
                    <button
                      key={t._id}
                      onClick={(e) => { e.stopPropagation(); onOpenTask(t); }}
                      className={`flex w-full cursor-pointer items-center gap-1.5 truncate rounded-md px-1.5 py-0.5 text-left text-[11px] font-medium ${PRIORITY_STYLE[t.priority].chip} ${t.status === 'completed' ? 'line-through opacity-60' : ''} ${classify(t) === 'overdue' ? 'ring-1 ring-danger/60' : ''}`}
                      title={t.title}
                    >
                      <span className={`size-1.5 shrink-0 rounded-full ${PRIORITY_STYLE[t.priority].dot}`} />
                      <span className="truncate">{t.title}</span>
                    </button>
                  ))}
                  {list.length > 3 && <p className="px-1 text-[11px] font-medium text-ink-3">+{list.length - 3} more</p>}
                </div>
              </div>
            );
          })}
        </div>

        <footer className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-4 py-3 text-xs text-ink-2">
          {Object.entries(PRIORITY_STYLE).map(([k, s]) => <span key={k} className="flex items-center gap-1.5"><span className={`size-2 rounded-full ${s.dot}`} />{s.label} priority</span>)}
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm ring-1 ring-danger" />Overdue</span>
        </footer>
      </section>

      <aside className="card h-fit p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-ink">{parseDateKey(selected).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
            <p className="text-xs text-ink-3">{selectedTasks.length} task{selectedTasks.length === 1 ? '' : 's'}</p>
          </div>
          <button className="btn-primary !px-3 !py-2" onClick={() => onAddTask(selected)}><Plus className="size-4" />Add</button>
        </div>
        {selectedTasks.length ? (
          <div className="space-y-2.5">
            {selectedTasks.map((t) => <TaskCard key={t._id} task={t} compact onToggle={onToggle} onOpen={onOpenTask} />)}
          </div>
        ) : (
          <p className="rounded-xl bg-surface-2 px-4 py-8 text-center text-sm text-ink-2">Nothing scheduled. Use "Add" to create a task for this day.</p>
        )}
      </aside>
    </div>
  );
}
