import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <Loader2 size={28} className="spinner" aria-hidden="true" />
      <p className="state-description">{label}</p>
    </div>
  );
}
