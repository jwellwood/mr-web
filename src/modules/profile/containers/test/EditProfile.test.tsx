import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EDIT_PROFILE, FETCH_USER } from '../../graphql';
import EditProfile from '../EditProfile';
import { profileQuery, profileUser, renderProfileComponent } from './profileTestUtils';

vi.unmock('@apollo/client/react');

const editVariables = {
  username: 'newname',
  email: profileUser.email,
  dateOfBirth: profileUser.dateOfBirth,
  nationality: profileUser.nationality,
};

async function openProfile(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /^edit$/i }));
  return screen.findByLabelText(/username/i);
}

async function submitProfile(user: ReturnType<typeof userEvent.setup>) {
  const username = await openProfile(user);
  await user.clear(username);
  await user.type(username, 'newname');
  const submit = screen.getByRole('button', { name: /submit/i });
  await waitFor(() => expect(submit).toBeEnabled());
  await user.click(submit);
}

afterEach(() => vi.restoreAllMocks());

describe('EditProfile modal', () => {
  it('loads the profile on opening and includes the delete action', async () => {
    const user = userEvent.setup();
    renderProfileComponent(<EditProfile />, { mocks: [{ ...profileQuery, delay: 100 }] });

    expect(screen.queryByLabelText(/username/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^edit$/i }));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByLabelText(/username/i)).toHaveValue('jdoe');
    expect(screen.getByLabelText(/email address/i)).toHaveValue(profileUser.email);
    expect(screen.getByTestId('delete-modal-trigger')).toBeInTheDocument();
  });

  it('shows a query error instead of an indefinite loading state', async () => {
    const user = userEvent.setup();
    renderProfileComponent(<EditProfile />, {
      mocks: [{ request: { query: FETCH_USER }, error: new Error('Profile unavailable') }],
    });

    await user.click(screen.getByRole('button', { name: /^edit$/i }));
    expect(await screen.findByText(/profile unavailable/i)).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('saves edited values, refetches the profile and closes without navigating', async () => {
    const user = userEvent.setup();
    const refetch = vi.fn(() => ({ data: { user: { ...profileUser, username: 'newname' } } }));
    const store = renderProfileComponent(<EditProfile />, {
      mocks: [
        profileQuery,
        {
          request: { query: EDIT_PROFILE, variables: editVariables },
          result: { data: { EDIT_USER: { ...editVariables } } },
        },
        { ...profileQuery, result: refetch },
      ],
    });

    await submitProfile(user);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(refetch).toHaveBeenCalledOnce());
    expect(store.getState().alertsReducer.type).toBe('success');
    expect(screen.getByTestId('location')).toHaveTextContent('/profile');
  });

  it('keeps the edited values in the open form when saving fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const store = renderProfileComponent(<EditProfile />, {
      mocks: [
        profileQuery,
        {
          request: { query: EDIT_PROFILE, variables: editVariables },
          error: new Error('Update failed'),
        },
      ],
    });

    await submitProfile(user);

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toHaveValue('newname');
  });
});
