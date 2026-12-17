import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Menu, Moon, Plus, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TasksContext';

export default function Navbar({ onMenu }) {
  const { user, logout, theme, setTheme } = useAuth();
  const { openForm } = useTasks();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const initials = user.fullName.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('');

  const signOut = async () => {
    setBusy(true);
    try { await logout(); } finally { navigate('/login', { replace: true }); }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6">
      <button className="btn-ghost !p-2 lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu className="size-5" /></button>
      <div className="flex-1" />
      <button className="btn-primary !px-3.5 !py-2" onClick={() => openForm()}><Plus className="size-4" /><span className="hidden sm:inline">New task</span></button>
      <button className="btn-ghost !p-2" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title="Toggle theme">
        {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
      </button>
      <div className="mx-1 hidden h-6 w-px bg-line sm:block" />
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary" aria-hidden="true">{initials}</span>
        <div className="hidden leading-tight md:block">
          <p className="text-sm font-semibold text-ink">{user.fullName}</p>
          <p className="text-xs text-ink-3">{user.email}</p>
        </div>
      </div>
      <button className="btn-ghost !p-2" onClick={signOut} disabled={busy} aria-label="Log out" title="Log out"><LogOut className="size-5" /></button>
    </header>
  );
}
