import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import TestWrapper from '../../../utils/test-helpers/TestWrapper';
import ConfirmationModal from '../confirmation-modal/ConfirmationModal';

describe('ConfirmationModal', () => {
  const defaultProps = {
    title: 'Delete record',
    loading: false,
    onConfirm: vi.fn(),
    btn: <button>Open</button>,
  };

  it('renders the trigger button element', () => {
    render(
      <TestWrapper>
        <ConfirmationModal {...defaultProps} />
      </TestWrapper>
    );
    expect(screen.getByRole('button', { name: /open/i })).toBeInTheDocument();
  });

  it('opens dialog with title when trigger is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <ConfirmationModal {...defaultProps} />
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: /open/i }));
    expect(screen.getByText('Delete record')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /confirm/i })).toBeInTheDocument();
  });

  it('renders optional children inside the dialog', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <ConfirmationModal {...defaultProps}>Are you sure?</ConfirmationModal>
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: /open/i }));
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
  });

  it('calls onConfirm when CONFIRM is clicked', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <ConfirmationModal {...defaultProps} onConfirm={onConfirm} />
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: /open/i }));
    await user.click(screen.getByRole('button', { name: /confirm/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('does not open modal when disabled is true', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <ConfirmationModal {...defaultProps} disabled />
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: /open/i }));
    // Modal should not open
    expect(screen.queryByText('Delete record')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /confirm/i })).not.toBeInTheDocument();
  });

  it('shows spinner instead of children when loading', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <ConfirmationModal {...defaultProps} loading>
          Confirm action
        </ConfirmationModal>
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: /open/i }));
    expect(screen.queryByText('Confirm action')).not.toBeInTheDocument();
  });

  it('supports a controlled dialog without a trigger', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(
      <TestWrapper>
        <ConfirmationModal
          title="Discard draft"
          open
          loading={false}
          onConfirm={vi.fn()}
          onClose={onClose}
        />
      </TestWrapper>
    );
    expect(screen.getByText('Discard draft')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onClose).toHaveBeenCalledOnce();
    rerender(
      <TestWrapper>
        <ConfirmationModal
          title="Discard draft"
          open={false}
          loading={false}
          onConfirm={vi.fn()}
          onClose={onClose}
        />
      </TestWrapper>
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
