import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import Logo from '../components/Logo';

const POINTS = ['Your tasks are private to your account', 'Deadlines, calendar and analytics in one place', 'Light and dark themes that remember your choice'];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex" style={{ background: 'linear-gradient(160deg, #0f1b3d, #14306e)' }}>
        <Logo size="lg" />
        <div>
          <h2 className="max-w-md text-4xl font-extrabold leading-tight tracking-tight">Plan Better. Work Smarter. Achieve More.</h2>
          <ul className="mt-8 space-y-3.5">
            {POINTS.map((p) => <li key={p} className="flex items-center gap-3 text-white/85"><CheckCircle2 className="size-5 text-blue-300" />{p}</li>)}
          </ul>
        </div>
        <p className="text-sm text-white/50">&copy; {new Date().getFullYear()} TaskFlow</p>
      </div>
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden"><Logo /></div>
        <div className="m-auto w-full max-w-md py-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-ink-2">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-center text-sm text-ink-2">{footer}</p>
          <p className="mt-8 text-center"><Link to="/" className="text-xs text-ink-3 hover:text-ink">&larr; Back to home</Link></p>
        </div>
      </div>
    </div>
  );
}
