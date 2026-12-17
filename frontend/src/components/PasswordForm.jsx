import { useState } from 'react';
import { userApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import FormField from './FormField';
import { validatePassword } from '../utils/validation';

const empty = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function PasswordForm() {
  const toast = useToast();
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!v.currentPassword) errs.currentPassword = 'Enter your current password.';
    const pw = validatePassword(v.newPassword);
    if (pw) errs.newPassword = pw;
    else if (v.newPassword === v.currentPassword) errs.newPassword = 'New password must differ from the current one.';
    if (v.confirmPassword !== v.newPassword) errs.confirmPassword = 'Passwords do not match.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await userApi.changePassword(v);
      toast.success('Password changed successfully.');
      setV(empty);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message);
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormField type="password" label="Current password" value={v.currentPassword} onChange={set('currentPassword')} error={errors.currentPassword} autoComplete="current-password" />
      <FormField type="password" label="New password" value={v.newPassword} onChange={set('newPassword')} error={errors.newPassword} autoComplete="new-password" hint="8+ characters with upper-case, lower-case and a number." />
      <FormField type="password" label="Confirm new password" value={v.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} autoComplete="new-password" />
      <div className="flex justify-end"><button className="btn-primary" disabled={busy}>{busy ? 'Updating...' : 'Update password'}</button></div>
    </form>
  );
}
