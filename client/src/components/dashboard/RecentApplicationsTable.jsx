import { Link } from 'react-router-dom';
import { ArrowRight, FileText } from 'lucide-react';
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card.jsx';
import { StatusBadge } from '../ui/StatusBadge.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';
import { ResponsiveTable } from '../ui/ResponsiveTable.jsx';
import { formatDisplayDate } from '../../utils/dateUtils.js';

export function RecentApplicationsTable({ applications = [] }) {
  const columns = [
    {
      key: 'companyName',
      label: 'Company',
      render: (row) => (
        <Link
          to={`/applications/${row._id}`}
          style={{ fontWeight: 600, color: 'var(--color-primary)' }}
        >
          {row.companyName}
        </Link>
      ),
    },
    { key: 'jobRole', label: 'Job Role' },
    { key: 'jobType', label: 'Job Type' },
    {
      key: 'applicationDate',
      label: 'Applied Date',
      render: (row) => formatDisplayDate(row.applicationDate),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Applications</CardTitle>
        <Link
          to="/applications"
          className="btn btn-ghost btn-sm"
          style={{ color: 'var(--color-primary)' }}
        >
          <span>View All</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </CardHeader>
      <CardBody flush>
        {applications.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No recent applications"
            description="Your most recently submitted job applications will appear here."
          />
        ) : (
          <ResponsiveTable
            columns={columns}
            data={applications}
            renderMobileCard={(row) => (
              <Link to={`/applications/${row._id}`} className="mobile-app-card">
                <div className="mobile-app-card-top">
                  <div>
                    <div style={{ fontWeight: 600 }}>{row.companyName}</div>
                    <div
                      style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}
                    >
                      {row.jobRole}
                    </div>
                  </div>
                  <StatusBadge status={row.status} />
                </div>
                <div className="mobile-app-card-meta">
                  <span>{row.jobType}</span>
                  <span>Applied {formatDisplayDate(row.applicationDate)}</span>
                </div>
              </Link>
            )}
          />
        )}
      </CardBody>
    </Card>
  );
}
