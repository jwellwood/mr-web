import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Suspense } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_COMPETITIONS } from '../../../competitions/graphql';
import { FETCH_ORG_SEASONS } from '../../../seasons/graphql';
import { FETCH_RESULTS } from '../../graphql';
import Competitions from '../Competitions';

vi.mock('../../hooks/useCompetitionConfig', () => ({
  default: () => ({
    competitionConfig: [
      {
        id: 'competition-1',
        name: 'League',
        competitionId: { _id: 'competition-1', name: 'League' },
        type: 'League',
        rounds: 2,
      },
    ],
    loading: false,
  }),
}));
vi.mock('../../../competitions/containers/AddCompetition', () => ({ default: () => null }));
vi.mock('../../../competitions/containers/EditCompetition', () => ({ default: () => null }));
vi.mock('../BatchConfirmResults', () => ({
  default: () => <button>Confirm round</button>,
}));

function renderCompetitions(orgIds: string[], seasonId?: string) {
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds }));
  const resultSeasonId = seasonId ?? 'current-season';
  render(
    <TestWrapper>
      <MockedProvider
        mocks={[
          {
            request: { query: FETCH_COMPETITIONS, variables: { orgId: 'org-1' } },
            result: { data: { org: { _id: 'org-1', competitions: [] } } },
          },
          {
            request: {
              query: FETCH_RESULTS,
              variables: {
                orgId: 'org-1',
                orgSeasonId: seasonId ?? 'default',
                competitionId: 'competition-1',
              },
            },
            result: {
              data: {
                results: [
                  {
                    _id: 'result-1',
                    date: '2020-01-01',
                    kickoffTime: '10:00',
                    gameWeek: 1,
                    competitionId: { _id: 'competition-1', name: 'League' },
                    homeTeam: { _id: 'home', teamName: 'Home' },
                    awayTeam: { _id: 'away', teamName: 'Away' },
                    homeGoals: 1,
                    awayGoals: 0,
                    decision: null,
                    winnerSide: null,
                    isForfeit: false,
                    isBye: false,
                    homeGoalscorers: [],
                    awayGoalscorers: [],
                    resultStatus: 'SUBMITTED',
                    submittedByTeam: null,
                    confirmedByTeam: null,
                    orgSeasonId: { _id: resultSeasonId },
                  },
                ],
              },
            },
          },
          {
            request: { query: FETCH_ORG_SEASONS, variables: { orgId: 'org-1' } },
            result: { data: { orgSeasons: [] } },
          },
        ]}
      >
        <MemoryRouter
          initialEntries={[seasonId ? `/org/org-1/org_season/${seasonId}` : '/org/org-1']}
        >
          <Suspense fallback={<div>Loading</div>}>
            <Routes>
              <Route path="/org/:orgId" element={<Competitions />} />
              <Route path="/org/:orgId/org_season/:orgSeasonId" element={<Competitions />} />
            </Routes>
          </Suspense>
        </MemoryRouter>
      </MockedProvider>
    </TestWrapper>
  );
}

beforeEach(() => {
  HTMLElement.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  store.dispatch(resetAuth());
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});

describe('shared competition results administration', () => {
  it.each([{ seasonId: undefined }, { seasonId: 'past-season' }])(
    'shows round controls for an organization admin with season $seasonId',
    async ({ seasonId }) => {
      renderCompetitions(['org-1'], seasonId);

      expect(await screen.findByRole('button', { name: 'Confirm round' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^edit round$/i })).toBeInTheDocument();
    }
  );

  it('does not expose round controls to users from another organization', async () => {
    renderCompetitions(['another-org']);

    expect(await screen.findByText(/Round 1/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirm round' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^edit round$/i })).not.toBeInTheDocument();
  });

  it('opens the round modal without toggling its accordion', async () => {
    renderCompetitions(['org-1']);
    const edit = await screen.findByRole('button', { name: /^edit round$/i });
    const summary = screen.getByRole('button', { name: /round 1/i });
    expect(summary).toHaveAttribute('aria-expanded', 'true');
    expect(
      within(summary).queryByRole('button', { name: /^edit round$/i })
    ).not.toBeInTheDocument();
    fireEvent.click(edit);
    expect(await screen.findByText('Edit Round Results')).toBeInTheDocument();
    expect(summary).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByRole('combobox', { name: 'Season' })).not.toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByRole('combobox', { name: 'Competition' })).not.toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });
});
