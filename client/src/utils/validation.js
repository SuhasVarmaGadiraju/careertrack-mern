import { APPLICATION_STATUSES, JOB_TYPES } from './constants.js';

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidDateInput = (value) => {
  if (!value || !DATE_ONLY_REGEX.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};

export const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Validates application form fields consistently with the backend API contract.
 */
export const validateApplicationForm = (values) => {
  const errors = {};

  const companyName = (values.companyName || '').trim();
  if (!companyName) {
    errors.companyName = 'Company name is required.';
  } else if (companyName.length > 100) {
    errors.companyName = 'Company name cannot exceed 100 characters.';
  }

  const jobRole = (values.jobRole || '').trim();
  if (!jobRole) {
    errors.jobRole = 'Job role is required.';
  } else if (jobRole.length > 100) {
    errors.jobRole = 'Job role cannot exceed 100 characters.';
  }

  if (!JOB_TYPES.includes(values.jobType)) {
    errors.jobType = 'Please select a valid job type.';
  }

  const location = (values.location || '').trim();
  if (!location) {
    errors.location = 'Location is required.';
  } else if (location.length > 100) {
    errors.location = 'Location cannot exceed 100 characters.';
  }

  if (!values.applicationDate) {
    errors.applicationDate = 'Application date is required.';
  } else if (!isValidDateInput(values.applicationDate)) {
    errors.applicationDate = 'Please enter a valid application date.';
  }

  if (values.status && !APPLICATION_STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid application status.';
  }

  if (values.interviewDate && !isValidDateInput(values.interviewDate)) {
    errors.interviewDate = 'Please enter a valid interview date.';
  }

  const jobUrl = (values.jobUrl || '').trim();
  if (jobUrl) {
    if (jobUrl.length > 500) {
      errors.jobUrl = 'Job URL cannot exceed 500 characters.';
    } else if (!isValidHttpUrl(jobUrl)) {
      errors.jobUrl = 'Job URL must start with http:// or https://.';
    }
  }

  const notes = (values.notes || '').trim();
  if (notes.length > 2000) {
    errors.notes = 'Notes cannot exceed 2000 characters.';
  }

  return errors;
};
