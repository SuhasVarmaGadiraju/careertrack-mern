import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { deleteApplication, getApplicationById } from '../services/applicationService.js';
import { extractErrorMessage, isRequestCanceled } from '../services/apiClient.js';
import { PREVIEW_APPLICATIONS } from '../services/previewFixtures.js';
import { formatDateTime, formatDisplayDate } from '../utils/dateUtils.js';
import { isValidHttpUrl } from '../utils/validation.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card, CardBody, CardHeader, CardTitle } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { SkeletonLoader } from '../components/ui/SkeletonLoader.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';

export function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast, previewMode } = useOutletContext();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDetails = useCallback(
    async (signal) => {
      if (previewMode) {
        const found = PREVIEW_APPLICATIONS.find((item) => item._id === id);
        if (found) {
          setApplication(found);
          setError('');
        } else {
          setError('Preview application not found.');
        }
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const response = await getApplicationById(id, { signal });
        setApplication(response.data);
      } catch (err) {
        if (isRequestCanceled(err)) return;
        setError(extractErrorMessage(err));
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [id, previewMode]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchDetails(controller.signal);
    return () => controller.abort();
  }, [fetchDetails]);

  const handleDelete = async () => {
    if (previewMode) {
      showToast('Deletion is disabled in Development Preview Mode.', 'info');
      setIsConfirmOpen(false);
      return;
    }

    setIsDeleting(true);
    try {
      await deleteApplication(id);
      showToast('Application deleted successfully.', 'success');
      navigate('/applications');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
      setIsConfirmOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <SkeletonLoader rows={6} height={22} />
      </Card>
    );
  }

  if (error || !application) {
    return (
      <Card>
        <ErrorState
          title="Application unavailable"
          description={error || 'The requested application could not be found.'}
          onRetry={() => fetchDetails()}
        />
      </Card>
    );
  }

  return (
    <>
      <PageHeader
        title={application.companyName}
        subtitle={application.jobRole}
        actions={
          <>
            <Link to="/applications" className="btn btn-secondary">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Applications</span>
            </Link>
            <Link to={`/applications/${application._id}/edit`} className="btn btn-primary">
              <Pencil size={16} aria-hidden="true" />
              <span>Edit Application</span>
            </Link>
            <Button variant="danger" onClick={() => setIsConfirmOpen(true)}>
              <Trash2 size={16} aria-hidden="true" />
              <span>Delete</span>
            </Button>
          </>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Application Overview</CardTitle>
          <StatusBadge status={application.status} />
        </CardHeader>
        <CardBody>
          <div className="details-grid">
            <div>
              <p className="detail-item-label">Company Name</p>
              <p className="detail-item-value">{application.companyName}</p>
            </div>
            <div>
              <p className="detail-item-label">Job Role</p>
              <p className="detail-item-value">{application.jobRole}</p>
            </div>
            <div>
              <p className="detail-item-label">Job Type</p>
              <p className="detail-item-value">{application.jobType}</p>
            </div>
            <div>
              <p className="detail-item-label">Location</p>
              <p className="detail-item-value">{application.location}</p>
            </div>
            <div>
              <p className="detail-item-label">Application Date</p>
              <p className="detail-item-value">{formatDisplayDate(application.applicationDate)}</p>
            </div>

            {application.interviewDate && (
              <div>
                <p className="detail-item-label">Interview Date</p>
                <p className="detail-item-value">{formatDisplayDate(application.interviewDate)}</p>
              </div>
            )}

            {application.jobUrl && isValidHttpUrl(application.jobUrl) && (
              <div style={{ gridColumn: '1 / -1' }}>
                <p className="detail-item-label">Job Posting URL</p>
                <a
                  href={application.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="external-link detail-item-value"
                >
                  <span>{application.jobUrl}</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            )}

            {application.notes && (
              <div style={{ gridColumn: '1 / -1' }}>
                <p className="detail-item-label">Notes</p>
                <p className="detail-item-value" style={{ whiteSpace: 'pre-wrap' }}>
                  {application.notes}
                </p>
              </div>
            )}

            <div>
              <p className="detail-item-label">Created</p>
              <p className="detail-item-value">{formatDateTime(application.createdAt)}</p>
            </div>
            <div>
              <p className="detail-item-label">Last Updated</p>
              <p className="detail-item-value">{formatDateTime(application.updatedAt)}</p>
            </div>
          </div>
        </CardBody>
      </Card>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Delete Application"
        message={`Are you sure you want to permanently delete your ${application.jobRole} application at ${application.companyName}?`}
        confirmLabel="Delete"
        loading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}
