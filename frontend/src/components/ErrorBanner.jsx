import { AlertCircle } from 'lucide-react';

export default function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-center gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
      <AlertCircle className="size-5 shrink-0" />
      <span className="flex-1 font-medium">{message}</span>
      {onRetry && <button onClick={onRetry} className="cursor-pointer font-semibold underline">Retry</button>}
    </div>
  );
}
