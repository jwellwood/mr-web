import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom';
import TestWrapper from '../../../utils/test-helpers/TestWrapper';
import PresentationModal from '../presentation-modal/PresentationModal';

describe('PresentationModal', () => {
  it('renders the buttonElement trigger', () => {
    render(
      <TestWrapper>
        <PresentationModal buttonElement={<span>View Details</span>}>
          <div>Modal content</div>
        </PresentationModal>
      </TestWrapper>
    );
    expect(screen.getByText('View Details')).toBeInTheDocument();
  });

  it('opens dialog with children when trigger is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <PresentationModal buttonElement={<span>Open</span>}>
          <div>Presentation content</div>
        </PresentationModal>
      </TestWrapper>
    );

    await user.click(screen.getByRole('button'));
    expect(screen.getByText('Presentation content')).toBeInTheDocument();
  });

  it('renders title in dialog when provided', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <PresentationModal buttonElement={<span>Open</span>} title="Match Details">
          <div>Content</div>
        </PresentationModal>
      </TestWrapper>
    );

    await user.click(screen.getByRole('button'));
    expect(screen.getByText('Match Details')).toBeInTheDocument();
  });

  it('does not render dialog title when no title prop given', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <PresentationModal buttonElement={<span>Open</span>}>
          <div>Content</div>
        </PresentationModal>
      </TestWrapper>
    );

    await user.click(screen.getByRole('button'));
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('closes dialog when Close is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <PresentationModal buttonElement={<span>Open</span>} title="Details">
          <div>Content</div>
        </PresentationModal>
      </TestWrapper>
    );

    await user.click(screen.getByRole('button'));
    expect(screen.getByText('Details')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close/i }));
    expect(screen.queryByText('Details')).not.toBeVisible();
  });

  it('opens with the keyboard and lets content close the dialog', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <PresentationModal buttonElement={<span>Open</span>} title="Details">
          {close => <button onClick={close}>Done</button>}
        </PresentationModal>
      </TestWrapper>
    );

    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Details')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('supports a controlled dialog without a trigger', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(
      <TestWrapper>
        <PresentationModal open title="Details" onClose={onClose}>
          Content
        </PresentationModal>
      </TestWrapper>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close/i }));
    expect(onClose).toHaveBeenCalledOnce();
    rerender(
      <TestWrapper>
        <PresentationModal open={false} title="Details" onClose={onClose}>
          Content
        </PresentationModal>
      </TestWrapper>
    );
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
