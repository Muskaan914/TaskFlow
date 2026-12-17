import { Calendar, Check, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { classify, formatDue, STATE_LABEL } from '../utils/date';
import PriorityBadge from './PriorityBadge';

const STATE_CHIP = {
  overdue: 'bg-danger-soft text-danger',
  today: 'bg-warn-soft text-warn',
  upcoming: 'bg-primary-soft text-primary',
  completed: 'bg-success-soft text-success',
};

export default function TaskCard({ task, onToggle, onEdit, onDelete, onOpen, compact = false }) {
  const state = classify(task);
  const done = task.status === 'completed';
  const overdue = state === 'overdue';

  return (
    <article className={`group flex items-start gap-3 rounded-xl border p-3.5 transition hover:shadow-card ${overdue ? 'border-danger/40 bg-danger-soft/40' : 'border-line bg-surface'}`}>
      <button
        onClick={() => onToggle(task)}
        aria-label={done ? `Reopen ${task.title}` : `Mark ${task.title} as completed`}
        className={`mt-0.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border-2 transition ${done ? 'border-success bg-success text-white' : 'border-ink-3 text-transparent hover:border-primary hover:text-primary'}`}
      >
        <Check className="size-3.5" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <button onClick={() => onOpen?.(task)} className="block w-full cursor-pointer text-left">
          <h3 className={`truncate text-sm font-semibold ${done ? 'text-ink-3 line-through' : 'text-ink'}`}>{task.title}</h3>
          {!compact && task.description && <p className="mt-0.5 line-clamp-2 text-sm text-ink-2">{task.description}</p>}
        </button>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <PriorityBadge priority={task.priority} />
          <span className={`chip ${STATE_CHIP[state]}`}>{STATE_LABEL[state]}</span>
          <span className="inline-flex items-center gap-1 text-ink-2"><Calendar className="size-3.5" />{formatDue(task)}</span>
        </div>
      </div>

      {!compact && (
        <div className="flex shrink-0 gap-0.5 sm:opacity-0 sm:transition sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button onClick={() => onToggle(task)} className="btn-ghost !p-2" aria-label={done ? 'Reopen task' : 'Complete task'} title={done ? 'Reopen' : 'Complete'}>
            {done ? <RotateCcw className="size-4" /> : <Check className="size-4" />}
          </button>
          <button onClick={() => onEdit(task)} className="btn-ghost !p-2" aria-label={`Edit ${task.title}`} title="Edit"><Pencil className="size-4" /></button>
          <button onClick={() => onDelete(task)} className="btn-ghost !p-2 hover:!text-danger" aria-label={`Delete ${task.title}`} title="Delete"><Trash2 className="size-4" /></button>
        </div>
      )}
    </article>
  );
}
