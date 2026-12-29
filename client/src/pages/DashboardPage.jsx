import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Award, Briefcase, CalendarClock, Plus, TrendingUp } from 'lucide-react';
import { getDashboardStats } from '../services/dashboardService.js';
import { extractErrorMessage, isRequestCanceled } from '../services/apiClient.js';
import { PREVIEW_DASHBOARD_STATS } from '../services/previewFixtures.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card } from '../components/ui/Card.jsx';
import { SkeletonLoader } from '../components/ui/SkeletonLoader.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { StatCard } from '../components/dashboard/StatCard.jsx';
import { StatusDistributionChart } from '../components/dashboard/StatusDistributionChart.jsx';
import { RecentApplicationsTable } from '../components/dashboard/RecentApplicationsTable.jsx';
import { UpcomingInterviewsList } from '../components/dashboard/UpcomingInterviewsList.jsx';

export function DashboardPage() {
  const { previewMode } = useOutletContext();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(
    async (signal) => {
      if (previewMode) {
        setStats(PREVIEW_DASHBOARD_STATS);
        setError('');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const response = await getDashboardStats({ signal });
        setStats(response.data);
      } catch (err) {
        if (isRequestCanceled(err)) return;
        setError(extractErrorMessage(err));
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [previewMode]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchStats(controller.signal);
    return () => controller.abort();
  }, [fetchStats]);

  const summary = stats?.summary || {
    total: 0,
    interview: 0,
    selected: 0,
    successRate: 0,
  };

  return (
    <>
      <PageHeader
        title="Dashboard"
        actions={
          <Link to="/applications/new" className="btn btn-primary">
            <Plus size={16} aria-hidden="true" />
            <span>Add Application</span>
          </Link>
        }
      />

      {loading ? (
        <Card>
          <SkeletonLoader rows={6} height={24} />
        </Card>
      ) : error ? (
        <Card>
          <ErrorState description={error} onRetry={() => fetchStats()} />
        </Card>
      ) : (
        <>
          <section className="stats-grid" aria-label="Application summary statistics">
            <StatCard
              label="Total Applications"
              value={summary.total}
              icon={Briefcase}
              tone="blue"
            />
            <StatCard
              label="Interview Stage"
              value={summary.interview}
              icon={CalendarClock}
              tone="purple"
            />
            <StatCard label="Selected" value={summary.selected} icon={Award} tone="green" />
            <StatCard
              label="Selection Rate"
              value={`${summary.successRate}%`}
              icon={TrendingUp}
              tone="amber"
            />
          </section>

          <section className="dashboard-middle-grid">
            <StatusDistributionChart
              distribution={stats?.statusDistribution || []}
              total={summary.total}
            />
            <UpcomingInterviewsList interviews={stats?.upcomingInterviews || []} />
          </section>

          <RecentApplicationsTable applications={stats?.recentApplications || []} />
        </>
      )}
    </>
  );
}
