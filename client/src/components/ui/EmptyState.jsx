import { Inbox } from 'lucide-react';

export function EmptyState({ icon, title, description, action }) {
  const IconComponent = icon || Inbox;

  return (
    <div className="state-box">
      <span className="state-icon">
        <IconComponent size={22} aria-hidden="true" />
      </span>
      <h3 className="state-title">{title}</h3>
      {description && <p className="state-description">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}
