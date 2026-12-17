import { Moon, Sun } from 'lucide-react';
import ProfileForm from '../components/ProfileForm';
import PasswordForm from '../components/PasswordForm';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { theme, setTheme } = useAuth();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Profile</h1>
        <p className="text-sm text-ink-2">Manage your personal details, password and appearance.</p>
      </header>
      <section className="card p-5 sm:p-6"><h2 className="mb-4 text-lg font-bold text-ink">Personal information</h2><ProfileForm /></section>
      <section className="card p-5 sm:p-6">
        <h2 className="mb-1 text-lg font-bold text-ink">Appearance</h2>
        <p className="mb-4 text-sm text-ink-2">Your theme is saved to your account and restored on every device.</p>
        <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
          {[['light', 'Light', Sun], ['dark', 'Dark', Moon]].map(([k, label, Icon]) => (
            <button key={k} onClick={() => setTheme(k)} aria-pressed={theme === k} className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition ${theme === k ? 'border-primary bg-primary-soft text-primary' : 'border-line text-ink-2 hover:bg-surface-2'}`}>
              <Icon className="size-4" />{label}
            </button>
          ))}
        </div>
      </section>
      <section className="card p-5 sm:p-6"><h2 className="mb-4 text-lg font-bold text-ink">Change password</h2><PasswordForm /></section>
    </div>
  );
}
