import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { clearAlert, resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_COMPETITION, FETCH_COMPETITIONS } from '../../../competitions/graphql';
import OrgSeason from '../../../seasons/containers/OrgSeason';
import {
  FETCH_ORG_SEASON,
  FETCH_ORG_SEASONS,
  UPDATE_COMPETITION_CONFIGS,
} from '../../../seasons/graphql';
import { FETCH_LEAGUE_TABLES } from '../../../tables/graphql';
import Competitions from '../Competitions';

vi.unmock('@apollo/client/react');
vi.mock('../ResultsWrapper', () => ({ default: () => <div>Matches content</div> }));

const competitions = [
  {
    __typename: 'Competition',
    _id: 'league-a',
    name: 'League A',
    competitionType: 'League',
    playersPerTeam: 11,
    matchMinutes: 90,
    isActive: true,
    winners: [],
  },
  {
    __typename: 'Competition',
    _id: 'league-b',
    name: 'League B',
    competitionType: 'League',
    playersPerTeam: 11,
    matchMinutes: 90,
    isActive: true,
    winners: [],
  },
];

function seasonData(priority = 2) {
  return {
    __typename: 'OrgSeason',
    _id: 'season-1',
    name: '2025/26',
    yearStarted: 2025,
    yearEnded: 2026,
    isCurrent: true,
    comment: null,
    teamIds: [{ __typename: 'Team', _id: 'team-1', teamName: 'Team One' }],
    competitionConfigs: competitions.map((comp, index) => ({
      __typename: 'CompetitionConfig',
      competitionId: { __typename: 'Competition', _id: comp._id, name: comp.name },
      type: 'League',
      rounds: index === 0 ? 2 : 3,
      relegationPositions: [],
      promotionPositions: [],
      splitIndexes: [],
      priority: index === 0 ? priority : 1,
      tiebreaker: 'GOAL_DIFFERENCE',
      teams: [
        {
          __typename: 'CompetitionTeam',
          teamId: { __typename: 'Team', _id: 'team-1', teamName: 'Team One' },
          startingPoints: 0,
        },
      ],
    })),
  };
}

function renderCompetitions(
  isAdmin: boolean,
  seasonQueryId: string,
  extraMocks: React.ComponentProps<typeof MockedProvider>['mocks'] = [],
  fullSeasonPage = false
) {
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds: isAdmin ? ['org-1'] : [] }));
  const mocks: React.ComponentProps<typeof MockedProvider>['mocks'] = [
    {
      request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org-1', seasonId: seasonQueryId } },
      result: { data: { orgSeason: seasonData() } },
    },
    {
      request: { query: FETCH_COMPETITIONS, variables: { orgId: 'org-1' } },
      result: { data: { org: { __typename: 'Organization', _id: 'org-1', competitions } } },
    },
    {
      request: { query: FETCH_COMPETITION, variables: { compId: 'league-a' } },
      result: { data: { competition: competitions[0] } },
    },
    {
      request: { query: FETCH_COMPETITION, variables: { compId: 'league-b' } },
      result: { data: { competition: competitions[1] } },
    },
    ...extraMocks,
  ];
  const path =
    seasonQueryId === 'default' ? '/org/org-1' : `/org/org-1/org_season/${seasonQueryId}`;
  render(
    <TestWrapper>
      <MockedProvider mocks={mocks}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/org/:orgId" element={<Competitions />} />
            <Route
              path="/org/:orgId/org_season/:orgSeasonId"
              element={fullSeasonPage ? <OrgSeason /> : <Competitions />}
            />
          </Routes>
        </MemoryRouter>
      </MockedProvider>
    </TestWrapper>
  );
}

afterEach(() => {
  cleanup();
  store.dispatch(resetAuth());
  store.dispatch(clearAlert());
});

describe('competition season configuration', () => {
  it.each(['default', 'season-1'])(
    'shows only the selected competition configuration for season %s',
    async seasonQueryId => {
      const user = userEvent.setup();
      renderCompetitions(true, seasonQueryId);
      await user.click(await screen.findByRole('tab', { name: 'League A' }));
      await user.click(screen.getByRole('tab', { name: 'Details' }));
      expect(await screen.findByText('Configuration')).toBeInTheDocument();
      expect(screen.getByText('2025/26')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /edit league a/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /edit league b/i })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /edit league a/i }));
      expect(await screen.findByRole('combobox', { name: /rounds/i })).toHaveTextContent('2');
    }
  );

  it('does not expose configuration or its editor to non-admins', async () => {
    const user = userEvent.setup();
    renderCompetitions(false, 'default');
    await user.click(await screen.findByRole('tab', { name: 'League A' }));
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(await screen.findByText('Players / Team')).toBeInTheDocument();
    expect(screen.queryByText('Configuration')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit league a/i })).not.toBeInTheDocument();
  });

  it('switches the configuration when changing competitions', async () => {
    const user = userEvent.setup();
    renderCompetitions(true, 'season-1');
    await user.click(await screen.findByRole('tab', { name: 'League A' }));
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(await screen.findByRole('button', { name: /edit league a/i })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'League B' }));
    await user.click(await screen.findByRole('button', { name: /edit league b/i }));
    expect(await screen.findByRole('combobox', { name: /rounds/i })).toHaveTextContent('3');
    expect(screen.queryByRole('button', { name: /edit league a/i })).not.toBeInTheDocument();
  });

  it('saves the actual season ID, refreshes the default query, and keeps the selected competition after priority changes', async () => {
    const user = userEvent.setup();
    const mutationVariables = vi.fn(() => true);
    const refreshedDefault = vi.fn(() => ({ data: { orgSeason: seasonData(1) } }));
    renderCompetitions(true, 'default', [
      {
        request: { query: UPDATE_COMPETITION_CONFIGS, variables: mutationVariables },
        result: {
          data: { UPDATE_COMPETITION_CONFIGS: { __typename: 'OrgSeason', _id: 'season-1' } },
        },
      },
      {
        request: { query: FETCH_ORG_SEASONS, variables: { orgId: 'org-1' } },
        result: { data: { orgSeasons: [] } },
      },
      {
        request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org-1', seasonId: 'season-1' } },
        result: { data: { orgSeason: seasonData(1) } },
      },
      {
        request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org-1', seasonId: 'default' } },
        result: refreshedDefault,
      },
      {
        request: {
          query: FETCH_LEAGUE_TABLES,
          variables: { orgId: 'org-1', orgSeasonId: 'season-1', compId: 'league-a' },
        },
        result: { data: { data: [] } },
      },
    ]);

    await user.click(await screen.findByRole('tab', { name: 'League A' }));
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    await user.click(await screen.findByRole('button', { name: /edit league a/i }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('combobox', { name: /priority/i }));
    await user.click(screen.getByRole('option', { name: '1' }));
    await user.click(within(dialog).getByRole('button', { name: /update config/i }));
    await waitFor(() => expect(mutationVariables).toHaveBeenCalled());
    expect(mutationVariables).toHaveBeenCalledWith(
      expect.objectContaining({
        orgId: 'org-1',
        seasonId: 'season-1',
        competitionConfigs: [
          expect.objectContaining({ competitionId: 'league-a', priority: 1 }),
          expect.objectContaining({ competitionId: 'league-b', priority: 1, rounds: 3 }),
        ],
      })
    );
    await waitFor(() => expect(refreshedDefault).toHaveBeenCalledOnce());
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'League A' })).toHaveAttribute('aria-selected', 'true')
    );
    expect(await screen.findByRole('button', { name: /edit league a/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit league b/i })).not.toBeInTheDocument();
  });

  it('keeps the historical competition page visible while its season refreshes after saving', async () => {
    const user = userEvent.setup();
    const refreshedSeason = vi.fn(() => ({ data: { orgSeason: seasonData(1) } }));
    renderCompetitions(
      true,
      'season-1',
      [
        {
          request: { query: UPDATE_COMPETITION_CONFIGS, variables: () => true },
          result: {
            data: { UPDATE_COMPETITION_CONFIGS: { __typename: 'OrgSeason', _id: 'season-1' } },
          },
        },
        {
          request: { query: FETCH_ORG_SEASONS, variables: { orgId: 'org-1' } },
          result: { data: { orgSeasons: [] } },
        },
        {
          request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org-1', seasonId: 'season-1' } },
          delay: 600,
          result: refreshedSeason,
        },
        {
          request: {
            query: FETCH_LEAGUE_TABLES,
            variables: { orgId: 'org-1', orgSeasonId: 'season-1', compId: 'league-a' },
          },
          result: { data: { data: [] } },
        },
      ],
      true
    );

    await user.click(await screen.findByRole('tab', { name: 'League A' }));
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    await user.click(await screen.findByRole('button', { name: /edit league a/i }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('combobox', { name: /priority/i }));
    await user.click(screen.getByRole('option', { name: '1' }));
    await user.click(within(dialog).getByRole('button', { name: /update config/i }));

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
    expect(refreshedSeason).not.toHaveBeenCalled();
    expect(screen.getByText('League A', { selector: '[role="tab"]' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    await waitFor(() => expect(refreshedSeason).toHaveBeenCalledOnce());
    expect(await screen.findByRole('button', { name: /edit league a/i })).toBeInTheDocument();
  });
});
