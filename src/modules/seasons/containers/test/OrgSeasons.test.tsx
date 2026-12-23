import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { alertsReducer, authReducer, setAuth } from '../../../../store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_ORG_TROPHIES } from '../../../trophies/graphql';
import { FETCH_ORG_SEASON, FETCH_ORG_SEASONS } from '../../graphql';
import OrgSeasons from '../OrgSeasons';

const seasons = [
  {
    _id: 'current',
    name: '2025/26',
    yearStarted: 2025,
    yearEnded: 2026,
    isCurrent: true,
    comment: null,
  },
  {
    _id: 'past',
    name: '2024/25',
    yearStarted: 2024,
    yearEnded: 2025,
    isCurrent: false,
    comment: null,
  },
];

function renderSeasons(orgIds: string[], failCurrent = false) {
  const store = configureStore({ reducer: { authReducer, alertsReducer } });
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds }));
  const trophyResults = seasons.map(season =>
    vi.fn(() => ({
      data: {
        trophies: [
          {
            _id: `trophy-${season._id}`,
            competitionId: 'competition-1',
            competitionName: `Cup ${season._id}`,
            winningTeamId: 'team-1',
            winningTeamName: 'Winners',
            runnerUpTeamId: 'team-2',
            runnerUpTeamName: 'Runners-up',
            year: String(season.yearEnded),
            comment: null,
          },
        ],
      },
    }))
  );
  const seasonResults = seasons.map(season =>
    vi.fn(() => ({
      data: {
        orgSeason: {
          ...season,
          teamIds: [{ _id: 'team-1', teamName: 'Winners' }],
          competitionConfigs: [
            {
              competitionId: { _id: 'competition-1', name: `League ${season._id}` },
              type: 'League',
              rounds: 2,
              relegationPositions: [],
              promotionPositions: [],
              splitIndexes: [],
              priority: 1,
              tiebreaker: 'GOAL_DIFFERENCE',
              teams: [{ teamId: { _id: 'team-1', teamName: 'Winners' }, startingPoints: 0 }],
            },
          ],
        },
      },
    }))
  );
  const mocks = [
    {
      request: { query: FETCH_ORG_SEASONS, variables: { orgId: 'org-1' } },
      result: { data: { orgSeasons: seasons } },
    },
    ...seasons.map((season, index) => ({
      request: { query: FETCH_ORG_TROPHIES, variables: { orgSeasonId: season._id } },
      result: trophyResults[index],
    })),
    ...seasons.map((season, index) => ({
      request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org-1', seasonId: season._id } },
      ...(index === 0 && failCurrent
        ? { error: new Error('Season unavailable') }
        : { result: seasonResults[index] }),
    })),
  ];

  render(
    <TestWrapper>
      <Provider store={store}>
        <MockedProvider mocks={mocks}>
          <MemoryRouter initialEntries={['/org/org-1']}>
            <Routes>
              <Route path="/org/:orgId" element={<OrgSeasons />} />
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </Provider>
    </TestWrapper>
  );
  return { trophyResults, seasonResults };
}

describe('OrgSeasons', () => {
  it.each([{ orgIds: [] }, { orgIds: ['another-org'] }])(
    'keeps trophy and season controls hidden for org IDs $orgIds',
    async ({ orgIds }) => {
      const user = userEvent.setup();
      const { trophyResults, seasonResults } = renderSeasons(orgIds);

      await user.click(await screen.findByRole('button', { name: /2025\/26/ }));
      expect(await screen.findByText('Cup current')).toBeInTheDocument();
      const table = screen.getByRole('table');
      expect(within(table).getAllByRole('columnheader')).toHaveLength(4);
      expect(within(table).getAllByRole('columnheader', { name: '' })).toHaveLength(2);
      expect(within(table).getByRole('columnheader', { name: 'Winner' })).toBeInTheDocument();
      expect(within(table).getByRole('columnheader', { name: 'Runner up' })).toBeInTheDocument();
      const trophyRow = within(table).getByRole('row', { name: /Cup current/ });
      expect(within(trophyRow).getByRole('link', { name: 'Winners' })).toHaveAttribute(
        'href',
        '/org/org-1/team/team-1'
      );
      expect(within(trophyRow).getByRole('link', { name: 'Runners-up' })).toHaveAttribute(
        'href',
        '/org/org-1/team/team-2'
      );
      expect(trophyResults[1]).not.toHaveBeenCalled();
      expect(screen.queryByRole('link', { name: 'Season Admin' })).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Add Result' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /edit season/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /add trophy/i })).not.toBeInTheDocument();
      expect(within(trophyRow).queryByRole('button', { name: /^edit$/i })).not.toBeInTheDocument();
      expect(seasonResults[0]).not.toHaveBeenCalled();
      expect(seasonResults[1]).not.toHaveBeenCalled();

      await user.click(screen.getByRole('button', { name: /2024\/25/ }));
      expect(await screen.findByText('Cup past')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /^go to season$/i })).toHaveAttribute(
        'href',
        '/org/org-1/org_season/past'
      );
      expect(screen.queryByRole('link', { name: 'Season Admin' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /add trophy/i })).not.toBeInTheDocument();
      expect(
        within(screen.getByRole('row', { name: /Cup past/ })).queryByRole('button', {
          name: /^edit$/i,
        })
      ).not.toBeInTheDocument();
    }
  );

  it('loads inline admin controls for the selected seasons', async () => {
    const user = userEvent.setup();
    const { trophyResults, seasonResults } = renderSeasons(['org-1']);

    await screen.findByRole('button', { name: /2025\/26/ });
    expect(seasonResults[0]).not.toHaveBeenCalled();
    expect(seasonResults[1]).not.toHaveBeenCalled();
    await user.click(await screen.findByRole('button', { name: /2025\/26/ }));
    expect(await screen.findByText('Cup current')).toBeInTheDocument();
    expect(await screen.findByText('Number of Competitions')).toBeInTheDocument();
    expect(screen.queryByText(/League current/)).not.toBeInTheDocument();
    expect(trophyResults[1]).not.toHaveBeenCalled();
    expect(seasonResults[1]).not.toHaveBeenCalled();
    expect(screen.queryByRole('link', { name: 'Add Result' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Add Round' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit season/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Edit Season' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Season Admin' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Results' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add trophy/i })).toBeInTheDocument();
    expect(
      within(screen.getByRole('row', { name: /Cup current/ })).getByRole('button', {
        name: /^edit$/i,
      })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /2024\/25/ }));
    expect(await screen.findByText('Cup past')).toBeInTheDocument();
    expect(screen.queryByText(/League past/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /edit season/i })).toHaveLength(2);
    expect(screen.getByRole('link', { name: /^go to season$/i })).toHaveAttribute(
      'href',
      '/org/org-1/org_season/past'
    );
    expect(screen.getAllByRole('button', { name: /add trophy/i })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: /^edit$/i })).toHaveLength(2);
  });

  it('shows a season query error while keeping its edit control available', async () => {
    const user = userEvent.setup();
    const { seasonResults } = renderSeasons(['org-1'], true);

    await user.click(await screen.findByRole('button', { name: /2025\/26/ }));
    expect((await screen.findAllByText('Season unavailable')).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /edit season/i })).toBeInTheDocument();
    expect(seasonResults[1]).not.toHaveBeenCalled();
  });
});
