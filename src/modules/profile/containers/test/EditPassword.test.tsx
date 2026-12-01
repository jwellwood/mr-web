import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EDIT_PASSWORD } from '../../graphql';
import EditPassword from '../EditPassword';
import { renderProfileComponent } from './profileTestUtils';

vi.unmock('@apollo/client/react');

async function submitPassword(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /edit password/i }));
  await user.type(screen.getByLabelText(/current password/i), 'oldpass');
  await user.type(screen.getByLabelText(/^new password/i), 'newpass');
  await user.type(screen.getByLabelText(/confirm new password/i), 'newpass');
  await user.click(screen.getByRole('button', { name: /submit/i }));
}

afterEach(() => vi.restoreAllMocks());

describe('EditPassword modal', () => {
  it('submits the passwords and closes without navigating on success', async () => {
    const user = userEvent.setup();
    const result = vi.fn(() => ({ data: { EDIT_PASSWORD: { _id: 'user-1' } } }));
    const store = renderProfileComponent(<EditPassword />, {
      mocks: [
        {
          request: {
            query: EDIT_PASSWORD,
            variables: { password: 'oldpass', newPassword: 'newpass' },
          },
          result,
        },
      ],
    });

    expect(screen.queryByLabelText(/current password/i)).not.toBeInTheDocument();
    await submitPassword(user);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(result).toHaveBeenCalledOnce();
    expect(store.getState().alertsReducer.type).toBe('success');
    expect(screen.getByTestId('location')).toHaveTextContent('/profile');
  });

  it('keeps the form open and shows an error when saving fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const store = renderProfileComponent(<EditPassword />, {
      mocks: [
        {
          request: {
            query: EDIT_PASSWORD,
            variables: { password: 'oldpass', newPassword: 'newpass' },
          },
          error: new Error('Incorrect password'),
        },
      ],
    });

    await submitPassword(user);

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(/^new password/i)).toHaveValue('newpass');
    expect(screen.getByTestId('location')).toHaveTextContent('/profile');
  });
});
