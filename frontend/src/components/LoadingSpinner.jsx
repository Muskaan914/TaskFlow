import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div className={`grid place-items-center ${fullScreen ? 'min-h-screen' : 'py-16'}`} role="status">
      <div className="flex items-center gap-2.5 text-sm font-medium text-ink-2">
        <Loader2 className="size-5 animate-spin text-primary" /> {label}
      </div>
    </div>
  );
}
