import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { clearAlert, resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_COMPETITION, FETCH_COMPETITIONS } from '../../../competitions/graphql';
import { ADD_RESULT } from '../../../result/graphql';
import { FETCH_ORG_SEASON, FETCH_ORG_SEASONS } from '../../../seasons/graphql';
import { FETCH_RESULTS } from '../../graphql';
import Competitions from '../Competitions';

vi.unmock('@apollo/client/react');

const orgId = 'org-1';
const competition = {
  __typename: 'Competition',
  _id: 'competition-1',
  name: 'League',
  competitionType: 'League',
  playersPerTeam: 11,
  matchMinutes: 90,
  isActive: true,
};
const teams = ['Alpha', 'Bravo', 'Charlie', 'Delta'].map((teamName, index) => ({
  __typename: 'Team',
  _id: `team-${index + 1}`,
  teamName,
}));
const season = {
  __typename: 'OrgSeason',
  _id: 'season-1',
  name: '2025/26',
  yearStarted: 2025,
  yearEnded: 2026,
  isCurrent: true,
  comment: null,
  teamIds: teams,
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
      teams: teams.map(teamId => ({ __typename: 'CompetitionTeam', teamId, startingPoints: 0 })),
    },
  ],
};
const createdResult = {
  __typename: 'Result',
  _id: 'result-1',
  date: '2025-01-01T10:00:00Z',
  kickoffTime: '09:00',
  gameWeek: 1,
  competitionId: { __typename: 'Competition', _id: competition._id, name: competition.name },
  homeTeam: teams[0],
  awayTeam: teams[1],
  homeGoals: 0,
  awayGoals: 0,
  decision: null,
  winnerSide: null,
  isForfeit: false,
  isBye: false,
  homeGoalscorers: [],
  awayGoalscorers: [],
  resultStatus: 'PENDING',
  submittedByTeam: null,
  confirmedByTeam: null,
  orgSeasonId: { __typename: 'OrgSeason', _id: season._id },
};

function renderMatches(
  orgIds: string[],
  seasonQueryId: 'default' | 'season-1',
  extraMocks: ComponentProps<typeof MockedProvider>['mocks'] = []
) {
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds }));
  const variables = { orgId, orgSeasonId: seasonQueryId, competitionId: competition._id };
  const path = seasonQueryId === 'default' ? '/org/org-1' : '/org/org-1/org_season/season-1';
  render(
    <TestWrapper>
      <MockedProvider
        mocks={[
          {
            request: { query: FETCH_ORG_SEASON, variables: { orgId, seasonId: seasonQueryId } },
            result: { data: { orgSeason: season } },
          },
          {
            request: { query: FETCH_ORG_SEASONS, variables: { orgId } },
            result: { data: { orgSeasons: [season] } },
          },
          {
            request: { query: FETCH_COMPETITIONS, variables: { orgId } },
            result: {
              data: {
                org: { __typename: 'Organization', _id: orgId, competitions: [competition] },
              },
            },
          },
          {
            request: { query: FETCH_COMPETITION, variables: { compId: competition._id } },
            result: { data: { competition: { ...competition, winners: [] } } },
          },
          { request: { query: FETCH_RESULTS, variables }, result: { data: { results: [] } } },
          ...extraMocks,
        ]}
      >
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/org/:orgId" element={<Competitions />} />
            <Route path="/org/:orgId/org_season/:orgSeasonId" element={<Competitions />} />
          </Routes>
        </MemoryRouter>
      </MockedProvider>
    </TestWrapper>
  );
  return variables;
}

async function selectOption(
  user: ReturnType<typeof userEvent.setup>,
  select: HTMLElement,
  label: string
) {
  await user.click(select);
  await user.click(await screen.findByRole('option', { name: label }));
}

async function confirmSubmit(user: ReturnType<typeof userEvent.setup>) {
  const submit = screen.getByRole('button', { name: 'SUBMIT' });
  await waitFor(() => expect(submit).toBeEnabled());
  await user.click(submit);
  await user.click(await screen.findByRole('button', { name: 'Confirm' }));
}

async function fillSingleResult(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: /^add result$/i }));
  await selectOption(user, await screen.findByRole('combobox', { name: 'Round' }), 'Round 1');
  await selectOption(user, screen.getByRole('combobox', { name: 'Home' }), 'Alpha');
  await selectOption(user, screen.getByRole('combobox', { name: 'Away' }), 'Bravo');
}

beforeEach(() => {
  HTMLElement.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  store.dispatch(resetAuth());
  store.dispatch(clearAlert());
  vi.restoreAllMocks();
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});

describe('match creation modals', () => {
  it.each(['default', 'season-1'] as const)(
    'prefills and fixes season and competition for %s',
    async seasonQueryId => {
      const user = userEvent.setup();
      renderMatches(['org-1'], seasonQueryId);
      await user.click(await screen.findByRole('button', { name: /^add result$/i }));
      const selectedSeason = await screen.findByRole('combobox', { name: 'Season' });
      expect(selectedSeason).toHaveTextContent('2025/26');
      expect(selectedSeason).toHaveAttribute('aria-disabled', 'true');
      const selectedCompetition = screen.getByRole('combobox', { name: 'Competition' });
      expect(selectedCompetition).toHaveTextContent('League');
      expect(selectedCompetition).toHaveAttribute('aria-disabled', 'true');
    }
  );

  it('hides both controls from non-admins', async () => {
    renderMatches(['another-org'], 'default');
    expect(await screen.findByText('No results found.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^add result$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /add round results/i })).not.toBeInTheDocument();
  });

  it('only shows creation controls in the Matches tab', async () => {
    const user = userEvent.setup();
    renderMatches(['org-1'], 'default');
    expect(await screen.findByRole('button', { name: /^add result$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add round results/i })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(screen.queryByRole('button', { name: /^add result$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /add round results/i })).not.toBeInTheDocument();
  });

  it('creates a result for the actual current season and refreshes the visible competition', async () => {
    const user = userEvent.setup();
    const variables = vi.fn(() => true);
    const refreshed = vi.fn(() => ({ data: { results: [createdResult] } }));
    renderMatches(['org-1'], 'default', [
      {
        request: { query: ADD_RESULT, variables },
        delay: 600,
        result: { data: { result: { __typename: 'Result', _id: 'result-1' } } },
      },
      {
        request: {
          query: FETCH_RESULTS,
          variables: { orgId, orgSeasonId: 'default', competitionId: competition._id },
        },
        result: refreshed,
      },
    ]);
    await fillSingleResult(user);
    await confirmSubmit(user);
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
    expect(variables).toHaveBeenCalledWith(
      expect.objectContaining({
        orgId,
        orgSeasonId: 'season-1',
        competitionId: 'competition-1',
        homeTeam: 'team-1',
        awayTeam: 'team-2',
      })
    );
    expect(refreshed).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Bravo')).toBeInTheDocument();
  });

  it('retains the result form on a failed save', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderMatches(['org-1'], 'season-1', [
      { request: { query: ADD_RESULT, variables: () => true }, error: new Error('Save failed') },
    ]);
    await fillSingleResult(user);
    await confirmSubmit(user);
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(await screen.findByRole('combobox', { name: 'Home' })).toHaveTextContent('Alpha');
    expect(screen.getByRole('combobox', { name: 'Away' })).toHaveTextContent('Bravo');
  });

  it('closes after a saved result when refresh fails, warning against resubmission', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const addVariables = vi.fn(() => true);
    renderMatches(['org-1'], 'default', [
      {
        request: { query: ADD_RESULT, variables: addVariables },
        result: { data: { result: { __typename: 'Result', _id: 'result-1' } } },
      },
      {
        request: {
          query: FETCH_RESULTS,
          variables: { orgId, orgSeasonId: 'default', competitionId: competition._id },
        },
        error: new Error('Refresh failed'),
      },
    ]);
    await fillSingleResult(user);
    await confirmSubmit(user);
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(store.getState().alertsReducer.text).toMatch(/saved.*reload/i);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(addVariables).toHaveBeenCalledOnce();
  });

  it('retains only failed matches after a partial round save and retries without duplicating successes', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const first = vi.fn((v: { homeTeam: string }) => v.homeTeam === 'team-1');
    const second = vi.fn((v: { homeTeam: string }) => v.homeTeam === 'team-3');
    const retry = vi.fn((v: { homeTeam: string }) => v.homeTeam === 'team-3');
    const resultVariables = { orgId, orgSeasonId: 'season-1', competitionId: competition._id };
    renderMatches(['org-1'], 'season-1', [
      {
        request: { query: ADD_RESULT, variables: first },
        result: { data: { result: { __typename: 'Result', _id: 'result-1' } } },
      },
      {
        request: { query: ADD_RESULT, variables: second },
        error: new Error('Second match failed'),
      },
      {
        request: { query: FETCH_RESULTS, variables: resultVariables },
        result: { data: { results: [] } },
      },
      {
        request: { query: ADD_RESULT, variables: retry },
        result: { data: { result: { __typename: 'Result', _id: 'result-2' } } },
      },
      {
        request: { query: FETCH_RESULTS, variables: resultVariables },
        result: { data: { results: [] } },
      },
    ]);

    await user.click(await screen.findByRole('button', { name: /add round results/i }));
    expect(await screen.findByRole('combobox', { name: 'Season' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByRole('combobox', { name: 'Competition' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    await selectOption(user, screen.getByRole('combobox', { name: 'Round' }), 'Round 1');
    await selectOption(user, screen.getByRole('combobox', { name: 'Home' }), 'Alpha');
    await selectOption(user, screen.getByRole('combobox', { name: 'Away' }), 'Bravo');
    await user.click(screen.getByRole('button', { name: 'Add Match' }));
    await selectOption(user, screen.getAllByRole('combobox', { name: 'Home' })[1], 'Charlie');
    await selectOption(user, screen.getAllByRole('combobox', { name: 'Away' })[1], 'Delta');
    await confirmSubmit(user);

    expect(
      await screen.findByText(/1 results were saved and 1 could not be confirmed/i)
    ).toBeInTheDocument();
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getAllByRole('combobox', { name: 'Home' })).toHaveLength(1);
    expect(within(dialog).getByRole('combobox', { name: 'Home' })).toHaveTextContent('Charlie');
    expect(first).toHaveBeenCalledTimes(1);
    await confirmSubmit(user);
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
    expect(retry).toHaveBeenCalledWith(
      expect.objectContaining({
        orgSeasonId: 'season-1',
        competitionId: 'competition-1',
        homeTeam: 'team-3',
      })
    );
    expect(first).toHaveBeenCalledTimes(1);
  });
});
