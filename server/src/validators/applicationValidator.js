import mongoose from 'mongoose';
import { APPLICATION_STATUSES, JOB_TYPES } from '../models/Application.js';
import { parseStrictDate } from '../utils/dateUtils.js';

export const ALLOWED_APPLICATION_FIELDS = [
  'companyName',
  'jobRole',
  'jobType',
  'location',
  'applicationDate',
  'status',
  'interviewDate',
  'jobUrl',
  'notes',
];

const ALLOWED_QUERY_PARAMS = ['search', 'status', 'jobType', 'sort'];
const ALLOWED_SORT_VALUES = ['newest', 'oldest'];
const MAX_SEARCH_LENGTH = 100;
const MAX_URL_LENGTH = 500;

const isPlainObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isValidObjectId = (id) =>
  typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id);

const validateRequiredString = (value, field, label, maxLength, errors) => {
  if (value === undefined || value === null) {
    errors.push({ field, message: `${label} is required` });
    return undefined;
  }
  if (typeof value !== 'string') {
    errors.push({ field, message: `${label} must be a string` });
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    errors.push({ field, message: `${label} cannot be empty` });
    return undefined;
  }
  if (trimmed.length > maxLength) {
    errors.push({ field, message: `${label} cannot exceed ${maxLength} characters` });
    return undefined;
  }
  return trimmed;
};

const validateEnum = (value, field, label, allowedValues, errors) => {
  if (typeof value !== 'string' || !allowedValues.includes(value)) {
    errors.push({
      field,
      message: `${label} must be one of: ${allowedValues.join(', ')}`,
    });
    return undefined;
  }
  return value;
};

const validateOptionalDate = (value, field, label, errors) => {
  if (value === null || value === '') {
    return null;
  }
  const parsed = parseStrictDate(value);
  if (!parsed) {
    errors.push({
      field,
      message: `${label} must be a valid ISO date string (YYYY-MM-DD or ISO 8601) or null`,
    });
    return undefined;
  }
  return parsed;
};

const validateOptionalUrl = (value, errors) => {
  if (value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    errors.push({ field: 'jobUrl', message: 'Job URL must be a string or null' });
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed === '') {
    return null;
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    errors.push({
      field: 'jobUrl',
      message: `Job URL cannot exceed ${MAX_URL_LENGTH} characters`,
    });
    return undefined;
  }
  if (!isValidHttpUrl(trimmed)) {
    errors.push({ field: 'jobUrl', message: 'Job URL must be a valid HTTP or HTTPS URL' });
    return undefined;
  }
  return trimmed;
};

const validateOptionalNotes = (value, errors) => {
  if (value === null || value === '') {
    return '';
  }
  if (typeof value !== 'string') {
    errors.push({ field: 'notes', message: 'Notes must be a string or null' });
    return undefined;
  }
  const trimmed = value.trim();
  if (trimmed.length > 2000) {
    errors.push({ field: 'notes', message: 'Notes cannot exceed 2000 characters' });
    return undefined;
  }
  return trimmed;
};

const checkUnexpectedFields = (body, errors) => {
  const unexpected = Object.keys(body).filter((key) => !ALLOWED_APPLICATION_FIELDS.includes(key));
  for (const field of unexpected) {
    errors.push({ field, message: `Unsupported field: ${field}` });
  }
};

/**
 * Validates and sanitizes payload for POST /api/applications.
 */
export const validateCreateApplication = (body) => {
  const errors = [];
  if (!isPlainObject(body)) {
    return {
      errors: [{ field: 'body', message: 'Request body must be a JSON object' }],
      sanitizedData: null,
    };
  }

  checkUnexpectedFields(body, errors);

  const sanitizedData = {};

  sanitizedData.companyName = validateRequiredString(
    body.companyName,
    'companyName',
    'Company name',
    100,
    errors
  );
  sanitizedData.jobRole = validateRequiredString(body.jobRole, 'jobRole', 'Job role', 100, errors);
  sanitizedData.location = validateRequiredString(
    body.location,
    'location',
    'Location',
    100,
    errors
  );

  if (body.jobType === undefined || body.jobType === null) {
    errors.push({ field: 'jobType', message: 'Job type is required' });
  } else {
    sanitizedData.jobType = validateEnum(body.jobType, 'jobType', 'Job type', JOB_TYPES, errors);
  }

  if (body.applicationDate === undefined || body.applicationDate === null) {
    errors.push({ field: 'applicationDate', message: 'Application date is required' });
  } else {
    const parsedDate = parseStrictDate(body.applicationDate);
    if (!parsedDate) {
      errors.push({
        field: 'applicationDate',
        message: 'Application date must be a valid ISO date string (YYYY-MM-DD or ISO 8601)',
      });
    } else {
      sanitizedData.applicationDate = parsedDate;
    }
  }

  if (body.status !== undefined) {
    sanitizedData.status = validateEnum(
      body.status,
      'status',
      'Status',
      APPLICATION_STATUSES,
      errors
    );
  }

  if (body.interviewDate !== undefined) {
    sanitizedData.interviewDate = validateOptionalDate(
      body.interviewDate,
      'interviewDate',
      'Interview date',
      errors
    );
  }

  if (body.jobUrl !== undefined) {
    sanitizedData.jobUrl = validateOptionalUrl(body.jobUrl, errors);
  }

  if (body.notes !== undefined) {
    sanitizedData.notes = validateOptionalNotes(body.notes, errors);
  }

  return { errors, sanitizedData };
};

/**
 * Validates and sanitizes partial payload for PATCH /api/applications/:id.
 */
export const validateUpdateApplication = (body) => {
  const errors = [];
  if (!isPlainObject(body)) {
    return {
      errors: [{ field: 'body', message: 'Request body must be a JSON object' }],
      sanitizedData: null,
    };
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    return {
      errors: [{ field: 'body', message: 'Update request cannot be empty' }],
      sanitizedData: null,
    };
  }

  checkUnexpectedFields(body, errors);

  const sanitizedData = {};

  if ('companyName' in body) {
    sanitizedData.companyName = validateRequiredString(
      body.companyName,
      'companyName',
      'Company name',
      100,
      errors
    );
  }
  if ('jobRole' in body) {
    sanitizedData.jobRole = validateRequiredString(
      body.jobRole,
      'jobRole',
      'Job role',
      100,
      errors
    );
  }
  if ('location' in body) {
    sanitizedData.location = validateRequiredString(
      body.location,
      'location',
      'Location',
      100,
      errors
    );
  }
  if ('jobType' in body) {
    sanitizedData.jobType = validateEnum(body.jobType, 'jobType', 'Job type', JOB_TYPES, errors);
  }
  if ('status' in body) {
    sanitizedData.status = validateEnum(
      body.status,
      'status',
      'Status',
      APPLICATION_STATUSES,
      errors
    );
  }
  if ('applicationDate' in body) {
    const parsedDate = parseStrictDate(body.applicationDate);
    if (!parsedDate) {
      errors.push({
        field: 'applicationDate',
        message: 'Application date must be a valid ISO date string (YYYY-MM-DD or ISO 8601)',
      });
    } else {
      sanitizedData.applicationDate = parsedDate;
    }
  }
  if ('interviewDate' in body) {
    sanitizedData.interviewDate = validateOptionalDate(
      body.interviewDate,
      'interviewDate',
      'Interview date',
      errors
    );
  }
  if ('jobUrl' in body) {
    sanitizedData.jobUrl = validateOptionalUrl(body.jobUrl, errors);
  }
  if ('notes' in body) {
    sanitizedData.notes = validateOptionalNotes(body.notes, errors);
  }

  return { errors, sanitizedData };
};

/**
 * Validates and sanitizes query parameters for GET /api/applications.
 */
export const validateApplicationQuery = (query) => {
  const errors = [];
  const sanitizedQuery = {
    sort: 'newest',
  };

  if (!isPlainObject(query)) {
    return {
      errors: [{ field: 'query', message: 'Invalid query parameters' }],
      sanitizedQuery,
    };
  }

  const unexpected = Object.keys(query).filter((key) => !ALLOWED_QUERY_PARAMS.includes(key));
  for (const field of unexpected) {
    errors.push({ field, message: `Unsupported query parameter: ${field}` });
  }

  if (query.search !== undefined) {
    if (typeof query.search !== 'string') {
      errors.push({ field: 'search', message: 'Search query must be a string' });
    } else {
      const trimmed = query.search.trim();
      if (trimmed.length > MAX_SEARCH_LENGTH) {
        errors.push({
          field: 'search',
          message: `Search query cannot exceed ${MAX_SEARCH_LENGTH} characters`,
        });
      } else if (trimmed.length > 0) {
        sanitizedQuery.search = trimmed;
      }
    }
  }

  if (query.status !== undefined && query.status !== '') {
    sanitizedQuery.status = validateEnum(
      query.status,
      'status',
      'Status filter',
      APPLICATION_STATUSES,
      errors
    );
  }

  if (query.jobType !== undefined && query.jobType !== '') {
    sanitizedQuery.jobType = validateEnum(
      query.jobType,
      'jobType',
      'Job type filter',
      JOB_TYPES,
      errors
    );
  }

  if (query.sort !== undefined && query.sort !== '') {
    sanitizedQuery.sort = validateEnum(query.sort, 'sort', 'Sort', ALLOWED_SORT_VALUES, errors);
  }

  return { errors, sanitizedQuery };
};
