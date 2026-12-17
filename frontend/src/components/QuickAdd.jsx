import { useState } from 'react';
import { Plus, Zap } from 'lucide-react';
import { useTasks } from '../context/TasksContext';
import { useToast } from '../context/ToastContext';
import { toDateKey } from '../utils/date';

/** Feature: add a task straight from the dashboard without leaving the page. */
export default function QuickAdd() {
  const { createTask } = useTasks();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState(toDateKey());
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return toast.error('Enter a task title first.');
    setBusy(true);
    try {
      await createTask({ title: title.trim(), priority, dueDate });
      setTitle('');
    } catch (err) { toast.error(err.fieldErrors?.title || err.message); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
      <span className="hidden size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary lg:grid"><Zap className="size-[18px]" /></span>
      <input className="input lg:flex-1" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Quick add a task and press Enter..." aria-label="Quick add task title" maxLength={120} />
      <div className="flex flex-wrap gap-2">
        <select className="input !w-auto min-w-0 flex-1 lg:flex-none" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
          <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
        <input type="date" className="input !w-auto min-w-0 flex-[2] lg:flex-none" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Due date" required />
        <button className="btn-primary w-full shrink-0 sm:w-auto" disabled={busy}><Plus className="size-4" />Add</button>
      </div>
    </form>
  );
}
