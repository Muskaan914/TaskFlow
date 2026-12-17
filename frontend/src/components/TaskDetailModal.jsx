import { useState } from 'react';
import { Calendar, Clock, Pencil, RotateCcw, Check, Trash2 } from 'lucide-react';
import Modal from './Modal';
import PriorityBadge from './PriorityBadge';
import ConfirmationModal from './ConfirmationModal';
import { useTasks } from '../context/TasksContext';
import { useToast } from '../context/ToastContext';
import { classify, formatDue, STATE_LABEL } from '../utils/date';

const fmt = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function TaskDetailModal() {
  const { detailTask, closeDetail, tasks, openForm, setComplete, deleteTask } = useTasks();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  if (!detailTask) return null;

  // Prefer the freshest copy from the list (it changes after complete/edit)
  const task = tasks.find((t) => t._id === detailTask._id) || detailTask;
  const done = task.status === 'completed';
  const state = classify(task);

  const remove = async () => {
    try { await deleteTask(task); setConfirm(false); closeDetail(); } catch (e) { toast.error(e.message); }
  };

  return (
    <>
      <Modal title="Task details" onClose={closeDetail}>
        <h3 className={`text-xl font-bold ${done ? 'text-ink-3 line-through' : 'text-ink'}`}>{task.title}</h3>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PriorityBadge priority={task.priority} />
          <span className={`chip ${state === 'overdue' ? 'bg-danger-soft text-danger' : state === 'completed' ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary'}`}>{STATE_LABEL[state]}</span>
          <span className="chip bg-surface-2 text-ink-2 capitalize">{task.status}</span>
        </div>
        <p className="mt-4 whitespace-pre-wrap text-sm text-ink-2">{task.description || 'No description.'}</p>
        <dl className="mt-5 grid gap-3 rounded-xl bg-surface-2 p-4 text-sm sm:grid-cols-2">
          <div><dt className="flex items-center gap-1.5 text-ink-3"><Calendar className="size-4" />Deadline</dt><dd className="mt-0.5 font-medium text-ink">{formatDue(task)}</dd></div>
          <div><dt className="flex items-center gap-1.5 text-ink-3"><Clock className="size-4" />Created</dt><dd className="mt-0.5 font-medium text-ink">{fmt(task.createdAt)}</dd></div>
          {task.completedAt && <div><dt className="flex items-center gap-1.5 text-ink-3"><Check className="size-4" />Completed</dt><dd className="mt-0.5 font-medium text-ink">{fmt(task.completedAt)}</dd></div>}
        </dl>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button className="btn-secondary" onClick={() => setComplete(task, !done)}>
            {done ? <><RotateCcw className="size-4" />Reopen</> : <><Check className="size-4" />Mark complete</>}
          </button>
          <button className="btn-secondary" onClick={() => { closeDetail(); openForm({ task }); }}><Pencil className="size-4" />Edit</button>
          <button className="btn-secondary !text-danger" onClick={() => setConfirm(true)}><Trash2 className="size-4" />Delete</button>
        </div>
      </Modal>
      {confirm && <ConfirmationModal title="Delete task?" message={`"${task.title}" will be permanently deleted.`} onConfirm={remove} onCancel={() => setConfirm(false)} />}
    </>
  );
}
