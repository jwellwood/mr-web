import { useApolloClient } from '@apollo/client/react';
import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { FETCH_ORG_SEASON, FETCH_ORG_SEASONS } from '../../../seasons/graphql';
import useCompetitionConfig from '../useCompetitionConfig';

vi.unmock('@apollo/client/react');

const orgSeasonData = {
  orgSeason: {
    __typename: 'OrgSeason' as const,
    _id: 'os1',
    name: '2024/25',
    yearStarted: '2024',
    yearEnded: '2025',
    isCurrent: true,
    comment: null,
    teamIds: [],
    competitionConfigs: [
      {
        __typename: 'CompetitionConfig' as const,
        priority: 1,
        rounds: 26,
        relegationPositions: [],
        promotionPositions: [],
        splitIndexes: [],
        competitionId: { __typename: 'Competition' as const, _id: 'comp1', name: 'League' },
      },
      {
        __typename: 'CompetitionConfig' as const,
        priority: 2,
        rounds: 4,
        relegationPositions: [],
        promotionPositions: [],
        splitIndexes: [],
        competitionId: { __typename: 'Competition' as const, _id: 'comp2', name: 'Cup' },
      },
    ],
  },
};

const orgSeasonMock = {
  request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org1', seasonId: 'os1' } },
  result: { data: orgSeasonData },
};

const seasonsRequest = { query: FETCH_ORG_SEASONS, variables: { orgId: 'org1' } };
const currentSeason = orgSeasonData.orgSeason;

const makeWrapper =
  (path: string, mocks: MockLink.MockedResponse[] = [orgSeasonMock]) =>
  ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>
      <MockedProvider mocks={mocks}>
        <Routes>
          <Route path="/org/:orgId" element={<>{children}</>} />
          <Route path="/org/:orgId/org_season/:orgSeasonId" element={<>{children}</>} />
        </Routes>
      </MockedProvider>
    </MemoryRouter>
  );

describe('useCompetitionConfig', () => {
  it('loads an explicitly selected season', async () => {
    const { result } = renderHook(() => useCompetitionConfig(), {
      wrapper: makeWrapper('/org/org1/org_season/os1'),
    });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.season?._id).toBe('os1'));
    expect(result.current.competitionConfig).toHaveLength(2);
    expect(result.current.error).toBeUndefined();
  });

  it.each([{ seasons: [] }, { seasons: [{ ...currentSeason, isCurrent: false }] }])(
    'does not fetch a default season when none is current',
    async ({ seasons }) => {
      const fetchDefault = vi.fn(() => ({ data: orgSeasonData }));
      const { result } = renderHook(() => useCompetitionConfig(), {
        wrapper: makeWrapper('/org/org1', [
          { request: seasonsRequest, result: { data: { orgSeasons: seasons } } },
          {
            request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org1', seasonId: 'default' } },
            result: fetchDefault,
          },
        ]),
      });

      await waitFor(() => expect(result.current.loading).toBe(false));
      expect(result.current.error).toBeUndefined();
      expect(result.current.competitionConfig).toBeUndefined();
      expect(fetchDefault).not.toHaveBeenCalled();
    }
  );

  it('loads the default season after the season list is refreshed with a current season', async () => {
    const fetchDefault = vi.fn(() => ({ data: orgSeasonData }));
    const { result } = renderHook(
      () => ({ config: useCompetitionConfig(), client: useApolloClient() }),
      {
        wrapper: makeWrapper('/org/org1', [
          { request: seasonsRequest, result: { data: { orgSeasons: [] } } },
          { request: seasonsRequest, result: { data: { orgSeasons: [currentSeason] } } },
          {
            request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org1', seasonId: 'default' } },
            result: fetchDefault,
          },
        ]),
      }
    );

    await waitFor(() => expect(result.current.config.loading).toBe(false));
    expect(fetchDefault).not.toHaveBeenCalled();
    await act(async () => {
      await result.current.client.refetchQueries({ include: [FETCH_ORG_SEASONS] });
    });
    await waitFor(() => expect(result.current.config.season?._id).toBe('os1'));
    expect(fetchDefault).toHaveBeenCalledOnce();
    expect(result.current.config.error).toBeUndefined();
  });

  it('reports an error loading the season list', async () => {
    const { result } = renderHook(() => useCompetitionConfig(), {
      wrapper: makeWrapper('/org/org1', [
        { request: seasonsRequest, error: new Error('Seasons unavailable') },
      ]),
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error?.message).toBe('Seasons unavailable');
  });
});
