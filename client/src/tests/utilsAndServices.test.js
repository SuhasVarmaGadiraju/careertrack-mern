import { describe, expect, it } from 'vitest';
import { formatDisplayDate, toDateInputValue } from '../utils/dateUtils.js';
import { isValidHttpUrl, validateApplicationForm } from '../utils/validation.js';
import {
  extractErrorMessage,
  extractFieldErrors,
  isRequestCanceled,
} from '../services/apiClient.js';

describe('Date Formatting Utilities', () => {
  it('formats UTC date-only ISO strings without local timezone shift', () => {
    expect(formatDisplayDate('2026-12-20T00:00:00.000Z')).toBe('Dec 20, 2026');
    expect(toDateInputValue('2026-12-20T00:00:00.000Z')).toBe('2026-12-20');
  });

  it('handles null and invalid dates safely', () => {
    expect(formatDisplayDate(null)).toBe('—');
    expect(formatDisplayDate('invalid')).toBe('—');
    expect(toDateInputValue('')).toBe('');
  });
});

describe('Application Form Validation', () => {
  const validValues = {
    companyName: 'Frigga Cloud Labs',
    jobRole: 'Software Developer Intern',
    jobType: 'Internship',
    location: 'Remote',
    applicationDate: '2026-12-20',
    status: 'Applied',
    interviewDate: '',
    jobUrl: 'https://example.com/jobs/1',
    notes: 'Notes here',
  };

  it('accepts valid application values', () => {
    expect(validateApplicationForm(validValues)).toEqual({});
  });

  it('rejects missing or whitespace-only required fields and invalid URLs', () => {
    const errors = validateApplicationForm({
      ...validValues,
      companyName: '   ',
      location: '',
      jobUrl: 'ftp://invalid-url.com',
    });

    expect(errors.companyName).toBeDefined();
    expect(errors.location).toBeDefined();
    expect(errors.jobUrl).toBeDefined();
  });

  it('validates HTTP/HTTPS URLs strictly', () => {
    expect(isValidHttpUrl('https://example.com')).toBe(true);
    expect(isValidHttpUrl('http://localhost:3000')).toBe(true);
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
  });
});

describe('API Error Extraction Utilities', () => {
  it('extracts backend validation messages and field errors', () => {
    const axiosError = {
      response: {
        data: {
          message: 'Validation failed',
          errors: [
            { field: 'companyName', message: 'Company name is required' },
            { field: 'jobUrl', message: 'Invalid URL' },
          ],
        },
      },
    };

    expect(extractErrorMessage(axiosError)).toBe('Validation failed');
    expect(extractFieldErrors(axiosError)).toEqual({
      companyName: 'Company name is required',
      jobUrl: 'Invalid URL',
    });
  });

  it('handles network, timeout, and canceled errors', () => {
    expect(extractErrorMessage({ message: 'Network Error' })).toMatch(/Unable to reach/);
    expect(extractErrorMessage({ code: 'ECONNABORTED' })).toMatch(/timed out/);
    expect(isRequestCanceled({ name: 'CanceledError' })).toBe(true);
    expect(isRequestCanceled({ name: 'AbortError' })).toBe(true);
    expect(isRequestCanceled({ code: 'ERR_CANCELED' })).toBe(true);
  });
});
