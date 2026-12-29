import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Eye, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteApplication, getApplications } from '../services/applicationService.js';
import { extractErrorMessage, isRequestCanceled } from '../services/apiClient.js';
import { PREVIEW_APPLICATIONS } from '../services/previewFixtures.js';
import { formatDisplayDate } from '../utils/dateUtils.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card, CardBody } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { SkeletonLoader } from '../components/ui/SkeletonLoader.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { ResponsiveTable } from '../components/ui/ResponsiveTable.jsx';
import { ApplicationFilters } from '../components/applications/ApplicationFilters.jsx';

export function ApplicationsPage() {
  const { showToast, previewMode } = useOutletContext();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [jobType, setJobType] = useState('');
  const [sort, setSort] = useState('newest');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const hasActiveFilters = Boolean(debouncedSearch || status || jobType || sort !== 'newest');

  const fetchApplications = useCallback(
    async (signal) => {
      if (previewMode) {
        let filtered = [...PREVIEW_APPLICATIONS];
        if (debouncedSearch) {
          const q = debouncedSearch.toLowerCase();
          filtered = filtered.filter(
            (item) =>
              item.companyName.toLowerCase().includes(q) || item.jobRole.toLowerCase().includes(q)
          );
        }
        if (status) {
          filtered = filtered.filter((item) => item.status === status);
        }
        if (jobType) {
          filtered = filtered.filter((item) => item.jobType === jobType);
        }
        filtered.sort((a, b) => {
          const diff = new Date(a.applicationDate) - new Date(b.applicationDate);
          return sort === 'oldest' ? diff : -diff;
        });
        setApplications(filtered);
        setError('');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const response = await getApplications(
          {
            search: debouncedSearch,
            status,
            jobType,
            sort,
          },
          { signal }
        );
        setApplications(response.data || []);
      } catch (err) {
        if (isRequestCanceled(err)) return;
        setError(extractErrorMessage(err));
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [previewMode, debouncedSearch, status, jobType, sort]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchApplications(controller.signal);
    return () => controller.abort();
  }, [fetchApplications]);

  const handleClearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatus('');
    setJobType('');
    setSort('newest');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (previewMode) {
      showToast('Deletion is disabled in Development Preview Mode.', 'info');
      setDeleteTarget(null);
      return;
    }

    setIsDeleting(true);
    try {
      await deleteApplication(deleteTarget._id);
      setApplications((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      showToast(`Deleted application for ${deleteTarget.companyName}.`, 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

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
    { key: 'location', label: 'Location' },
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
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="row-actions">
          <Link
            to={`/applications/${row._id}`}
            className="btn btn-ghost btn-icon-only"
            aria-label={`View details for ${row.companyName}`}
            title="View details"
          >
            <Eye size={16} aria-hidden="true" />
          </Link>
          <Link
            to={`/applications/${row._id}/edit`}
            className="btn btn-ghost btn-icon-only"
            aria-label={`Edit ${row.companyName}`}
            title="Edit application"
          >
            <Pencil size={16} aria-hidden="true" />
          </Link>
          <Button
            variant="ghost-danger"
            iconOnly
            aria-label={`Delete ${row.companyName}`}
            title="Delete application"
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 size={16} aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Applications"
        count={`${applications.length} ${applications.length === 1 ? 'result' : 'results'}`}
        actions={
          <Link to="/applications/new" className="btn btn-primary">
            <Plus size={16} aria-hidden="true" />
            <span>Add Application</span>
          </Link>
        }
      />

      <Card>
        <CardBody>
          <ApplicationFilters
            search={search}
            status={status}
            jobType={jobType}
            sort={sort}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
            onJobTypeChange={setJobType}
            onSortChange={setSort}
            onClear={handleClearFilters}
          />
        </CardBody>
      </Card>

      <Card>
        <CardBody flush>
          {loading ? (
            <SkeletonLoader rows={5} height={24} />
          ) : error ? (
            <ErrorState description={error} onRetry={() => fetchApplications()} />
          ) : applications.length === 0 ? (
            hasActiveFilters ? (
              <EmptyState
                icon={FileText}
                title="No matching applications"
                description="Try adjusting your search query or clearing active filters."
                action={
                  <Button variant="secondary" onClick={handleClearFilters}>
                    Clear Filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={FileText}
                title="No applications yet"
                description="Start tracking your job search by adding your first application."
                action={
                  <Link to="/applications/new" className="btn btn-primary">
                    <Plus size={16} aria-hidden="true" />
                    <span>Add Application</span>
                  </Link>
                }
              />
            )
          ) : (
            <ResponsiveTable
              columns={columns}
              data={applications}
              renderMobileCard={(row) => (
                <article className="mobile-app-card">
                  <div className="mobile-app-card-top">
                    <div>
                      <Link
                        to={`/applications/${row._id}`}
                        style={{ fontWeight: 600, color: 'var(--color-primary)' }}
                      >
                        {row.companyName}
                      </Link>
                      <p
                        style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}
                      >
                        {row.jobRole}
                      </p>
                    </div>
                    <StatusBadge status={row.status} />
                  </div>
                  <div className="mobile-app-card-meta">
                    <span>{row.jobType}</span>
                    <span>{row.location}</span>
                    <span>Applied {formatDisplayDate(row.applicationDate)}</span>
                  </div>
                  <div className="mobile-app-card-actions">
                    <Link to={`/applications/${row._id}`} className="btn btn-secondary btn-sm">
                      View
                    </Link>
                    <Link to={`/applications/${row._id}/edit`} className="btn btn-secondary btn-sm">
                      Edit
                    </Link>
                    <Button variant="ghost-danger" size="sm" onClick={() => setDeleteTarget(row)}>
                      Delete
                    </Button>
                  </div>
                </article>
              )}
            />
          )}
        </CardBody>
      </Card>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete your ${deleteTarget.jobRole} application at ${deleteTarget.companyName}?`
            : ''
        }
        confirmLabel="Delete"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
