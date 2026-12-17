import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/', size = 'md' }) {
  const box = size === 'lg' ? 'size-10' : 'size-8';
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 font-extrabold tracking-tight text-ink" aria-label="TaskFlow home">
      <span className={`${box} grid place-items-center rounded-xl bg-primary text-primary-ink`}>
        <Check className="size-5" strokeWidth={3} />
      </span>
      <span className={size === 'lg' ? 'text-2xl' : 'text-xl'}>TaskFlow</span>
    </Link>
  );
}
