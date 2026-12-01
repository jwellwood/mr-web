import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { alertsReducer } from '../../../../store';
import { theme } from '../../../../theme';
import { FETCH_TEAMS_BY_USER } from '../../../profile/graphql';
import { DELETE_TEAM } from '../../graphql';
import DeleteTeam from '../DeleteTeam';

vi.unmock('@apollo/client/react');

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

const request = {
  query: DELETE_TEAM,
  variables: { teamId: 'team-1', orgId: 'org-1' },
};
const userTeamsMock = {
  request: { query: FETCH_TEAMS_BY_USER },
  result: { data: { teams: [] } },
};

function renderDeleteTeam(mocks: ComponentProps<typeof MockedProvider>['mocks']) {
  const store = configureStore({ reducer: { alertsReducer } });
  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider mocks={mocks}>
          <MemoryRouter initialEntries={['/org/org-1/team/team-1']}>
            <Routes>
              <Route path="/profile" element={<p>Profile page</p>} />
              <Route path="/org/:orgId/team/:teamId" element={<DeleteTeam />} />
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </ThemeProvider>
    </Provider>
  );
  return store;
}

async function openConfirmation(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { expanded: false }));
  await user.click(screen.getByTestId('delete-modal-trigger'));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
}

describe('DeleteTeam', () => {
  it('does not delete the team when confirmation is cancelled', async () => {
    const user = userEvent.setup();
    const result = vi.fn(() => ({ data: { DELETE_TEAM: { _id: 'team-1' } } }));
    renderDeleteTeam([{ request, result }]);

    await openConfirmation(user);
    await user.click(screen.getByRole('button', { name: 'BUTTONS.CANCEL' }));

    expect(result).not.toHaveBeenCalled();
    expect(screen.queryByText('Profile page')).not.toBeInTheDocument();
  });

  it('deletes the selected team and navigates to the profile after success', async () => {
    const user = userEvent.setup();
    const result = vi.fn(() => ({ data: { DELETE_TEAM: { _id: 'team-1' } } }));
    const store = renderDeleteTeam([{ request, result }, userTeamsMock]);

    await openConfirmation(user);
    await user.click(screen.getByRole('button', { name: 'BUTTONS.DELETE' }));

    expect(await screen.findByText('Profile page')).toBeInTheDocument();
    expect(result).toHaveBeenCalledTimes(1);
    expect(store.getState().alertsReducer).toEqual({
      text: 'ALERTS.DELETE_TEAM.SUCCESS',
      type: 'success',
    });
  });

  it('shows an error and does not navigate when deletion fails', async () => {
    const user = userEvent.setup();
    const store = renderDeleteTeam([{ request, error: new Error('Delete failed') }]);

    await openConfirmation(user);
    await user.click(screen.getByRole('button', { name: 'BUTTONS.DELETE' }));

    await waitFor(() =>
      expect(store.getState().alertsReducer).toEqual({
        text: 'ALERTS.DELETE_TEAM.ERROR',
        type: 'error',
      })
    );
    expect(screen.queryByText('Profile page')).not.toBeInTheDocument();
  });
});
