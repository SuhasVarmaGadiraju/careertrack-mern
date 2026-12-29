import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getApplicationById, updateApplication } from '../services/applicationService.js';
import {
  extractErrorMessage,
  extractFieldErrors,
  isRequestCanceled,
} from '../services/apiClient.js';
import { PREVIEW_APPLICATIONS } from '../services/previewFixtures.js';
import { toDateInputValue } from '../utils/dateUtils.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card, CardBody } from '../components/ui/Card.jsx';
import { SkeletonLoader } from '../components/ui/SkeletonLoader.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { ApplicationForm } from '../components/applications/ApplicationForm.jsx';

export function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast, previewMode } = useOutletContext();

  const [initialFormValues, setInitialFormValues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const fetchApplication = useCallback(
    async (signal) => {
      if (previewMode) {
        const found = PREVIEW_APPLICATIONS.find((item) => item._id === id);
        if (found) {
          setInitialFormValues({
            companyName: found.companyName,
            jobRole: found.jobRole,
            jobType: found.jobType,
            location: found.location,
            applicationDate: toDateInputValue(found.applicationDate),
            status: found.status,
            interviewDate: toDateInputValue(found.interviewDate),
            jobUrl: found.jobUrl || '',
            notes: found.notes || '',
          });
          setLoadError('');
        } else {
          setLoadError('Preview application not found.');
        }
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError('');
      try {
        const response = await getApplicationById(id, { signal });
        const app = response.data;
        setInitialFormValues({
          companyName: app.companyName || '',
          jobRole: app.jobRole || '',
          jobType: app.jobType || 'Internship',
          location: app.location || '',
          applicationDate: toDateInputValue(app.applicationDate),
          status: app.status || 'Applied',
          interviewDate: toDateInputValue(app.interviewDate),
          jobUrl: app.jobUrl || '',
          notes: app.notes || '',
        });
      } catch (err) {
        if (isRequestCanceled(err)) return;
        setLoadError(extractErrorMessage(err));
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
    fetchApplication(controller.signal);
    return () => controller.abort();
  }, [fetchApplication]);

  const handleSubmit = async (payload) => {
    if (previewMode) {
      setServerError(
        'Updating is disabled in Development Preview Mode. Exit Preview Mode to save to MongoDB.'
      );
      return;
    }

    // Build partial PATCH payload with only changed fields
    const patchPayload = {};
    for (const [key, nextVal] of Object.entries(payload)) {
      const prevRaw = initialFormValues[key];
      const normalizedPrev =
        key === 'interviewDate' || key === 'jobUrl' ? (prevRaw ? prevRaw : null) : prevRaw;

      if (nextVal !== normalizedPrev) {
        patchPayload[key] = nextVal;
      }
    }

    if (Object.keys(patchPayload).length === 0) {
      navigate(`/applications/${id}`);
      return;
    }

    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors({});

    try {
      await updateApplication(id, patchPayload);
      showToast('Application updated successfully.', 'success');
      navigate(`/applications/${id}`);
    } catch (err) {
      setServerError(extractErrorMessage(err));
      setServerFieldErrors(extractFieldErrors(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <SkeletonLoader rows={6} height={24} />
      </Card>
    );
  }

  if (loadError || !initialFormValues) {
    return (
      <Card>
        <ErrorState
          title="Unable to load application"
          description={loadError || 'Application not found.'}
          onRetry={() => fetchApplication()}
        />
      </Card>
    );
  }

  return (
    <>
      <PageHeader
        title="Edit Application"
        subtitle={`${initialFormValues.companyName} — ${initialFormValues.jobRole}`}
        actions={
          <Link to={`/applications/${id}`} className="btn btn-secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Details</span>
          </Link>
        }
      />

      <Card>
        <CardBody>
          <ApplicationForm
            initialValues={initialFormValues}
            submitLabel="Save Changes"
            isSubmitting={isSubmitting}
            serverError={serverError}
            serverFieldErrors={serverFieldErrors}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`/applications/${id}`)}
          />
        </CardBody>
      </Card>
    </>
  );
}
