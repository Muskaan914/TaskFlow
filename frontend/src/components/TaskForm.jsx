import { useState } from 'react';
import FormField from './FormField';
import { toDateKey } from '../utils/date';

export function validateTask(v) {
  const e = {};
  if (!v.title.trim()) e.title = 'Title is required.';
  else if (v.title.trim().length > 120) e.title = 'Title can be at most 120 characters.';
  if (v.description.length > 1000) e.description = 'Description can be at most 1000 characters.';
  if (!v.dueDate) e.dueDate = 'Due date is required.';
  return e;
}

export default function TaskForm({ task, defaults = {}, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    priority: task?.priority ?? 'medium',
    dueDate: task?.dueDate ?? defaults.dueDate ?? toDateKey(),
    dueTime: task?.dueTime ?? '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateTask(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setFormError('');
    try {
      await onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setFormError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {formError && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger">{formError}</p>}
      <FormField label="Title" value={values.title} onChange={set('title')} error={errors.title} placeholder="e.g. Finish project proposal" maxLength={120} />
      <FormField as="textarea" rows={3} label="Description" value={values.description} onChange={set('description')} error={errors.description} placeholder="Add some details (optional)" maxLength={1000} />
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField as="select" label="Priority" value={values.priority} onChange={set('priority')} error={errors.priority}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </FormField>
        <FormField type="date" label="Due date" value={values.dueDate} onChange={set('dueDate')} error={errors.dueDate} />
        <FormField type="time" label="Due time" value={values.dueTime} onChange={set('dueTime')} error={errors.dueTime} hint="Optional" />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving...' : task ? 'Save changes' : 'Create task'}</button>
      </div>
    </form>
  );
}
