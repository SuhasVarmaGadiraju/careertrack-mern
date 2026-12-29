import { AlertTriangle } from 'lucide-react';
import { Button } from './Button.jsx';

export function ErrorState({
  title = 'Unable to load data',
  description = 'Something went wrong while fetching data from the server.',
  onRetry,
}) {
  return (
    <div className="state-box" role="alert">
      <span className="state-icon state-icon-error">
        <AlertTriangle size={22} aria-hidden="true" />
      </span>
      <h3 className="state-title">{title}</h3>
      <p className="state-description">{description}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
