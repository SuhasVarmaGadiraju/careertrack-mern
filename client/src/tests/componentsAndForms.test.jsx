import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { ApplicationForm } from '../components/applications/ApplicationForm.jsx';
import { APPLICATION_STATUSES } from '../utils/constants.js';

afterEach(() => {
  cleanup();
});

describe('UI State & Status Components', () => {
  it('renders all 5 application statuses consistently', () => {
    render(
      <div>
        {APPLICATION_STATUSES.map((status) => (
          <StatusBadge key={status} status={status} />
        ))}
      </div>
    );

    for (const status of APPLICATION_STATUSES) {
      expect(screen.getByText(status)).toBeInTheDocument();
    }
  });

  it('renders LoadingSpinner, EmptyState, and ErrorState with retry action', () => {
    const onRetry = vi.fn();
    render(
      <div>
        <LoadingSpinner label="Loading applications..." />
        <EmptyState title="No applications yet" description="Add your first item." />
        <ErrorState description="Server offline" onRetry={onRetry} />
      </div>
    );

    expect(screen.getByText('Loading applications...')).toBeInTheDocument();
    expect(screen.getByText('No applications yet')).toBeInTheDocument();
    expect(screen.getByText('Server offline')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('ApplicationForm Component', () => {
  it('shows accessible validation errors and blocks submission when required fields are empty', () => {
    const onSubmit = vi.fn();
    render(
      <ApplicationForm
        initialValues={{ companyName: '', jobRole: '', location: '' }}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save Application' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Company name is required.')).toBeInTheDocument();
    expect(screen.getByText('Job role is required.')).toBeInTheDocument();
    expect(screen.getByText('Location is required.')).toBeInTheDocument();
  });

  it('submits sanitized payload when valid', () => {
    const onSubmit = vi.fn();
    render(<ApplicationForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Company Name/i), {
      target: { value: '  Frigga Cloud Labs  ' },
    });
    fireEvent.change(screen.getByLabelText(/Job Role/i), {
      target: { value: 'Software Developer Intern' },
    });
    fireEvent.change(screen.getByLabelText(/Location/i), {
      target: { value: 'Remote' },
    });
    fireEvent.change(screen.getByLabelText(/Application Date/i), {
      target: { value: '2026-12-20' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save Application' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        companyName: 'Frigga Cloud Labs',
        jobRole: 'Software Developer Intern',
        jobType: 'Internship',
        location: 'Remote',
        applicationDate: '2026-12-20',
        status: 'Applied',
        interviewDate: null,
        jobUrl: null,
      })
    );
  });

  it('displays serverError and preserves entered values on failed submission', () => {
    render(
      <ApplicationForm
        initialValues={{ companyName: 'Test Co', jobRole: 'Intern', location: 'Remote' }}
        serverError="Unable to reach the CareerTrack API server."
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByText('Unable to reach the CareerTrack API server.')).toBeInTheDocument();
    expect(screen.getByLabelText(/Company Name/i)).toHaveValue('Test Co');
  });
});
