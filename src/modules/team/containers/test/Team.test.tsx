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
import { AUTH_ROLES } from '../../../../constants';
import { alertsReducer, authReducer, setAuth } from '../../../../store';
import { theme } from '../../../../theme';
import { FETCH_PLAYER_PROFILES } from '../../../squad/graphql';
import { FETCH_SEASONS } from '../../../teamseasons/graphql';
import { FETCH_TEAM } from '../../graphql';
import { makeTeam } from '../../test/teamFixtures';
import Team from '../Team';

vi.unmock('@apollo/client/react');

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

const request = { query: FETCH_TEAM, variables: { teamId: 'team-1' } };
const teamMock = { request, result: { data: { team: makeTeam() } }, delay: 100 };
const checklistMocks = [
  {
    request: { query: FETCH_SEASONS, variables: { teamId: 'team-1' } },
    result: { data: { seasons: [] } },
    delay: 100,
  },
  {
    request: { query: FETCH_PLAYER_PROFILES, variables: { teamId: 'team-1' } },
    result: { data: { players: [] } },
    delay: 100,
  },
];

function renderTeam(mocks: ComponentProps<typeof MockedProvider>['mocks'], adminTeamIds: string[]) {
  const store = configureStore({ reducer: { alertsReducer, authReducer } });
  store.dispatch(
    setAuth({ roles: [AUTH_ROLES.USER, AUTH_ROLES.TEAM_ADMIN], teamIds: adminTeamIds })
  );

  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider mocks={mocks}>
          <MemoryRouter initialEntries={['/org/org-1/team/team-1']}>
            <Routes>
              <Route path="/org/:orgId/team/:teamId" element={<Team />} />
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </ThemeProvider>
    </Provider>
  );
}

describe('Team', () => {
  it.each([
    { adminTeamIds: ['team-1'], canEdit: true },
    { adminTeamIds: ['team-2'], canEdit: false },
  ])(
    'shows team details and gates controls by authorization',
    async ({ adminTeamIds, canEdit }) => {
      renderTeam([teamMock, ...checklistMocks], adminTeamIds);

      expect(screen.queryByText('United')).not.toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(await screen.findByText('United')).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      if (canEdit) {
        expect(await screen.findByRole('dialog', { name: 'CHECKLIST.TITLE' })).toBeInTheDocument();
        expect(screen.getByText('CHECKLIST.STEPS.PLAYERS.LABEL')).toBeInTheDocument();
        expect(screen.getByText('CHECKLIST.STEPS.MATCHES.LABEL')).toBeInTheDocument();
        await userEvent.setup().click(screen.getByRole('button', { name: 'BUTTONS.CLOSE' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      }
      expect(screen.getByText('Ground')).toBeInTheDocument();
      expect(screen.getByText('10000')).toBeInTheDocument();
      expect(screen.getByText('Grass')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Organization' })).toHaveAttribute(
        'href',
        '/org/org-1'
      );

      const edit = screen.queryByRole('button', { name: 'PAGES.EDIT_TEAM' });
      const badge = screen.queryByRole('button', { name: 'PAGES.EDIT_TEAM_BADGE' });
      const admin = screen.queryByRole('button', { name: 'HEADERS.ADMIN_USERS' });
      if (canEdit) {
        expect(edit).toBeInTheDocument();
        expect(badge).toBeInTheDocument();
        expect(admin).toBeInTheDocument();
      } else {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(edit).not.toBeInTheDocument();
        expect(badge).not.toBeInTheDocument();
        expect(admin).not.toBeInTheDocument();
      }
    }
  );

  it('shows the query error instead of team content and admin controls', async () => {
    renderTeam([{ request, error: new Error('Team unavailable') }], ['team-1']);

    expect(await screen.findByText('Team unavailable')).toBeInTheDocument();
    expect(screen.queryByText('United')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'PAGES.EDIT_TEAM' })).not.toBeInTheDocument();
  });
});
