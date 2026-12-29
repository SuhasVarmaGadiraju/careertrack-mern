import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES } from '../../utils/constants.js';
import { validateApplicationForm } from '../../utils/validation.js';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import { Textarea } from '../ui/Textarea.jsx';
import { Button } from '../ui/Button.jsx';

const DEFAULT_VALUES = {
  companyName: '',
  jobRole: '',
  jobType: 'Internship',
  location: '',
  applicationDate: new Date().toISOString().slice(0, 10),
  status: 'Applied',
  interviewDate: '',
  jobUrl: '',
  notes: '',
};

export function ApplicationForm({
  initialValues,
  submitLabel = 'Save Application',
  isSubmitting = false,
  serverError = '',
  serverFieldErrors = {},
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({
    ...DEFAULT_VALUES,
    ...initialValues,
  });
  const [errors, setErrors] = useState({});

  const mergedErrors = { ...errors, ...serverFieldErrors };

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateApplicationForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      companyName: values.companyName.trim(),
      jobRole: values.jobRole.trim(),
      jobType: values.jobType,
      location: values.location.trim(),
      applicationDate: values.applicationDate,
      status: values.status,
      interviewDate: values.interviewDate ? values.interviewDate : null,
      jobUrl: values.jobUrl.trim() ? values.jobUrl.trim() : null,
      notes: values.notes.trim(),
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert-banner alert-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="form-grid">
        <Input
          id="companyName"
          label="Company Name"
          required
          maxLength={100}
          placeholder="e.g., Frigga Cloud Labs"
          value={values.companyName}
          onChange={handleChange('companyName')}
          error={mergedErrors.companyName}
        />

        <Input
          id="jobRole"
          label="Job Role"
          required
          maxLength={100}
          placeholder="e.g., Software Developer Intern"
          value={values.jobRole}
          onChange={handleChange('jobRole')}
          error={mergedErrors.jobRole}
        />

        <Select
          id="jobType"
          label="Job Type"
          required
          options={JOB_TYPES}
          value={values.jobType}
          onChange={handleChange('jobType')}
          error={mergedErrors.jobType}
        />

        <Input
          id="location"
          label="Location"
          required
          maxLength={100}
          placeholder="e.g., Remote, Bengaluru"
          value={values.location}
          onChange={handleChange('location')}
          error={mergedErrors.location}
        />

        <Input
          id="applicationDate"
          label="Application Date"
          type="date"
          required
          value={values.applicationDate}
          onChange={handleChange('applicationDate')}
          error={mergedErrors.applicationDate}
        />

        <Select
          id="status"
          label="Application Status"
          options={APPLICATION_STATUSES}
          value={values.status}
          onChange={handleChange('status')}
          error={mergedErrors.status}
        />

        <Input
          id="interviewDate"
          label="Interview Date"
          type="date"
          hint="Optional. Leave blank if not scheduled."
          value={values.interviewDate}
          onChange={handleChange('interviewDate')}
          error={mergedErrors.interviewDate}
        />

        <Input
          id="jobUrl"
          label="Job Posting URL"
          type="url"
          maxLength={500}
          placeholder="https://example.com/jobs/role"
          hint="Optional. Must start with http:// or https://."
          value={values.jobUrl}
          onChange={handleChange('jobUrl')}
          error={mergedErrors.jobUrl}
        />

        <Textarea
          id="notes"
          label="Notes"
          maxLength={2000}
          className="form-field-full"
          placeholder="Preparation topics, recruiter contacts, or interview feedback..."
          value={values.notes}
          onChange={handleChange('notes')}
          error={mergedErrors.notes}
        />
      </div>

      <div className="form-actions">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
