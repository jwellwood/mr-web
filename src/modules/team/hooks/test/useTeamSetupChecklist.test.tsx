import { ApolloLink } from '@apollo/client';
import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { FETCH_MATCHES } from '../../../matches/graphql';
import { FETCH_PLAYER_PROFILES } from '../../../squad/graphql';
import { FETCH_SEASONS } from '../../../teamseasons/graphql';
import { useTeamSetupChecklist } from '../useTeamSetupChecklist';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string, options?: { value: number }) => (options ? `${key}:${options.value}` : key),
    }),
  };
});

const seasonsRequest = { query: FETCH_SEASONS, variables: { teamId: 'team-1' } };
const playersRequest = { query: FETCH_PLAYER_PROFILES, variables: { teamId: 'team-1' } };
const matchesRequest = {
  query: FETCH_MATCHES,
  variables: { teamId: 'team-1', seasonId: 'season-1' },
};

function createWrapper(mocks: MockLink.MockedResponse[], path = '/team/team-1') {
  const requests: { operationName: string; variables: Record<string, unknown> }[] = [];
  const link = ApolloLink.from([
    new ApolloLink((operation, forward) => {
      requests.push({ operationName: operation.operationName, variables: operation.variables });
      return forward(operation);
    }),
    new MockLink(mocks),
  ]);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MockedProvider link={link}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/team/:teamId?" element={children} />
        </Routes>
      </MemoryRouter>
    </MockedProvider>
  );
  return { wrapper, requests };
}

describe('useTeamSetupChecklist', () => {
  it('counts completed steps and loads matches for the first season', async () => {
    const { wrapper, requests } = createWrapper([
      {
        request: seasonsRequest,
        result: {
          data: {
            seasons: [
              {
                _id: 'season-1',
                name: 'First',
                yearStarted: 2023,
                yearEnded: 2024,
                leaguePosition: null,
                totalFinalPositions: null,
                division: null,
              },
              {
                _id: 'season-2',
                name: 'Second',
                yearStarted: 2024,
                yearEnded: 2025,
                leaguePosition: null,
                totalFinalPositions: null,
                division: null,
              },
            ],
          },
        },
      },
      {
        request: playersRequest,
        result: {
          data: {
            players: [
              {
                _id: 'player-1',
                name: 'Alice',
                nationality: null,
                dateOfBirth: null,
                position: null,
              },
            ],
          },
        },
      },
      {
        request: matchesRequest,
        result: {
          data: {
            matches: [
              {
                _id: 'match-1',
                date: '2024-01-01',
                isHome: true,
                competition: 'League',
                teamName: 'United',
                opponentGoals: 0,
                teamGoals: 1,
                opponentBadge: null,
                opponentName: 'City',
                isForfeit: false,
                decision: null,
                winnerSide: null,
              },
            ],
          },
        },
      },
    ]);
    const { result } = renderHook(() => useTeamSetupChecklist(), { wrapper });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.steps[1].done).toBe(true));

    expect(result.current.loading).toBe(false);
    expect(result.current.steps).toEqual([
      {
        label: 'CHECKLIST.STEPS.PLAYERS.LABEL',
        secondary: 'CHECKLIST.STEPS.PLAYERS.SECONDARY:1',
        done: true,
      },
      {
        label: 'CHECKLIST.STEPS.MATCHES.LABEL',
        secondary: 'CHECKLIST.STEPS.MATCHES.SECONDARY:1',
        done: true,
      },
    ]);
    expect(requests).toContainEqual({
      operationName: 'FETCH_MATCHES',
      variables: { teamId: 'team-1', seasonId: 'season-1' },
    });
  });

  it('does not request matches when the team has no seasons', async () => {
    const { wrapper, requests } = createWrapper([
      { request: seasonsRequest, result: { data: { seasons: [] } } },
      { request: playersRequest, result: { data: { players: [] } } },
    ]);
    const { result } = renderHook(() => useTeamSetupChecklist(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.steps.map(step => step.done)).toEqual([false, false]);
    expect(requests.map(request => request.operationName)).toEqual(
      expect.arrayContaining(['FETCH_SEASONS', 'FETCH_PLAYER_PROFILES'])
    );
    expect(requests).toHaveLength(2);
  });

  it('exposes checklist query failures instead of treating them as incomplete steps', async () => {
    const { wrapper } = createWrapper([
      { request: seasonsRequest, error: new Error('Seasons unavailable') },
      { request: playersRequest, result: { data: { players: [] } } },
    ]);
    const { result } = renderHook(() => useTeamSetupChecklist(), { wrapper });

    await waitFor(() => expect(result.current.error?.message).toBe('Seasons unavailable'));
  });

  it('skips all queries when there is no team id', () => {
    const { wrapper, requests } = createWrapper([], '/team');
    const { result } = renderHook(() => useTeamSetupChecklist(), { wrapper });

    expect(result.current.loading).toBe(false);
    expect(result.current.steps.map(step => step.done)).toEqual([false, false]);
    expect(requests).toEqual([]);
  });
});
