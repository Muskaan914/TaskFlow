import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search tasks by title...' }) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
      <input className="input !pl-10 !pr-9" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label="Search tasks" />
      {value && (
        <button onClick={() => onChange('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-ink-3 hover:text-ink"><X className="size-4" /></button>
      )}
    </div>
  );
}
