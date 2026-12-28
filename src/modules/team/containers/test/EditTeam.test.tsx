import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { alertsReducer } from '../../../../store';
import { theme } from '../../../../theme';
import { FETCH_TEAMS_BY_USER } from '../../../profile/graphql';
import { EDIT_TEAM, FETCH_TEAM } from '../../graphql';
import { makeTeam } from '../../test/teamFixtures';
import EditTeam from '../EditTeam';

vi.unmock('@apollo/client/react');

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

const team = makeTeam();
const teamMock = {
  request: { query: FETCH_TEAM, variables: { teamId: 'team-1' } },
  result: { data: { team } },
  delay: 100,
  maxUsageCount: 3,
};
const userTeamsMock = {
  request: { query: FETCH_TEAMS_BY_USER },
  result: { data: { teams: [] } },
};

function renderEditTeam(mocks: ComponentProps<typeof MockedProvider>['mocks']) {
  const store = configureStore({ reducer: { alertsReducer } });
  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider mocks={mocks}>
          <MemoryRouter initialEntries={['/org/org-1/team/team-1']}>
            <Routes>
              <Route path="/org/:orgId/team/:teamId" element={<EditTeam />} />
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </ThemeProvider>
    </Provider>
  );
  return store;
}

function matchTeamVariables(variables: Record<string, unknown>) {
  return (
    variables.teamId === 'team-1' &&
    variables.teamName === 'City' &&
    variables.location === 'London' &&
    variables.country === 'GB' &&
    variables.isActive === true
  );
}

async function editTeamName(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'PAGE.EDIT_TEAM' }));
  expect(screen.getByRole('progressbar')).toBeInTheDocument();
  const name = await screen.findByLabelText(/FORMS\.LABELS\.TEAM_NAME/);
  expect(name).toHaveValue('United');
  await user.clear(name);
  await user.type(name, 'City');
  const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
  await waitFor(() => expect(submit).toBeEnabled());
  await user.click(submit);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('EditTeam', () => {
  it('submits the edited team and closes after success', async () => {
    const user = userEvent.setup();
    const variables = vi.fn(matchTeamVariables);
    const store = renderEditTeam([
      teamMock,
      userTeamsMock,
      {
        request: { query: EDIT_TEAM, variables },
        result: { data: { EDIT_TEAM: { ...team, teamName: 'City' } } },
      },
    ]);

    await editTeamName(user);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(variables).toHaveBeenCalledWith(
      expect.objectContaining({ teamId: 'team-1', teamName: 'City', location: 'London' })
    );
    expect(store.getState().alertsReducer).toEqual({
      text: 'ALERTS.EDIT_TEAM.SUCCESS',
      type: 'success',
    });
  });

  it('keeps edited details open and shows an alert when the mutation fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const store = renderEditTeam([
      teamMock,
      {
        request: { query: EDIT_TEAM, variables: matchTeamVariables },
        error: new Error('Save failed'),
      },
    ]);

    await editTeamName(user);

    await waitFor(() =>
      expect(store.getState().alertsReducer).toEqual({
        text: 'ALERTS.EDIT_TEAM.ERROR',
        type: 'error',
      })
    );
    expect(await screen.findByLabelText(/FORMS\.LABELS\.TEAM_NAME/)).toHaveValue('City');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
