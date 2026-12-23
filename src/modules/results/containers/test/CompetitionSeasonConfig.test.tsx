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

function seasonData(priority = 2, firstCompetitionRounds = 2) {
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
      rounds: index === 0 ? firstCompetitionRounds : 3,
      relegationPositions: index === 0 ? [12, 9, 10] : [],
      promotionPositions: index === 0 ? [2, 10, 1] : [],
      splitIndexes: index === 0 ? [4, 8] : [],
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
  fullSeasonPage = false,
  firstCompetitionRounds = 2
) {
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds: isAdmin ? ['org-1'] : [] }));
  const mocks: React.ComponentProps<typeof MockedProvider>['mocks'] = [
    ...(seasonQueryId === 'default'
      ? [
          {
            request: { query: FETCH_ORG_SEASONS, variables: { orgId: 'org-1' } },
            result: { data: { orgSeasons: [seasonData(2, firstCompetitionRounds)] } },
          },
        ]
      : []),
    {
      request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org-1', seasonId: seasonQueryId } },
      result: { data: { orgSeason: seasonData(2, firstCompetitionRounds) } },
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
  it('lets a new organization add competitions without requesting a missing season', async () => {
    const fetchSeasons = vi.fn(() => ({ data: { orgSeasons: [] } }));
    const fetchDefault = vi.fn(() => ({ data: { orgSeason: seasonData() } }));
    store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds: ['org-1'] }));
    render(
      <TestWrapper>
        <MockedProvider
          mocks={[
            {
              request: { query: FETCH_ORG_SEASONS, variables: { orgId: 'org-1' } },
              result: fetchSeasons,
            },
            {
              request: {
                query: FETCH_ORG_SEASON,
                variables: { orgId: 'org-1', seasonId: 'default' },
              },
              result: fetchDefault,
            },
            {
              request: { query: FETCH_COMPETITIONS, variables: { orgId: 'org-1' } },
              result: {
                data: { org: { __typename: 'Organization', _id: 'org-1', competitions: [] } },
              },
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

    await waitFor(() => expect(fetchSeasons).toHaveBeenCalledOnce());
    expect(await screen.findByRole('button', { name: /add competition/i })).toBeInTheDocument();
    expect(fetchDefault).not.toHaveBeenCalled();
    expect(screen.queryByText(/season unavailable/i)).not.toBeInTheDocument();
  });

  it.each(['default', 'season-1'])(
    'shows only the selected competition configuration for season %s',
    async seasonQueryId => {
      const user = userEvent.setup();
      renderCompetitions(true, seasonQueryId);
      await user.click(await screen.findByRole('tab', { name: 'League A' }));
      await user.click(screen.getByRole('tab', { name: 'Details' }));
      expect(await screen.findByText('Rounds')).toBeInTheDocument();
      expect(screen.getByText('2025/26')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /edit configuration/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /edit competition/i })).toBeInTheDocument();
      expect(screen.getByText('Goal Difference')).toBeInTheDocument();
      expect(screen.getByText('4, 8')).toBeInTheDocument();
      expect(screen.getByText('1, 2, 10')).toBeInTheDocument();
      expect(screen.getByText('9, 10, 12')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /edit configuration/i }));
      expect(await screen.findByRole('combobox', { name: /rounds/i })).toHaveTextContent('2');
      expect(screen.getByRole('combobox', { name: /^team$/i })).toHaveTextContent('Team One');
    }
  );

  it('shows configuration to non-admins without exposing the editor', async () => {
    const user = userEvent.setup();
    renderCompetitions(false, 'default');
    await user.click(await screen.findByRole('tab', { name: 'League A' }));
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(await screen.findByText('Players / Team')).toBeInTheDocument();
    expect(screen.getByText('2025/26')).toBeInTheDocument();
    expect(screen.getByText('Rounds')).toBeInTheDocument();
    expect(screen.getByText('Goal Difference')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit configuration/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit competition/i })).not.toBeInTheDocument();
  });

  it('shows a warning icon when rounds are not set', async () => {
    const user = userEvent.setup();
    renderCompetitions(false, 'default', [], false, 0);
    await user.click(await screen.findByRole('tab', { name: 'League A' }));
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(await screen.findByTestId('missing-rounds-warning')).toBeInTheDocument();
  });

  it('switches the configuration when changing competitions', async () => {
    const user = userEvent.setup();
    renderCompetitions(true, 'season-1');
    await user.click(await screen.findByRole('tab', { name: 'League A' }));
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    await user.click(await screen.findByRole('button', { name: /edit configuration/i }));
    expect(await screen.findByRole('combobox', { name: /rounds/i })).toHaveTextContent('2');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('tab', { name: 'League B' }));
    await user.click(await screen.findByRole('button', { name: /edit configuration/i }));
    expect(await screen.findByRole('combobox', { name: /rounds/i })).toHaveTextContent('3');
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
        result: { data: { orgSeasons: [seasonData(1)] } },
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
    await user.click(await screen.findByRole('button', { name: /edit configuration/i }));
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
    expect(await screen.findByRole('button', { name: /edit configuration/i })).toBeInTheDocument();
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
    await user.click(await screen.findByRole('button', { name: /edit configuration/i }));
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
    expect(await screen.findByRole('button', { name: /edit configuration/i })).toBeInTheDocument();
  });
});
