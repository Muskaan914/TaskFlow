import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { taskApi } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const TasksContext = createContext(null);

export function TasksProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // bumps after every change so filtered views / stats refetch

  // UI state for the shared create/edit modal and the detail modal
  const [formState, setFormState] = useState(null); // { task?, defaults? }
  const [detailTask, setDetailTask] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setError('');
      setTasks(await taskApi.list({ sort: 'deadline' }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (user) refresh(); }, [user, refresh, version]);

  const bump = () => setVersion((v) => v + 1);

  const createTask = useCallback(async (data) => {
    const t = await taskApi.create(data);
    toast.success('Task created.');
    bump();
    return t;
  }, [toast]);

  const updateTask = useCallback(async (id, data) => {
    const t = await taskApi.update(id, data);
    toast.success('Task updated.');
    bump();
    return t;
  }, [toast]);

  const setComplete = useCallback(async (task, completed) => {
    try {
      const t = await taskApi.setComplete(task._id, completed);
      toast.success(completed ? 'Task completed.' : 'Task reopened.');
      bump();
      return t;
    } catch (e) { toast.error(e.message); }
  }, [toast]);

  const deleteTask = useCallback(async (task) => {
    await taskApi.remove(task._id);
    toast.success('Task deleted.');
    bump();
  }, [toast]);

  const value = useMemo(() => ({
    tasks, loading, error, version, refresh,
    createTask, updateTask, setComplete, deleteTask,
    formState, openForm: (s = {}) => setFormState(s), closeForm: () => setFormState(null),
    detailTask, openDetail: setDetailTask, closeDetail: () => setDetailTask(null),
  }), [tasks, loading, error, version, refresh, createTask, updateTask, setComplete, deleteTask, formState, detailTask]);

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export const useTasks = () => useContext(TasksContext);
