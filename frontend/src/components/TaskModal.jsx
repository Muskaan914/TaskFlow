import Modal from './Modal';
import TaskForm from './TaskForm';
import { useTasks } from '../context/TasksContext';

/** Shared create/edit modal, opened from anywhere via useTasks().openForm(). */
export default function TaskModal() {
  const { formState, closeForm, createTask, updateTask } = useTasks();
  if (!formState) return null;
  const { task, defaults } = formState;

  const submit = async (data) => {
    if (task) await updateTask(task._id, data);
    else await createTask(data);
    closeForm();
  };

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={closeForm}>
      <TaskForm task={task} defaults={defaults} onSubmit={submit} onCancel={closeForm} />
    </Modal>
  );
}
