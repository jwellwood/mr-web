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
import { alertsReducer, authReducer, matchesReducer, playersReducer } from '../../../../store';
import { theme } from '../../../../theme';
import { FETCH_ORG, FETCH_ORG_TEAMS } from '../../../organization/graphql';
import { FETCH_TEAMS_BY_USER } from '../../../profile/graphql';
import { ADD_TEAM } from '../../graphql';
import AddTeam from '../AddTeam';

vi.unmock('@apollo/client/react');

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

const orgRequest = { query: FETCH_ORG, variables: { orgId: 'org-1' } };
const orgMock = {
  request: orgRequest,
  delay: 100,
  result: {
    data: {
      org: {
        _id: 'org-1',
        name: 'Organization',
        website: null,
        yearFounded: null,
        city: 'London',
        country: 'GB',
        competitions: [],
        badge: null,
      },
    },
  },
};

function renderAddTeam(mocks: ComponentProps<typeof MockedProvider>['mocks']) {
  const store = configureStore({
    reducer: { alertsReducer, authReducer, matchesReducer, playersReducer },
  });
  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider mocks={mocks}>
          <MemoryRouter initialEntries={['/org/org-1']}>
            <Routes>
              <Route
                path="/org/:orgId"
                element={
                  <>
                    <p>Organization page</p>
                    <AddTeam />
                  </>
                }
              />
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
    variables.orgId === 'org-1' &&
    variables.teamName === 'United' &&
    variables.location === 'London' &&
    variables.country === 'GB' &&
    variables.isActive === true
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AddTeam', () => {
  it('initializes on opening, refreshes the team lists and closes after creation', async () => {
    const user = userEvent.setup();
    const variables = vi.fn(matchTeamVariables);
    const activeTeams = vi.fn(() => ({ data: { teams: [] } }));
    const allTeams = vi.fn(() => ({ data: { teams: [] } }));
    const userTeams = vi.fn(() => ({ data: { teams: [] } }));
    const fetchOrg = vi.fn(() => orgMock.result);
    const store = renderAddTeam([
      { ...orgMock, result: fetchOrg },
      {
        request: { query: ADD_TEAM, variables },
        result: {
          data: { team: { teamName: 'United', location: 'London', country: 'GB', isActive: true } },
        },
      },
      {
        request: { query: FETCH_ORG_TEAMS, variables: { orgId: 'org-1', includeInactive: false } },
        delay: 500,
        result: activeTeams,
      },
      {
        request: { query: FETCH_ORG_TEAMS, variables: { orgId: 'org-1', includeInactive: true } },
        result: allTeams,
      },
      { request: { query: FETCH_TEAMS_BY_USER }, result: userTeams },
    ]);

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/FORM\.LABELS\.TEAM_NAME/)).not.toBeInTheDocument();
    expect(fetchOrg).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'PAGES.ADD_TEAM' }));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByLabelText(/FORM\.LABELS\.TEAM_NAME/)).not.toBeInTheDocument();
    const name = await screen.findByLabelText(/FORM\.LABELS\.TEAM_NAME/);
    expect(screen.getByLabelText(/FORM\.LABELS\.CITY/)).toHaveValue('London');
    expect(screen.getByRole('combobox', { name: 'FORM.LABELS.COUNTRY' })).toHaveTextContent(
      'United Kingdom'
    );

    await user.type(name, 'United');
    const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    await waitFor(() => expect(allTeams).toHaveBeenCalledOnce());
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByText('Organization page')).toBeInTheDocument();
    expect(activeTeams).toHaveBeenCalledOnce();
    expect(allTeams).toHaveBeenCalledOnce();
    expect(userTeams).toHaveBeenCalledOnce();
    expect(fetchOrg).toHaveBeenCalledOnce();
    expect(variables).toHaveBeenCalledWith(
      expect.objectContaining({
        orgId: 'org-1',
        teamName: 'United',
        location: 'London',
        country: 'GB',
        isActive: true,
      })
    );
    expect(store.getState().alertsReducer).toEqual({
      text: 'ALERTS.ADD_TEAM.SUCCESS',
      type: 'success',
    });
  });

  it('preserves the form and shows an alert when the mutation fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const store = renderAddTeam([
      orgMock,
      {
        request: { query: ADD_TEAM, variables: matchTeamVariables },
        error: new Error('Save failed'),
      },
    ]);

    await user.click(screen.getByRole('button', { name: 'PAGES.ADD_TEAM' }));
    await user.type(await screen.findByLabelText(/FORM\.LABELS\.TEAM_NAME/), 'United');
    const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    await waitFor(() =>
      expect(store.getState().alertsReducer).toEqual({
        text: 'ALERTS.ADD_TEAM.ERROR',
        type: 'error',
      })
    );
    expect(await screen.findByDisplayValue('United')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Save failed')).toBeInTheDocument();
  });

  it('shows an organization query error after initialization', async () => {
    const user = userEvent.setup();
    renderAddTeam([{ request: orgRequest, error: new Error('Organization unavailable') }]);

    await user.click(screen.getByRole('button', { name: 'PAGES.ADD_TEAM' }));
    expect(await screen.findByText('Organization unavailable')).toBeInTheDocument();
    expect(screen.getByLabelText(/FORM\.LABELS\.TEAM_NAME/)).toBeInTheDocument();
  });

  it('keeps the form open and shows an error when a list refresh fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const store = renderAddTeam([
      orgMock,
      {
        request: { query: ADD_TEAM, variables: matchTeamVariables },
        result: {
          data: { team: { teamName: 'United', location: 'London', country: 'GB', isActive: true } },
        },
      },
      {
        request: { query: FETCH_ORG_TEAMS, variables: { orgId: 'org-1', includeInactive: false } },
        error: new Error('Refresh failed'),
      },
      {
        request: { query: FETCH_ORG_TEAMS, variables: { orgId: 'org-1', includeInactive: true } },
        result: { data: { teams: [] } },
      },
      { request: { query: FETCH_TEAMS_BY_USER }, result: { data: { teams: [] } } },
    ]);

    await user.click(screen.getByRole('button', { name: 'PAGES.ADD_TEAM' }));
    await user.type(await screen.findByLabelText(/FORM\.LABELS\.TEAM_NAME/), 'United');
    const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    await waitFor(() =>
      expect(store.getState().alertsReducer).toEqual({
        text: 'ALERTS.ADD_TEAM.ERROR',
        type: 'error',
      })
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByDisplayValue('United')).toBeInTheDocument();
  });
});
