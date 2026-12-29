import { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createApplication } from '../services/applicationService.js';
import { extractErrorMessage, extractFieldErrors } from '../services/apiClient.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Card, CardBody } from '../components/ui/Card.jsx';
import { ApplicationForm } from '../components/applications/ApplicationForm.jsx';

export function AddApplicationPage() {
  const navigate = useNavigate();
  const { showToast, previewMode } = useOutletContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const handleSubmit = async (payload) => {
    if (previewMode) {
      setServerError(
        'Saving is disabled in Development Preview Mode. Exit Preview Mode to save to MongoDB.'
      );
      return;
    }

    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors({});

    try {
      await createApplication(payload);
      showToast('Application saved successfully.', 'success');
      navigate('/applications');
    } catch (err) {
      setServerError(extractErrorMessage(err));
      setServerFieldErrors(extractFieldErrors(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Add Application"
        actions={
          <Link to="/applications" className="btn btn-secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Applications</span>
          </Link>
        }
      />

      <Card>
        <CardBody>
          <ApplicationForm
            submitLabel="Save Application"
            isSubmitting={isSubmitting}
            serverError={serverError}
            serverFieldErrors={serverFieldErrors}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/applications')}
          />
        </CardBody>
      </Card>
    </>
  );
}
