import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, CalendarDays, Check, ListChecks, Lock, Moon, Zap } from 'lucide-react';
import Logo from '../components/Logo';

const FEATURES = [
  { icon: ListChecks, title: 'Complete task management', text: 'Create, edit, complete, reopen and delete tasks with priorities, deadlines and descriptions.' },
  { icon: Lock, title: 'Private by design', text: 'Every task belongs to you. The server checks ownership on every request, so nobody else can see or change your tasks.' },
  { icon: CalendarDays, title: 'Interactive calendar', text: 'See deadlines on a monthly calendar, colour-coded by priority, and add a task to any day.' },
  { icon: BarChart3, title: 'Productivity analytics', text: 'Weekly activity, priority split and completion trends calculated from your real task history.' },
  { icon: Zap, title: 'Smart quick add', text: 'Capture a task in seconds from the dashboard without leaving the page.' },
  { icon: Moon, title: 'Light and dark themes', text: 'Pick the look you like. Your choice is remembered between sessions.' },
];

function Preview() {
  const rows = [['Prepare sprint review', 'High', 'bg-danger-soft text-danger', false], ['Reply to client emails', 'Medium', 'bg-warn-soft text-warn', false], ['Book dentist appointment', 'Low', 'bg-success-soft text-success', true]];
  return (
    <div className="card mx-auto w-full max-w-3xl overflow-hidden" aria-label="Example of the TaskFlow dashboard">
      <div className="flex items-center gap-1.5 border-b border-line bg-surface-2 px-4 py-3"><span className="size-2.5 rounded-full bg-danger/60" /><span className="size-2.5 rounded-full bg-warn/60" /><span className="size-2.5 rounded-full bg-success/60" /><span className="ml-3 text-xs text-ink-3">TaskFlow dashboard (example)</span></div>
      <div className="grid gap-4 p-5 sm:grid-cols-4">
        {[['Total', '12'], ['Pending', '7'], ['Completed', '5'], ['Overdue', '1']].map(([l, v]) => (
          <div key={l} className="rounded-xl border border-line p-3.5"><p className="text-xs text-ink-2">{l}</p><p className="mt-1 text-2xl font-bold text-ink">{v}</p></div>
        ))}
      </div>
      <div className="space-y-2.5 px-5 pb-5">
        {rows.map(([t, p, cls, done]) => (
          <div key={t} className="flex items-center gap-3 rounded-xl border border-line p-3.5">
            <span className={`grid size-5 place-items-center rounded-full border-2 ${done ? 'border-success bg-success text-white' : 'border-ink-3'}`}>{done && <Check className="size-3" strokeWidth={3} />}</span>
            <span className={`flex-1 text-left text-sm font-semibold ${done ? 'text-ink-3 line-through' : 'text-ink'}`}>{t}</span>
            <span className={`chip ${cls}`}>{p}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <nav className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost">Log in</Link>
            <Link to="/register" className="btn-primary">Get started</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-5 pb-16 pt-16 text-center sm:pt-24">
          <p className="chip mx-auto bg-primary-soft text-primary">Smart personal productivity manager</p>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-6xl">Plan Better. Work Smarter. Achieve More.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-2">TaskFlow is a focused to-do app for your own tasks: set priorities and deadlines, track what is overdue, see your week on a calendar and understand how you work.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn-primary !px-6 !py-3">Get started free <ArrowRight className="size-4" /></Link>
            <Link to="/login" className="btn-secondary !px-6 !py-3">Log in</Link>
          </div>
          <div className="mt-14"><Preview /></div>
        </section>

        <section className="border-y border-line bg-surface py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-center text-3xl font-extrabold tracking-tight text-ink">Everything you need, nothing you don't</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl border border-line bg-bg p-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary"><Icon className="size-5" /></span>
                  <h3 className="mt-4 font-bold text-ink">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-20 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink">Ready to take control of your day?</h2>
          <p className="mt-3 text-ink-2">Create your free account and add your first task in under a minute.</p>
          <Link to="/register" className="btn-primary mt-7 !px-7 !py-3">Create your account <ArrowRight className="size-4" /></Link>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-ink-3 sm:flex-row">
          <Logo />
          <p>&copy; {new Date().getFullYear()} TaskFlow. Plan Better. Work Smarter. Achieve More.</p>
        </div>
      </footer>
    </div>
  );
}
