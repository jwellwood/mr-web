import '@testing-library/jest-dom/vitest';
import { InMemoryCache } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { MockedProvider } from '@apollo/client/testing/react';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import {
  alertsReducer,
  authReducer,
  matchesReducer,
  playersReducer,
  setAuth,
} from '../../../../store';
import { theme } from '../../../../theme';
import { FETCH_SQUAD_LIST_BY_SEASON } from '../../../squad/graphql';
import MatchesView from '../../components/match-fixtures/MatchesView';
import type { AddMatchDetailsFormValues } from '../../forms/add-match-details/schema';
import type { AddMatchPlayerStatsFormValues } from '../../forms/add-match-player-stats/schema';
import {
  ADD_MATCH,
  DELETE_MATCH,
  EDIT_MATCH,
  FETCH_MATCH,
  FETCH_MATCHES,
  FETCH_MATCHES_STATS,
} from '../../graphql';
import { invalidateMatchStats } from '../../helpers/invalidateMatchStats';
import MatchPage from '../../pages/MatchPage';
import EditMatch from '../EditMatch';

vi.unmock('@apollo/client/react');

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

vi.mock('../../hooks/useMatchDetailsInput', () => ({
  useMatchDetailsInput: () => ({
    seasonOptions: [
      { value: '', label: '' },
      { value: 'season-1', label: 'Season' },
    ],
    opponentOptions: [
      { value: 'team-1', label: 'Our Team' },
      { value: 'opponent-1', label: 'Opponents' },
    ],
    competitionOptions: [
      { value: '', label: '' },
      { value: 'comp-1', label: 'League' },
    ],
    loading: false,
    dataFetched: true,
  }),
}));

vi.mock('../../hooks/useMatchPlayersInput', () => ({
  useMatchPlayersInput: () => ({
    players: [{ _id: 'player-1', name: 'Player One', position: 'Forward' }],
    loading: false,
  }),
}));

vi.mock('../../forms/add-match-details/AddMatchDetailsForm', () => ({
  default: ({
    defaultValues,
    onSubmit,
  }: {
    defaultValues: AddMatchDetailsFormValues;
    onSubmit: (data: AddMatchDetailsFormValues) => void;
  }) => (
    <>
      <input aria-label="Draft note" defaultValue="" />
      <div data-testid="initial-opponent">{defaultValues.opponentId}</div>
      <button
        onClick={() =>
          onSubmit({
            ...defaultValues,
            date: new Date('2024-01-01T00:00:00.000Z'),
            seasonId: 'season-1',
            competitionId: 'comp-1',
            opponentId: 'opponent-1',
            teamGoals: 1,
            opponentGoals: 0,
            isHome: true,
            isForfeit: false,
          })
        }
      >
        Save details
      </button>
      <button onClick={() => onSubmit({ ...defaultValues, seasonId: 'season-2' })}>
        Change season
      </button>
    </>
  ),
}));

vi.mock('../../forms/add-match-players/AddMatchPlayersForm', () => ({
  default: ({
    defaultValues,
    onSubmit,
  }: {
    defaultValues: { matchPlayers: string[] };
    onSubmit: (data: { matchPlayers: string[] }) => void;
  }) => (
    <>
      <div data-testid="selected-players">{defaultValues.matchPlayers.join(',')}</div>
      <button onClick={() => onSubmit({ matchPlayers: ['player-1'] })}>Save players</button>
    </>
  ),
}));

vi.mock('../../forms/add-match-player-stats/AddMatchPlayerStatsForm', () => ({
  default: ({
    defaultValues,
    onSubmit,
  }: {
    defaultValues: AddMatchPlayerStatsFormValues;
    onSubmit: (data: AddMatchPlayerStatsFormValues) => void;
  }) => <button onClick={() => onSubmit({ ...defaultValues, goals: 1 })}>Save stats</button>,
}));

vi.mock('../../components/match/MatchView', () => ({
  default: () => <div>Match review</div>,
}));

const match = {
  _id: 'match-1',
  date: '2024-01-01T00:00:00.000Z',
  isHome: true,
  seasonId: { _id: 'season-1' },
  competitionId: { _id: 'comp-1', name: 'League', competitionType: 'League' },
  teamId: { _id: 'team-1', teamName: 'Our Team', teamBadge: null },
  opponentId: { _id: 'opponent-1', teamName: 'Opponents', teamBadge: null },
  teamGoals: 1,
  opponentGoals: 0,
  decision: null,
  winnerSide: null,
  isForfeit: false,
  matchPlayers: [],
};
const matchQuery = {
  request: { query: FETCH_MATCH, variables: { matchId: 'match-1' } },
  result: { data: { match } },
  maxUsageCount: 3,
};
const refetches = [
  {
    request: { query: FETCH_MATCHES, variables: { teamId: 'team-1', seasonId: 'season-1' } },
    result: { data: { matches: [] } },
  },
  {
    request: {
      query: FETCH_SQUAD_LIST_BY_SEASON,
      variables: { teamId: 'team-1', seasonId: 'season-1' },
    },
    result: { data: { players: [] } },
  },
];
const statsVariables = {
  teamId: 'team-1',
  seasonId: 'season-1',
  competitionId: 'all',
  includeForfeits: true,
};
const stats = {
  total: 0,
  wins: 0,
  draws: 0,
  defeats: 0,
  scored: 0,
  conceded: 0,
  teamAvg: 0,
  oppAvg: 0,
  difference: 0,
};

function StatsProbe() {
  const { data } = useQuery(FETCH_MATCHES_STATS, { variables: statsVariables });
  return <div data-testid="stats-total">{data?.stats.total}</div>;
}

function Location() {
  return <div data-testid="location">{useLocation().pathname}</div>;
}

function renderMatch({
  path = '/org/org-1/team/team-1',
  mocks = [],
  admin = true,
  view = 'fixtures',
  observeStats = false,
}: {
  path?: string;
  mocks?: ComponentProps<typeof MockedProvider>['mocks'];
  admin?: boolean;
  view?: 'fixtures' | 'match' | 'edit';
  observeStats?: boolean;
} = {}) {
  const store = configureStore({
    reducer: { authReducer, alertsReducer, matchesReducer, playersReducer },
  });
  store.dispatch(
    setAuth({
      roles: admin ? [AUTH_ROLES.USER, AUTH_ROLES.TEAM_ADMIN] : [AUTH_ROLES.USER],
      teamIds: admin ? ['team-1'] : [],
    })
  );
  const fixtures = <MatchesView data={{ matches: [] }} loading={false} seasonReady />;
  const detail = view === 'match' ? <MatchPage loading={false} /> : <EditMatch />;

  const result = render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider mocks={mocks}>
          <MemoryRouter initialEntries={[path]}>
            <Location />
            {observeStats && <StatsProbe />}
            <Routes>
              <Route path="/org/:orgId/team/:teamId" element={<Outlet />}>
                <Route index element={view === 'fixtures' ? fixtures : <div>Team parent</div>} />
                <Route path="match/:matchId">
                  <Route index element={detail} />
                </Route>
                <Route path="season/:seasonId" element={<Outlet />}>
                  <Route index element={<div>Season parent</div>} />
                  <Route path="match/:matchId">
                    <Route index element={detail} />
                  </Route>
                </Route>
              </Route>
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </ThemeProvider>
    </Provider>
  );
  return { store, ...result };
}

async function openAdd(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: 'PAGE.ADD_MATCH' }));
  await screen.findByRole('button', { name: 'Save details' });
}

async function openEdit(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'PAGE.EDIT_MATCH' }));
  await screen.findByRole('button', { name: 'Save details' });
}

async function goToReview(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Save details' }));
  await user.click(screen.getByRole('button', { name: 'Save players' }));
  await user.click(screen.getByText('Player One'));
  await user.click(screen.getByRole('button', { name: 'Save stats' }));
  await user.click(await screen.findByRole('button', { name: 'FORMS.BUTTONS.NEXT' }));
  expect(screen.getByText('Match review')).toBeInTheDocument();
}

afterEach(() => vi.restoreAllMocks());

describe('match form modals', () => {
  it('only shows Add in empty fixtures and Edit on the match page to team admins', () => {
    const { unmount } = renderMatch({ admin: false });
    expect(screen.queryByRole('button', { name: 'PAGE.ADD_MATCH' })).not.toBeInTheDocument();
    unmount();
    const second = renderMatch();
    expect(screen.getByText('NO_DATA.MATCHES')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'PAGE.ADD_MATCH' })).toBeInTheDocument();
    second.unmount();
    const third = renderMatch({
      view: 'match',
      path: '/org/org-1/team/team-1/match/match-1',
      admin: false,
    });
    expect(screen.queryByRole('button', { name: 'PAGE.EDIT_MATCH' })).not.toBeInTheDocument();
    third.unmount();
    renderMatch({ view: 'match', path: '/org/org-1/team/team-1/match/match-1' });
    expect(screen.getByRole('button', { name: 'PAGE.EDIT_MATCH' })).toBeInTheDocument();
  });

  it('preserves the draft when cancellation is declined and discards it when confirmed', async () => {
    const user = userEvent.setup();
    const { store } = renderMatch();
    await openAdd(user);
    await user.type(screen.getByLabelText('Draft note'), 'unfinished');
    await user.keyboard('{Escape}');
    expect(screen.getByText('FORMS.DISCARD.MESSAGE')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'BUTTONS.CANCEL' }));
    await waitFor(() =>
      expect(screen.queryByText('FORMS.DISCARD.MESSAGE')).not.toBeInTheDocument()
    );
    expect(screen.getByLabelText('Draft note')).toHaveValue('unfinished');
    await user.click(await screen.findByRole('button', { name: 'Save details' }));
    expect(store.getState().matchesReducer.opponentId).toBe('opponent-1');
    screen.getByRole('button', { name: 'Save players' }).focus();
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'BUTTONS.CONFIRM' }));
    await waitFor(() => expect(store.getState().matchesReducer.opponentId).toBe(''));
    await openAdd(user);
    expect(screen.getByLabelText('Draft note')).toHaveValue('');
    expect(screen.getByTestId('initial-opponent')).toBeEmptyDOMElement();
  });

  it('clears an open draft when its parent unmounts', async () => {
    const user = userEvent.setup();
    const { store, unmount } = renderMatch();
    await openAdd(user);
    await user.click(screen.getByRole('button', { name: 'Save details' }));
    expect(store.getState().matchesReducer.opponentId).toBe('opponent-1');
    unmount();
    expect(store.getState().matchesReducer.opponentId).toBe('');
  });

  it('closes the nested stats drawer without requesting dismissal of the match draft', async () => {
    const user = userEvent.setup();
    const { store } = renderMatch();
    await openAdd(user);
    await user.click(screen.getByRole('button', { name: 'Save details' }));
    await user.click(screen.getByRole('button', { name: 'Save players' }));
    await user.click(screen.getByText('Player One'));
    screen.getByRole('button', { name: 'Save stats' }).focus();
    await user.keyboard('{Escape}');
    expect(await screen.findByRole('button', { name: 'FORMS.BUTTONS.NEXT' })).toBeInTheDocument();
    expect(screen.queryByText('FORMS.DISCARD.MESSAGE')).not.toBeInTheDocument();
    expect(store.getState().matchesReducer.opponentId).toBe('opponent-1');
  });

  it('saves each step and nested stats, then closes only after adding the match', async () => {
    const user = userEvent.setup();
    const variables = vi.fn(
      (input: Record<string, unknown>) =>
        input.teamId === 'team-1' &&
        input.opponentId === 'opponent-1' &&
        Array.isArray(input.matchPlayers) &&
        input.matchPlayers[0]?.playerId === 'player-1' &&
        input.matchPlayers[0]?.goals === 1
    );
    const { store } = renderMatch({
      observeStats: true,
      mocks: [
        {
          request: { query: FETCH_MATCHES_STATS, variables: statsVariables },
          result: { data: { stats } },
        },
        {
          request: { query: FETCH_MATCHES_STATS, variables: statsVariables },
          result: { data: { stats: { ...stats, total: 1 } } },
        },
        {
          request: { query: ADD_MATCH, variables },
          result: { data: { match: { _id: 'new-match' } } },
        },
        ...refetches,
      ],
    });

    await waitFor(() => expect(screen.getByTestId('stats-total')).toHaveTextContent('0'));
    await openAdd(user);
    await goToReview(user);
    expect(store.getState().playersReducer.matchPlayers[0].goals).toBe(1);
    await user.click(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
    await waitFor(() => expect(screen.queryByText('Match review')).not.toBeInTheDocument());
    expect(variables).toHaveBeenCalled();
    expect(store.getState().playersReducer.matchPlayers).toEqual([]);
    await waitFor(() => expect(screen.getByTestId('stats-total')).toHaveTextContent('1'));
    expect(screen.getByTestId('location')).toHaveTextContent('/org/org-1/team/team-1');
  });

  it('invalidates cached stats for inactive filter variants', () => {
    const cache = new InMemoryCache();
    const otherVariables = { ...statsVariables, competitionId: 'comp-1', includeForfeits: false };
    cache.writeQuery({ query: FETCH_MATCHES_STATS, variables: statsVariables, data: { stats } });
    cache.writeQuery({ query: FETCH_MATCHES_STATS, variables: otherVariables, data: { stats } });
    invalidateMatchStats(cache);
    expect(cache.readQuery({ query: FETCH_MATCHES_STATS, variables: statsVariables })).toBeNull();
    expect(cache.readQuery({ query: FETCH_MATCHES_STATS, variables: otherVariables })).toBeNull();
  });

  it('keeps the review and draft available after a failed add, including during loading', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const { store } = renderMatch({
      mocks: [
        {
          request: { query: ADD_MATCH, variables: () => true },
          error: new Error('Save failed'),
          delay: 150,
        },
      ],
    });
    await openAdd(user);
    await goToReview(user);
    await user.click(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByText('FORMS.DISCARD.MESSAGE')).not.toBeInTheDocument();
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByText('Match review')).toBeInTheDocument();
    expect(store.getState().playersReducer.matchPlayers[0].goals).toBe(1);
  });

  it('initializes the selected match and keeps its review after an edit failure', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const { store } = renderMatch({
      view: 'edit',
      path: '/org/org-1/team/team-1/match/match-1',
      mocks: [
        matchQuery,
        { request: { query: EDIT_MATCH, variables: () => true }, error: new Error('Edit failed') },
      ],
    });
    await openEdit(user);
    expect(screen.getByTestId('initial-opponent')).toHaveTextContent('opponent-1');
    await goToReview(user);
    await user.click(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByText('Match review')).toBeInTheDocument();
    expect(store.getState().matchesReducer._id).toBe('match-1');
  });

  it('saves an edited match, refetches and closes without navigating', async () => {
    const user = userEvent.setup();
    const variables = vi.fn((input: Record<string, unknown>) => input.matchId === 'match-1');
    const { store } = renderMatch({
      view: 'edit',
      path: '/org/org-1/team/team-1/match/match-1',
      mocks: [
        matchQuery,
        {
          request: { query: EDIT_MATCH, variables },
          result: { data: { EDIT_MATCH: { _id: 'match-1' } } },
        },
        ...refetches,
      ],
    });
    await openEdit(user);
    await goToReview(user);
    await user.click(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
    await waitFor(() => expect(screen.queryByText('Match review')).not.toBeInTheDocument());
    expect(variables).toHaveBeenCalled();
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/org/org-1/team/team-1/match/match-1'
    );
  });

  it.each([
    ['/org/org-1/team/team-1/match/match-1', 'Team parent'],
    ['/org/org-1/team/team-1/season/season-1/match/match-1', 'Season parent'],
  ])('deletes a match and returns to its parent at %s', async (path, parent) => {
    const user = userEvent.setup();
    const { store } = renderMatch({
      view: 'edit',
      path,
      mocks: [
        matchQuery,
        {
          request: { query: DELETE_MATCH, variables: { teamId: 'team-1', matchId: 'match-1' } },
          result: { data: { DELETE_MATCH: { _id: 'match-1' } } },
        },
        ...refetches,
      ],
    });
    await openEdit(user);
    await user.click(screen.getByRole('button', { expanded: false }));
    await user.click(screen.getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'BUTTONS.DELETE' }));
    expect(await screen.findByText(parent)).toBeInTheDocument();
    expect(store.getState().alertsReducer.type).toBe('success');
    expect(store.getState().matchesReducer._id).toBe('');
  });

  it('keeps the edit draft and route after a failed delete', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const path = '/org/org-1/team/team-1/match/match-1';
    const { store } = renderMatch({
      view: 'edit',
      path,
      mocks: [
        matchQuery,
        {
          request: { query: DELETE_MATCH, variables: { teamId: 'team-1', matchId: 'match-1' } },
          error: new Error('Delete failed'),
        },
      ],
    });
    await openEdit(user);
    await user.click(screen.getByRole('button', { expanded: false }));
    await user.click(screen.getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'BUTTONS.DELETE' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByTestId('location')).toHaveTextContent(path);
    expect(store.getState().matchesReducer._id).toBe('match-1');
  });

  it('refreshes the original season when deleting a match after changing the draft season', async () => {
    const user = userEvent.setup();
    const refetchOriginalSeason = vi.fn(() => ({ data: { matches: [] } }));
    renderMatch({
      view: 'edit',
      path: '/org/org-1/team/team-1/match/match-1',
      mocks: [
        matchQuery,
        {
          request: { query: DELETE_MATCH, variables: { teamId: 'team-1', matchId: 'match-1' } },
          result: { data: { DELETE_MATCH: { _id: 'match-1' } } },
        },
        { ...refetches[0], result: refetchOriginalSeason },
        refetches[1],
      ],
    });
    await openEdit(user);
    await user.click(screen.getByRole('button', { name: 'Change season' }));
    await user.click(screen.getByRole('button', { name: 'BUTTONS.BACK' }));
    await user.click(screen.getByRole('button', { expanded: false }));
    await user.click(screen.getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'BUTTONS.DELETE' }));
    expect(await screen.findByText('Team parent')).toBeInTheDocument();
    await waitFor(() => expect(refetchOriginalSeason).toHaveBeenCalledOnce());
  });
});
