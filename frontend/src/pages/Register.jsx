import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from './AuthShell';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EMAIL_RE, passwordStrength, validatePassword } from '../utils/validation';

const LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
const COLORS = ['bg-danger', 'bg-danger', 'bg-warn', 'bg-success', 'bg-success'];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [v, setV] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const strength = passwordStrength(v.password);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (v.fullName.trim().length < 2) errs.fullName = 'Enter your full name (at least 2 characters).';
    if (!EMAIL_RE.test(v.email.trim())) errs.email = 'Enter a valid email address.';
    const pw = validatePassword(v.password);
    if (pw) errs.password = pw;
    if (v.confirmPassword !== v.password) errs.confirmPassword = 'Passwords do not match.';
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await register({ fullName: v.fullName.trim(), email: v.email.trim(), password: v.password, confirmPassword: v.confirmPassword });
      toast.success('Account created. Welcome to TaskFlow!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setFormError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Start organising your work in under a minute." footer={<>Already registered? <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link></>}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">{formError}</p>}
        <FormField label="Full name" value={v.fullName} onChange={set('fullName')} error={errors.fullName} autoComplete="name" placeholder="Jane Doe" />
        <FormField type="email" label="Email address" value={v.email} onChange={set('email')} error={errors.email} autoComplete="email" placeholder="you@example.com" />
        <div>
          <FormField type="password" label="Password" value={v.password} onChange={set('password')} error={errors.password} autoComplete="new-password" placeholder="At least 8 characters" hint="Use upper-case, lower-case and a number." />
          {v.password && (
            <div className="mt-2 flex items-center gap-2" aria-live="polite">
              <div className="flex flex-1 gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= strength ? COLORS[strength] : 'bg-line'}`} />)}</div>
              <span className="text-xs font-medium text-ink-2">{LABELS[strength]}</span>
            </div>
          )}
        </div>
        <FormField type="password" label="Confirm password" value={v.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} autoComplete="new-password" placeholder="Repeat your password" />
        <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
