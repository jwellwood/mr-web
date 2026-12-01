import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_ORG_SEASON } from '../../../seasons/graphql';
import { FETCH_GOALSCORER_LEADERBOARD } from '../../graphql';
import Goalscorers from '../Goalscorers';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

function seasonMock(seasonId = 'season-1') {
  return {
    request: {
      query: FETCH_ORG_SEASON,
      variables: { orgId: 'org-1', seasonId },
    },
    maxUsageCount: 2,
    result: {
      data: {
        orgSeason: {
          _id: seasonId,
          name: 'Season',
          yearStarted: 2024,
          yearEnded: 2025,
          isCurrent: true,
          comment: null,
          teamIds: [{ _id: 'team-1', teamName: 'Team A' }],
          competitionConfigs: [
            {
              competitionId: { _id: 'competition-1', name: 'League A' },
              type: 'LEAGUE',
              rounds: null,
              relegationPositions: [],
              promotionPositions: [],
              splitIndexes: [],
              priority: 1,
              tiebreaker: null,
              teams: [],
            },
          ],
        },
      },
    },
  };
}

function leaderboardRequest(page: number, teamId: string, orgSeasonId = 'season-1') {
  return {
    query: FETCH_GOALSCORER_LEADERBOARD,
    variables: {
      orgId: 'org-1',
      orgSeasonId,
      competitionId: 'competition-1',
      teamId,
      page,
      limit: 20,
    },
  };
}

function leaderboardMock(page: number, teamId: string, playerName: string, orgSeasonId?: string) {
  return {
    request: leaderboardRequest(page, teamId, orgSeasonId),
    result: {
      data: {
        data: {
          entries: [
            {
              goals: 3,
              player: { _id: `player-${page}`, name: playerName },
              team: { _id: 'team-1', teamName: 'Team A', badgeUrl: null },
            },
          ],
          total: teamId === 'all' ? 21 : 1,
          page,
          totalPages: teamId === 'all' ? 2 : 1,
        },
      },
    },
  };
}

function renderLeaderboard(
  mocks: ComponentProps<typeof MockedProvider>['mocks'],
  path = '/org/org-1/season-1'
) {
  return render(
    <TestWrapper>
      <MockedProvider mocks={mocks}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route
              path="/org/:orgId/:orgSeasonId?"
              element={<Goalscorers competitionId="competition-1" />}
            />
          </Routes>
        </MemoryRouter>
      </MockedProvider>
    </TestWrapper>
  );
}

describe('Goalscorers', () => {
  it('loads the leaderboard, changes page, and resets to page one after filtering', async () => {
    const user = userEvent.setup();
    renderLeaderboard([
      seasonMock(),
      leaderboardMock(1, 'all', 'Alice'),
      leaderboardMock(2, 'all', 'Bob'),
      leaderboardMock(1, 'team-1', 'Carol'),
    ]);

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.queryByText('NO_DATA.GOALSCORERS')).not.toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Alice' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
    expect(await screen.findByRole('link', { name: 'Bob' })).toBeInTheDocument();

    await user.click(await screen.findByText('League A'));
    await user.click(screen.getByRole('combobox', { name: 'FILTERS.TEAMS' }));
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Team A' }));
    await user.click(screen.getByRole('button', { name: 'FILTERS.APPLY' }));

    const carol = await screen.findByRole('link', { name: 'Carol' });
    const row = carol.closest('tr');
    if (!row) throw new Error('Carol row not found');
    expect(within(row).getByRole('cell', { name: '1' })).toBeInTheDocument();
  });

  it('uses the default season when none is present in the route', async () => {
    renderLeaderboard(
      [seasonMock('default'), leaderboardMock(1, 'all', 'Alice', 'default')],
      '/org/org-1'
    );

    expect(await screen.findByRole('link', { name: 'Alice' })).toBeInTheDocument();
  });

  it('shows a leaderboard query error', async () => {
    renderLeaderboard([
      seasonMock(),
      { request: leaderboardRequest(1, 'all'), error: new Error('Leaderboard unavailable') },
    ]);

    expect(await screen.findByText('Leaderboard unavailable')).toBeInTheDocument();
  });
});
