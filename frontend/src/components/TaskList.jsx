import { useState } from 'react';
import TaskCard from './TaskCard';
import ConfirmationModal from './ConfirmationModal';
import { useTasks } from '../context/TasksContext';
import { useToast } from '../context/ToastContext';

/** Renders task cards and owns the edit / delete-confirmation / complete wiring. */
export default function TaskList({ tasks, compact = false }) {
  const { setComplete, deleteTask, openForm, openDetail } = useTasks();
  const toast = useToast();
  const [toDelete, setToDelete] = useState(null);

  const confirmDelete = async () => {
    try { await deleteTask(toDelete); setToDelete(null); } catch (e) { toast.error(e.message); }
  };

  return (
    <>
      <div className="space-y-2.5">
        {tasks.map((t) => (
          <TaskCard
            key={t._id}
            task={t}
            compact={compact}
            onToggle={(task) => setComplete(task, task.status !== 'completed')}
            onEdit={(task) => openForm({ task })}
            onDelete={setToDelete}
            onOpen={openDetail}
          />
        ))}
      </div>
      {toDelete && (
        <ConfirmationModal
          title="Delete task?"
          message={`"${toDelete.title}" will be permanently deleted. This cannot be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
