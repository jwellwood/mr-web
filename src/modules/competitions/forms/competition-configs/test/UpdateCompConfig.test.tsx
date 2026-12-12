import '@testing-library/jest-dom/vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAlert, store } from '../../../../../store';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import {
  FETCH_ORG_SEASON,
  FETCH_ORG_SEASONS,
  UPDATE_COMPETITION_CONFIGS,
} from '../../../../seasons/graphql';
import { FETCH_LEAGUE_TABLES } from '../../../../tables/graphql';
import UpdateCompConfig from '../UpdateCompConfig';

const { mutate, close, mockUseMutation } = vi.hoisted(() => ({
  mutate: vi.fn(),
  close: vi.fn(),
  mockUseMutation: vi.fn(),
}));

vi.mock('@apollo/client/react', () => ({
  useMutation: (...args: unknown[]) => mockUseMutation(...args),
  useQuery: () => ({ data: { org: { competitions: [] } } }),
}));

vi.mock('../../../../../hooks', async importOriginal => {
  const actual = await importOriginal<typeof import('../../../../../hooks')>();
  return {
    ...actual,
    useCustomParams: () => ({ orgId: 'org-1', orgSeasonId: 'season-1' }),
  };
});

vi.mock('../UpdateCompConfigForm', () => ({
  default: ({
    onSubmit,
  }: {
    onSubmit: (data: { rounds: number; tiebreaker: 'GOAL_DIFFERENCE' }, close: () => void) => void;
  }) => (
    <button onClick={() => onSubmit({ rounds: 2, tiebreaker: 'GOAL_DIFFERENCE' }, close)}>
      Save configuration
    </button>
  ),
}));

function renderForm() {
  return render(
    <TestWrapper>
      <UpdateCompConfig
        seasonId="selected-season"
        competitionId="competition-1"
        numberOfTeams={0}
        numberOfCompetitions={1}
        seasonTeamIds={[]}
        seasonCompetitionConfigs={[]}
      />
    </TestWrapper>
  );
}

describe('UpdateCompConfig', () => {
  beforeEach(() => {
    mutate.mockReset();
    mockUseMutation.mockReset().mockReturnValue([mutate, { loading: false }]);
    close.mockReset();
    store.dispatch(clearAlert());
  });

  it('closes only after the save succeeds', async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    mutate.mockReturnValue(
      new Promise<void>(done => {
        resolve = done;
      })
    );
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Save configuration' }));
    expect(close).not.toHaveBeenCalled();
    expect(mutate).toHaveBeenCalledWith({
      variables: { orgId: 'org-1', seasonId: 'selected-season', competitionConfigs: [] },
    });
    expect(mockUseMutation).toHaveBeenCalledWith(
      UPDATE_COMPETITION_CONFIGS,
      expect.objectContaining({
        refetchQueries: [
          { query: FETCH_ORG_SEASONS, variables: { orgId: 'org-1' } },
          { query: FETCH_ORG_SEASON, variables: { orgId: 'org-1', seasonId: 'selected-season' } },
          {
            query: FETCH_LEAGUE_TABLES,
            variables: {
              orgId: 'org-1',
              orgSeasonId: 'selected-season',
              compId: 'competition-1',
            },
          },
        ],
      })
    );

    await act(async () => resolve());
    await waitFor(() => expect(close).toHaveBeenCalledOnce());
  });

  it('keeps the modal open and reports a failed save', async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    mutate.mockRejectedValue(new Error('Save failed'));
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Save configuration' }));
    await waitFor(() => expect(store.getState().alertsReducer.text).toBe('Save failed'));
    expect(close).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
