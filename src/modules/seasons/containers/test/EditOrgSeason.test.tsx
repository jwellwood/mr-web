import '@testing-library/jest-dom/vitest';
import { InMemoryCache } from '@apollo/client';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { clearAlert, resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_COMPETITIONS } from '../../../competitions/graphql';
import { FETCH_ORG_TEAMS } from '../../../organization/graphql';
import { FETCH_ORG_TROPHIES } from '../../../trophies/graphql';
import {
  DELETE_ORG_SEASON,
  EDIT_ORG_SEASON,
  FETCH_ORG_SEASON,
  FETCH_ORG_SEASONS,
} from '../../graphql';
import OrgSeasons from '../OrgSeasons';

vi.unmock('@apollo/client/react');

const orgId = 'org-1';
const seasons = [
  {
    __typename: 'OrgSeason',
    _id: 'current',
    name: '2025/26',
    yearStarted: '2025-01-01T00:00:00.000Z',
    yearEnded: '2026-01-01T00:00:00.000Z',
    isCurrent: true,
    comment: null,
  },
  {
    __typename: 'OrgSeason',
    _id: 'past',
    name: '2024/25',
    yearStarted: '2024-01-01T00:00:00.000Z',
    yearEnded: '2025-01-01T00:00:00.000Z',
    isCurrent: false,
    comment: 'Original',
  },
];
const team = {
  __typename: 'Team',
  _id: 'team-1',
  teamName: 'United',
  isActive: true,
  teamBadge: null,
  homeShirt: '#ffffff',
  awayShirt: '#000000',
};
const competition = {
  __typename: 'Competition',
  _id: 'competition-1',
  name: 'League',
  competitionType: 'League',
  playersPerTeam: 11,
  matchMinutes: 90,
  isActive: true,
};

function seasonDetails(season: (typeof seasons)[number]) {
  return {
    ...season,
    teamIds: [{ __typename: 'Team', _id: team._id, teamName: team.teamName }],
    competitionConfigs: [
      {
        __typename: 'CompetitionConfig',
        competitionId: { __typename: 'Competition', _id: competition._id, name: competition.name },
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

function Location() {
  const { pathname, search } = useLocation();
  return <div data-testid="location">{pathname + search}</div>;
}

function renderSeasons(
  extraMocks: ComponentProps<typeof MockedProvider>['mocks'] = [],
  options: { seasonError?: boolean; teamError?: boolean } = {}
) {
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds: [orgId] }));
  const cache = new InMemoryCache();
  cache.writeQuery({
    query: FETCH_ORG_SEASON,
    variables: { orgId, seasonId: 'default' },
    data: { orgSeason: seasonDetails(seasons[0]) },
  });
  const teams = vi.fn(() => ({ data: { teams: [team] } }));
  const competitions = vi.fn(() => ({
    data: { org: { __typename: 'Organization', _id: orgId, competitions: [competition] } },
  }));
  const mocks: ComponentProps<typeof MockedProvider>['mocks'] = [
    {
      request: { query: FETCH_ORG_SEASONS, variables: { orgId } },
      result: { data: { orgSeasons: seasons } },
    },
    {
      request: { query: FETCH_ORG_SEASON, variables: { orgId, seasonId: 'past' } },
      ...(options.seasonError
        ? { error: new Error('Season unavailable'), maxUsageCount: 2 }
        : { result: { data: { orgSeason: seasonDetails(seasons[1]) } } }),
    },
    {
      request: { query: FETCH_ORG_TROPHIES, variables: { orgSeasonId: 'past' } },
      result: { data: { trophies: [] } },
    },
    {
      request: { query: FETCH_ORG_TEAMS, variables: { orgId, includeInactive: true } },
      ...(options.teamError ? { error: new Error('Teams unavailable') } : { result: teams }),
    },
    { request: { query: FETCH_COMPETITIONS, variables: { orgId } }, result: competitions },
    ...extraMocks,
  ];

  render(
    <TestWrapper>
      <MockedProvider mocks={mocks} cache={cache}>
        <MemoryRouter initialEntries={['/org/org-1?results=2']}>
          <Location />
          <Routes>
            <Route path="/org/:orgId" element={<OrgSeasons />} />
          </Routes>
        </MemoryRouter>
      </MockedProvider>
    </TestWrapper>
  );
  return { cache, teams, competitions };
}

async function openPastSeason(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: /2024\/25/ }));
  await user.click(await screen.findByRole('button', { name: /edit season/i }));
  return await screen.findByRole('dialog');
}

async function changeComment(user: ReturnType<typeof userEvent.setup>) {
  const comment = await screen.findByRole('textbox', { name: /comment/i });
  await user.clear(comment);
  await user.type(comment, 'Updated');
  await user.click(screen.getByRole('button', { name: 'SUBMIT' }));
}

afterEach(() => {
  cleanup();
  store.dispatch(resetAuth());
  store.dispatch(clearAlert());
  vi.restoreAllMocks();
});

describe('editing a season from History', () => {
  it('loads the selected season and waits for refreshes before closing after save', async () => {
    const user = userEvent.setup();
    const variables = vi.fn(() => true);
    const refreshed = vi.fn(() => ({
      data: { orgSeasons: [seasons[0], { ...seasons[1], comment: 'Updated' }] },
    }));
    const { cache, teams, competitions } = renderSeasons([
      {
        request: { query: EDIT_ORG_SEASON, variables },
        result: { data: { EDIT_ORG_SEASON: { __typename: 'OrgSeason', _id: 'past' } } },
      },
      {
        request: { query: FETCH_ORG_SEASONS, variables: { orgId } },
        delay: 600,
        result: refreshed,
      },
      {
        request: { query: FETCH_ORG_SEASON, variables: { orgId, seasonId: 'past' } },
        result: { data: { orgSeason: seasonDetails({ ...seasons[1], comment: 'Updated' }) } },
      },
    ]);

    await user.click(await screen.findByRole('button', { name: /2024\/25/ }));
    expect(teams).not.toHaveBeenCalled();
    expect(competitions).not.toHaveBeenCalled();
    await user.click(await screen.findByRole('button', { name: /edit season/i }));
    expect(await screen.findByRole('textbox', { name: /comment/i })).toHaveValue('Original');
    await changeComment(user);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(refreshed).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(refreshed).toHaveBeenCalledOnce();
    expect(variables).toHaveBeenCalledWith(
      expect.objectContaining({
        orgId,
        seasonId: 'past',
        comment: 'Updated',
        teamIds: ['team-1'],
        competitionIds: ['competition-1'],
      })
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/org/org-1?results=2');
    expect(store.getState().alertsReducer.type).toBe('success');
    expect(
      cache.readQuery({ query: FETCH_ORG_SEASON, variables: { orgId, seasonId: 'default' } })
    ).toBeNull();
  });

  it('keeps unsaved changes and reports a failed edit', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderSeasons([
      {
        request: { query: EDIT_ORG_SEASON, variables: () => true },
        error: new Error('Save failed'),
      },
    ]);
    await openPastSeason(user);
    await changeComment(user);
    expect(await screen.findByText('Save failed')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /comment/i })).toHaveValue('Updated');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(store.getState().alertsReducer.type).toBe('error');
  });

  it('reports a failed season query inside the modal', async () => {
    const user = userEvent.setup();
    renderSeasons([], { seasonError: true });
    const dialog = await openPastSeason(user);
    expect(await within(dialog).findByText('Season unavailable')).toBeInTheDocument();
    expect(within(dialog).queryByRole('textbox', { name: /comment/i })).not.toBeInTheDocument();
  });

  it('reports option query errors inside the modal', async () => {
    const user = userEvent.setup();
    renderSeasons([], { teamError: true });
    const dialog = await openPastSeason(user);
    expect(await within(dialog).findByText('Teams unavailable')).toBeInTheDocument();
  });

  it('keeps the editor open and reports a failed list refresh', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderSeasons([
      {
        request: { query: EDIT_ORG_SEASON, variables: () => true },
        result: { data: { EDIT_ORG_SEASON: { __typename: 'OrgSeason', _id: 'past' } } },
      },
      {
        request: { query: FETCH_ORG_SEASONS, variables: { orgId } },
        error: new Error('Refresh failed'),
      },
      {
        request: { query: FETCH_ORG_SEASON, variables: { orgId, seasonId: 'past' } },
        result: { data: { orgSeason: seasonDetails(seasons[1]) } },
      },
    ]);
    await openPastSeason(user);
    await changeComment(user);
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /comment/i })).toHaveValue('Updated');
  });

  it('deletes the selected season from the modal and stays in History', async () => {
    const user = userEvent.setup();
    const variables = vi.fn(() => true);
    const { cache } = renderSeasons([
      {
        request: { query: DELETE_ORG_SEASON, variables },
        result: { data: { DELETE_ORG_SEASON: { __typename: 'OrgSeason', _id: 'past' } } },
      },
      {
        request: { query: FETCH_ORG_SEASONS, variables: { orgId } },
        result: { data: { orgSeasons: [seasons[0]] } },
      },
    ]);
    const dialog = await openPastSeason(user);
    await screen.findByRole('textbox', { name: /comment/i });
    await user.click(within(dialog).getByRole('button', { expanded: false }));
    await user.click(within(dialog).getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
    expect(variables).toHaveBeenCalledWith({ orgId, orgSeasonId: 'past' });
    expect(screen.queryByRole('button', { name: /2024\/25/ })).not.toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/org/org-1?results=2');
    expect(
      cache.readQuery({ query: FETCH_ORG_SEASON, variables: { orgId, seasonId: 'default' } })
    ).toBeNull();
  });

  it('keeps the editor open and reports a failed deletion', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderSeasons([
      {
        request: { query: DELETE_ORG_SEASON, variables: () => true },
        error: new Error('Delete failed'),
      },
    ]);
    const dialog = await openPastSeason(user);
    await screen.findByRole('textbox', { name: /comment/i });
    await user.click(within(dialog).getByRole('button', { expanded: false }));
    await user.click(within(dialog).getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(await screen.findByRole('textbox', { name: /comment/i })).toHaveValue('Original');
    expect(screen.getByText('2024/25')).toBeInTheDocument();
  });
});
