import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAlert } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { ADD_RESULT, DELETE_RESULT, EDIT_RESULT } from '../../../result/graphql';
import { useOrgSeasonOptions } from '../../../seasons/hooks/useOrgSeasonOptions';
import { FETCH_LEAGUE_TABLES } from '../../../tables/graphql';
import { FETCH_RESULTS, T_FETCH_RESULTS } from '../../graphql';
import EditGameweekResults from '../EditGameweekResults';

const {
  mockUseMutation,
  mockQuery,
  mockEvict,
  mockAddResult,
  mockEditResult,
  mockDeleteResult,
  selection,
} = vi.hoisted(() => ({
  mockUseMutation: vi.fn(),
  mockQuery: vi.fn(),
  mockEvict: vi.fn(),
  mockAddResult: vi.fn(),
  mockEditResult: vi.fn(),
  mockDeleteResult: vi.fn(),
  selection: vi.fn(),
}));

vi.mock('@apollo/client/react', () => ({
  useMutation: (...args: unknown[]) => mockUseMutation(...args),
  useApolloClient: () => ({ query: mockQuery, cache: { evict: mockEvict } }),
}));

vi.mock('../../../../hooks', () => ({
  useCustomParams: () => ({ orgId: 'org-1', orgSeasonId: 'season-1', gameWeek: '4' }),
}));

vi.mock('../../../seasons/hooks/useOrgSeasonOptions', () => ({
  useOrgSeasonOptions: vi.fn(),
}));

vi.mock('../../forms/batch-result/BatchResultForm', () => ({
  default: ({
    defaultValues,
    originalCount,
    onSubmit,
  }: {
    defaultValues: { matches: unknown[] } | null;
    originalCount: number;
    onSubmit: (values: {
      date: Date;
      gameWeek: number;
      competitionId: string;
      orgSeasonId: string;
      matches: {
        _id?: string;
        homeTeam: string;
        awayTeam: string;
        homeGoals: number;
        awayGoals: number;
        kickoffTime: string;
      }[];
    }) => Promise<void>;
  }) => (
    <>
      <div
        data-testid="edit-round-defaults"
        data-match-count={defaultValues?.matches.length}
        data-original-count={originalCount}
      />
      <button
        data-testid="save-gameweek"
        onClick={() =>
          void onSubmit({
            date: new Date('2026-02-03T14:00:00.000Z'),
            gameWeek: 4,
            competitionId: selection().competitionId,
            orgSeasonId: selection().orgSeasonId,
            matches: [
              {
                _id: 'result-update',
                homeTeam: 'home-1',
                awayTeam: 'away-1',
                homeGoals: 3,
                awayGoals: 1,
                kickoffTime: '14:00',
              },
              {
                homeTeam: 'home-2',
                awayTeam: 'away-2',
                homeGoals: 2,
                awayGoals: 0,
                kickoffTime: '15:00',
              },
            ],
          })
        }
      />
    </>
  ),
}));

const makeResult = (id: string, gameWeek: number, overrides = {}) =>
  ({
    _id: id,
    date: '2026-01-01T12:00:00.000Z',
    gameWeek,
    competitionId: { _id: 'competition-1', name: 'League' },
    orgSeasonId: { _id: 'season-1' },
    homeTeam: { _id: 'home-1', teamName: 'Home' },
    awayTeam: { _id: 'away-1', teamName: 'Away' },
    homeGoals: 1,
    awayGoals: 0,
    kickoffTime: '12:00',
    isForfeit: false,
    isBye: false,
    decision: null,
    winnerSide: null,
    ...overrides,
  }) as T_FETCH_RESULTS['results'][number];

const CurrentLocation = () => {
  const location = useLocation();
  return <div data-testid="current-location">{location.pathname + location.search}</div>;
};

describe('EditGameweekResults', () => {
  beforeEach(() => {
    store.dispatch(clearAlert());
    mockAddResult.mockReset().mockResolvedValue({});
    mockEditResult.mockReset().mockResolvedValue({});
    mockDeleteResult.mockReset().mockResolvedValue({});
    mockQuery.mockReset().mockResolvedValue({});
    mockEvict.mockReset();
    selection
      .mockReset()
      .mockReturnValue({ competitionId: 'competition-1', orgSeasonId: 'season-1' });
    mockUseMutation.mockReset().mockImplementation((mutation: unknown) => {
      if (mutation === ADD_RESULT) return [mockAddResult, { loading: false }];
      if (mutation === EDIT_RESULT) return [mockEditResult, { loading: false }];
      if (mutation === DELETE_RESULT) return [mockDeleteResult, { loading: false }];
      throw new Error('Unexpected mutation');
    });
    vi.mocked(useOrgSeasonOptions).mockReturnValue({
      orgSeasonOptions: [],
      loading: false,
    } as never);
  });

  it('adds, updates, and deletes gameweek results and closes without navigating', async () => {
    render(
      <MemoryRouter initialEntries={['/results?filter=team-1']}>
        <TestWrapper>
          <EditGameweekResults
            seasonQueryId="default"
            gameweekResults={[
              makeResult('result-update', 4, { decision: 'PENALTIES', winnerSide: 'HOME' }),
              makeResult('result-delete', 4),
            ]}
          />
          <CurrentLocation />
        </TestWrapper>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /edit round/i }));
    expect(await screen.findByTestId('edit-round-defaults')).toHaveAttribute(
      'data-match-count',
      '2'
    );
    expect(screen.getByTestId('edit-round-defaults')).toHaveAttribute('data-original-count', '2');
    fireEvent.click(screen.getByTestId('save-gameweek'));

    await waitFor(() => expect(mockAddResult).toHaveBeenCalledTimes(1));
    expect(mockAddResult).toHaveBeenCalledWith({
      variables: {
        orgId: 'org-1',
        orgSeasonId: 'season-1',
        competitionId: 'competition-1',
        date: '2026-02-03T14:00:00.000Z',
        gameWeek: 4,
        homeTeam: 'home-2',
        awayTeam: 'away-2',
        homeGoals: 2,
        awayGoals: 0,
        kickoffTime: '15:00',
        decision: undefined,
        winnerSide: undefined,
        isForfeit: false,
        isBye: false,
      },
    });
    expect(mockEditResult).toHaveBeenCalledWith({
      variables: {
        orgId: 'org-1',
        resultId: 'result-update',
        orgSeasonId: 'season-1',
        competitionId: 'competition-1',
        date: '2026-02-03T14:00:00.000Z',
        kickoffTime: '14:00',
        gameWeek: 4,
        homeTeam: 'home-1',
        awayTeam: 'away-1',
        homeGoals: 3,
        awayGoals: 1,
        isForfeit: false,
        isBye: false,
        decision: 'PENALTIES',
        winnerSide: 'HOME',
      },
    });
    expect(mockDeleteResult).toHaveBeenCalledWith({
      variables: { orgId: 'org-1', resultId: 'result-delete' },
    });
    await waitFor(() => expect(screen.queryByTestId('save-gameweek')).not.toBeInTheDocument());
    expect(mockQuery).toHaveBeenCalledWith({
      query: FETCH_RESULTS,
      variables: { orgId: 'org-1', orgSeasonId: 'default', competitionId: 'competition-1' },
      fetchPolicy: 'network-only',
    });
    expect(mockQuery).toHaveBeenCalledWith({
      query: FETCH_LEAGUE_TABLES,
      variables: { orgId: 'org-1', orgSeasonId: 'default', compId: 'competition-1' },
      fetchPolicy: 'network-only',
    });
    expect(mockEvict).toHaveBeenCalledWith({
      id: 'ROOT_QUERY',
      fieldName: 'RESULTS',
      args: { orgId: 'org-1', orgSeasonId: 'season-1', competitionId: 'competition-1' },
    });
    expect(screen.getByTestId('current-location')).toHaveTextContent('/results?filter=team-1');
  });

  it('waits for all changes, refreshes, and reports partial failures', async () => {
    let finishUpdate: (() => void) | undefined;
    mockAddResult.mockRejectedValue(new Error('save failed'));
    mockEditResult.mockReturnValue(
      new Promise(resolve => {
        finishUpdate = () => resolve({});
      })
    );
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <MemoryRouter>
        <TestWrapper>
          <EditGameweekResults
            seasonQueryId="season-1"
            gameweekResults={[makeResult('result-update', 4), makeResult('result-delete', 4)]}
          />
        </TestWrapper>
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: /edit round/i }));
    fireEvent.click(await screen.findByTestId('save-gameweek'));
    await waitFor(() => expect(mockDeleteResult).toHaveBeenCalled());
    expect(mockQuery).not.toHaveBeenCalled();
    finishUpdate?.();
    await waitFor(() => expect(mockQuery).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryByTestId('save-gameweek')).not.toBeInTheDocument());
    expect(store.getState().alertsReducer.text).toContain('2 changes were saved and 1');
    consoleError.mockRestore();
  });

  it('refreshes both original and destination competitions when moving a round', async () => {
    selection.mockReturnValue({ competitionId: 'competition-2', orgSeasonId: 'season-2' });
    render(
      <MemoryRouter>
        <TestWrapper>
          <EditGameweekResults
            seasonQueryId="season-1"
            gameweekResults={[makeResult('result-update', 4), makeResult('result-delete', 4)]}
          />
        </TestWrapper>
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: /edit round/i }));
    fireEvent.click(await screen.findByTestId('save-gameweek'));
    await waitFor(() => expect(mockQuery).toHaveBeenCalledTimes(4));
    expect(mockQuery).toHaveBeenCalledWith({
      query: FETCH_RESULTS,
      variables: { orgId: 'org-1', orgSeasonId: 'season-1', competitionId: 'competition-1' },
      fetchPolicy: 'network-only',
    });
    expect(mockQuery).toHaveBeenCalledWith({
      query: FETCH_RESULTS,
      variables: { orgId: 'org-1', orgSeasonId: 'season-2', competitionId: 'competition-2' },
      fetchPolicy: 'network-only',
    });
    expect(mockAddResult).toHaveBeenCalledWith({
      variables: expect.objectContaining({
        orgSeasonId: 'season-2',
        competitionId: 'competition-2',
      }),
    });
  });
});
