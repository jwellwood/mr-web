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
import { FETCH_ORG } from '../../../organization/graphql';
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
          <MemoryRouter initialEntries={['/org/org-1', '/org/org-1/add_team']} initialIndex={1}>
            <Routes>
              <Route path="/org/:orgId" element={<p>Previous page</p>} />
              <Route path="/org/:orgId/add_team" element={<AddTeam />} />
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
  it('initializes the form from the organization and navigates after a successful mutation', async () => {
    const user = userEvent.setup();
    const variables = vi.fn(matchTeamVariables);
    const store = renderAddTeam([
      orgMock,
      {
        request: { query: ADD_TEAM, variables },
        result: {
          data: { team: { teamName: 'United', location: 'London', country: 'GB', isActive: true } },
        },
      },
    ]);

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

    expect(await screen.findByText('Previous page')).toBeInTheDocument();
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
    expect(screen.queryByText('Previous page')).not.toBeInTheDocument();
  });

  it('shows an organization query error after initialization', async () => {
    renderAddTeam([{ request: orgRequest, error: new Error('Organization unavailable') }]);

    expect(await screen.findByText('Organization unavailable')).toBeInTheDocument();
    expect(screen.getByLabelText(/FORM\.LABELS\.TEAM_NAME/)).toBeInTheDocument();
  });
});
