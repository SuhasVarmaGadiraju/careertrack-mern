export const JOB_TYPES = ['Internship', 'Full-time'];

export const APPLICATION_STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

export const STATUS_META = {
  Applied: {
    label: 'Applied',
    color: '#2563eb',
    className: 'status-applied',
  },
  Assessment: {
    label: 'Assessment',
    color: '#d97706',
    className: 'status-assessment',
  },
  Interview: {
    label: 'Interview',
    color: '#7c3aed',
    className: 'status-interview',
  },
  Selected: {
    label: 'Selected',
    color: '#16a34a',
    className: 'status-selected',
  },
  Rejected: {
    label: 'Rejected',
    color: '#dc2626',
    className: 'status-rejected',
  },
};
