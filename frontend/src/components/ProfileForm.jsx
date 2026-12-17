import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import FormField from './FormField';

export default function ProfileForm() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [fullName, setFullName] = useState(user.fullName);
  const [bio, setBio] = useState(user.bio || '');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (fullName.trim().length < 2) errs.fullName = 'Full name must be at least 2 characters.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await updateProfile({ fullName: fullName.trim(), bio: bio.trim() });
      toast.success('Profile updated.');
    } catch (err) {
      setErrors(err.fieldErrors || {});
      toast.error(err.message);
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormField label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName} autoComplete="name" />
      <FormField label="Email address" value={user.email} readOnly disabled hint="Your email is your login and cannot be changed." />
      <FormField as="textarea" rows={3} label="About you" value={bio} onChange={(e) => setBio(e.target.value)} error={errors.bio} maxLength={200} hint="Optional. Max 200 characters." />
      <p className="text-xs text-ink-3">Member since {new Date(user.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
      <div className="flex justify-end"><button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button></div>
    </form>
  );
}
