import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { Card, CardBody, CardHeader, CardTitle } from '../ui/Card.jsx';
import { StatusBadge } from '../ui/StatusBadge.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';
import { formatDisplayDate } from '../../utils/dateUtils.js';

export function UpcomingInterviewsList({ interviews = [] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Interviews</CardTitle>
      </CardHeader>
      <CardBody>
        {interviews.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No upcoming interviews"
            description="Applications with a scheduled future interview date will appear here."
          />
        ) : (
          <div className="interview-list">
            {interviews.map((item) => (
              <Link key={item._id} to={`/applications/${item._id}`} className="interview-item">
                <div>
                  <p className="interview-item-title">{item.companyName}</p>
                  <p className="interview-item-meta">
                    {item.jobRole} • {formatDisplayDate(item.interviewDate)}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </Link>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
