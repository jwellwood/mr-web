import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../utils/test-helpers/TestWrapper';
import FormModal from '../form-modal/FormModal';

describe('FormModal', () => {
  it('uses the default dismissal behavior and invokes lifecycle callbacks', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const onClose = vi.fn();
    render(
      <TestWrapper>
        <FormModal title="Edit" opener={<button>Open</button>} onOpen={onOpen} onClose={onClose}>
          <div>Form contents</div>
        </FormModal>
      </TestWrapper>
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpen).toHaveBeenCalledOnce();
    expect(screen.getByText('Form contents')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByText('Form contents')).not.toBeInTheDocument());
  });

  it('intercepts a dismissal request but allows the form to close directly', async () => {
    const user = userEvent.setup();
    const onRequestClose = vi.fn();
    const onClose = vi.fn();
    render(
      <TestWrapper>
        <FormModal
          title="Edit"
          opener={<button>Open</button>}
          onRequestClose={onRequestClose}
          onClose={onClose}
        >
          {close => <button onClick={close}>Submit successfully</button>}
        </FormModal>
      </TestWrapper>
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.keyboard('{Escape}');
    expect(onRequestClose).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Submit successfully' }));
    expect(onClose).toHaveBeenCalledOnce();
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Submit successfully' })).not.toBeInTheDocument()
    );
  });
});
