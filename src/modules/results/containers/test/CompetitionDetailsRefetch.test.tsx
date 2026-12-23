import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { clearAlert, resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import {
  EDIT_COMPETITION,
  FETCH_COMPETITION,
  FETCH_COMPETITIONS,
} from '../../../competitions/graphql';
import { FETCH_ORG } from '../../../organization/graphql';
import { FETCH_ORG_SEASON, FETCH_ORG_SEASONS } from '../../../seasons/graphql';
import Competitions from '../Competitions';

vi.unmock('@apollo/client/react');
vi.mock('../ResultsWrapper', () => ({ default: () => <div>Matches content</div> }));

const competition = {
  __typename: 'Competition',
  _id: 'competition-1',
  name: 'League',
  competitionType: 'League',
  playersPerTeam: 11,
  matchMinutes: 90,
  isActive: true,
  winners: [],
};
const updated = { ...competition, name: 'Updated League' };

function orgData(comp: typeof competition) {
  return {
    __typename: 'Organization',
    _id: 'org-1',
    name: 'Organization',
    yearFounded: null,
    city: null,
    country: null,
    badge: { __typename: 'UploadedImage', url: null, public_id: null },
    competitions: [comp],
  };
}

function seasonData(comp: typeof competition) {
  return {
    __typename: 'OrgSeason',
    _id: 'season-1',
    name: 'Season',
    yearStarted: 2025,
    yearEnded: 2026,
    isCurrent: true,
    comment: null,
    teamIds: [],
    competitionConfigs: [
      {
        __typename: 'CompetitionConfig',
        competitionId: { __typename: 'Competition', _id: comp._id, name: comp.name },
        type: 'League',
        rounds: 2,
        relegationPositions: [],
        promotionPositions: [],
        splitIndexes: [],
        priority: 1,
        tiebreaker: 'GOAL_DIFFERENCE',
        teams: [],
      },
    ],
  };
}

afterEach(() => {
  cleanup();
  store.dispatch(resetAuth());
  store.dispatch(clearAlert());
  vi.restoreAllMocks();
});

it.each([false, true])(
  'keeps the editor open during the configured season refresh (fails: %s)',
  async refreshFails => {
    const user = userEvent.setup();
    if (refreshFails) vi.spyOn(console, 'error').mockImplementation(() => {});
    const fastRefresh = vi.fn(() => ({ data: { org: orgData(updated) } }));
    const slowRefresh = vi.fn(() => ({ data: { orgSeason: seasonData(updated) } }));
    store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds: ['org-1'] }));
    render(
      <TestWrapper>
        <MockedProvider
          mocks={[
            {
              request: { query: FETCH_ORG_SEASONS, variables: { orgId: 'org-1' } },
              result: { data: { orgSeasons: [seasonData(competition)] } },
            },
            {
              request: { query: FETCH_COMPETITIONS, variables: { orgId: 'org-1' } },
              result: { data: { org: orgData(competition) } },
            },
            {
              request: {
                query: FETCH_ORG_SEASON,
                variables: { orgId: 'org-1', seasonId: 'default' },
              },
              result: { data: { orgSeason: seasonData(competition) } },
            },
            {
              request: { query: FETCH_COMPETITION, variables: { compId: 'competition-1' } },
              result: { data: { competition } },
            },
            {
              request: {
                query: EDIT_COMPETITION,
                variables: {
                  compId: 'competition-1',
                  orgId: 'org-1',
                  name: 'Updated League',
                  competitionType: 'League',
                  matchMinutes: 90,
                  playersPerTeam: 11,
                  isActive: true,
                },
              },
              result: { data: { EDIT_COMPETITION: updated } },
            },
            {
              request: { query: FETCH_COMPETITION, variables: { compId: 'competition-1' } },
              result: { data: { competition: updated } },
            },
            {
              request: { query: FETCH_COMPETITIONS, variables: { orgId: 'org-1' } },
              result: { data: { org: orgData(updated) } },
            },
            { request: { query: FETCH_ORG, variables: { orgId: 'org-1' } }, result: fastRefresh },
            {
              request: {
                query: FETCH_ORG_SEASON,
                variables: { orgId: 'org-1', seasonId: 'default' },
              },
              delay: 600,
              ...(refreshFails
                ? { error: new Error('Season refresh failed') }
                : { result: slowRefresh }),
            },
          ]}
        >
          <MemoryRouter initialEntries={['/org/org-1']}>
            <Routes>
              <Route path="/org/:orgId" element={<Competitions />} />
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </TestWrapper>
    );

    await user.click(await screen.findByRole('tab', { name: 'Details' }));
    await user.click(await screen.findByRole('button', { name: /edit competition/i }));
    const name = await screen.findByRole('textbox', { name: /name/i });
    await user.clear(name);
    await user.type(name, 'Updated League');
    await user.click(screen.getByRole('button', { name: 'SUBMIT' }));

    await waitFor(() => expect(fastRefresh).toHaveBeenCalledOnce());
    expect(slowRefresh).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    if (refreshFails) {
      await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /name/i })).toHaveValue('Updated League');
    } else {
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(slowRefresh).toHaveBeenCalledOnce();
      expect(await screen.findByRole('tab', { name: 'Updated League' })).toBeInTheDocument();
      expect(store.getState().alertsReducer.type).toBe('success');
    }
  }
);
