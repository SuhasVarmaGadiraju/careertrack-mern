import { CalendarClock, CheckCircle2, ClipboardCheck, Send, XCircle } from 'lucide-react';
import { STATUS_META } from '../../utils/constants.js';

const STATUS_ICONS = {
  Applied: Send,
  Assessment: ClipboardCheck,
  Interview: CalendarClock,
  Selected: CheckCircle2,
  Rejected: XCircle,
};

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Applied;
  const Icon = STATUS_ICONS[status] || Send;

  return (
    <span className={`status-badge ${meta.className}`}>
      <Icon size={13} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
