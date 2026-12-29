import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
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

describe('ConfirmDialog Accessibility', () => {
  it('focuses Cancel on open, traps Tab/Shift+Tab, handles Escape, and restores trigger focus', () => {
    function DialogHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open Delete
          </button>
          <ConfirmDialog
            isOpen={open}
            title="Delete Application"
            message="Confirm deletion?"
            confirmLabel="Delete"
            onConfirm={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        </div>
      );
    }

    render(<DialogHarness />);
    const trigger = screen.getByRole('button', { name: 'Open Delete' });
    trigger.focus();
    fireEvent.click(trigger);

    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    const confirmBtn = screen.getByRole('button', { name: 'Delete' });
    expect(cancelBtn).toHaveFocus();

    // Shift+Tab from first button wraps to last button
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(confirmBtn).toHaveFocus();

    // Tab from last button wraps to first button
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(cancelBtn).toHaveFocus();

    // Escape closes dialog and restores focus to trigger
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('prevents Escape/repeated confirmation while loading and uses fallback focus if trigger removed', () => {
    const onCancel = vi.fn();
    function FallbackHarness() {
      const [showTrigger, setShowTrigger] = useState(true);
      const [open, setOpen] = useState(false);
      return (
        <main className="main-content" tabIndex={-1}>
          {showTrigger && (
            <button
              type="button"
              onClick={() => {
                setOpen(true);
              }}
            >
              Remove Row
            </button>
          )}
          <ConfirmDialog
            isOpen={open}
            title="Delete"
            message="Confirm?"
            confirmLabel="Delete"
            loading={false}
            onConfirm={() => {
              setShowTrigger(false);
              setOpen(false);
            }}
            onCancel={onCancel}
          />
        </main>
      );
    }

    const { rerender } = render(
      <ConfirmDialog
        isOpen
        title="Delete"
        message="Confirm?"
        confirmLabel="Delete"
        loading
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();

    rerender(<FallbackHarness />);
    const trigger = screen.getByRole('button', { name: 'Remove Row' });
    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('main')).toHaveFocus();
  });
});
