import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_COMPETITIONS } from '../../../competitions/graphql';
import Competitions from '../Competitions';

const { mockCompetitionConfig } = vi.hoisted(() => ({ mockCompetitionConfig: vi.fn() }));
vi.mock('../../hooks/useCompetitionConfig', () => ({ default: mockCompetitionConfig }));
vi.mock('../../../competitions/containers/AddCompetition', () => ({
  default: () => <button>Add competition</button>,
}));
vi.mock('../../../competitions/containers/CompetitionInfo', () => ({
  default: ({ competitionId, seasonId }: { competitionId: string; seasonId: string }) => (
    <div>
      Details {competitionId} for {seasonId || 'no season'}
    </div>
  ),
}));
vi.mock('../ResultsWrapper', () => ({ default: () => <div>Matches</div> }));
vi.mock('../../../tables/containers/LeagueTableWrapper', () => ({
  default: () => <div>Tables</div>,
}));
vi.mock('../../../goalscorers/containers/Goalscorers', () => ({
  default: () => <div>Goalscorers</div>,
}));

function renderCompetitions(
  orgIds: string[],
  path = '/org/org-1',
  options: { unconfigured?: boolean; error?: boolean } = {}
) {
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds }));
  const result = vi.fn(() => ({
    data: {
      org: {
        _id: 'org-1',
        competitions: options.unconfigured
          ? [
              {
                _id: 'unconfigured',
                name: 'Inactive Cup',
                competitionType: 'Cup',
                playersPerTeam: 11,
                matchMinutes: 90,
                isActive: false,
              },
            ]
          : [],
      },
    },
  }));
  const mock = {
    request: { query: FETCH_COMPETITIONS, variables: { orgId: 'org-1' } },
    ...(options.error ? { error: new Error('Competition list unavailable') } : { result }),
  };
  render(
    <TestWrapper>
      <MockedProvider mocks={[mock]}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/org/:orgId" element={<Competitions />} />
            <Route path="/org/:orgId/org_season/:orgSeasonId" element={<Competitions />} />
          </Routes>
        </MemoryRouter>
      </MockedProvider>
    </TestWrapper>
  );
  return result;
}

afterEach(() => {
  cleanup();
  store.dispatch(resetAuth());
  mockCompetitionConfig.mockReset();
});

describe('competition controls', () => {
  it.each([{ orgIds: ['org-1'] }, { orgIds: [] }])(
    'shows an empty state when there are no visible competitions for org IDs $orgIds',
    async ({ orgIds }) => {
      mockCompetitionConfig.mockReturnValue({ competitionConfig: [], loading: false });
      renderCompetitions(orgIds);

      expect(await screen.findByText('No competitions yet')).toBeInTheDocument();
      if (orgIds.length) {
        expect(screen.getByRole('button', { name: 'Add competition' })).toBeInTheDocument();
      } else {
        expect(screen.queryByRole('button', { name: 'Add competition' })).not.toBeInTheDocument();
      }
      expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    }
  );

  it('does not show the empty state while loading or when the season query fails', () => {
    mockCompetitionConfig.mockReturnValue({ loading: true });
    renderCompetitions([]);
    expect(screen.queryByText('No competitions yet')).not.toBeInTheDocument();
    cleanup();

    mockCompetitionConfig.mockReturnValue({
      error: { message: 'Season unavailable' },
      loading: false,
    });
    renderCompetitions([]);
    expect(screen.getByText('Season unavailable')).toBeInTheDocument();
    expect(screen.queryByText('No competitions yet')).not.toBeInTheDocument();
  });

  it('does not show the empty state when the competition query fails', async () => {
    mockCompetitionConfig.mockReturnValue({ competitionConfig: [], loading: false });
    renderCompetitions(['org-1'], '/org/org-1', { error: true });

    expect(await screen.findByText('Competition list unavailable')).toBeInTheDocument();
    expect(screen.queryByText('No competitions yet')).not.toBeInTheDocument();
  });

  it('shows Details last and uses the selected competition and season', async () => {
    const user = userEvent.setup();
    mockCompetitionConfig.mockReturnValue({
      competitionConfig: [
        { name: 'League', id: 'league', competitionId: { _id: 'league' }, type: 'League' },
        { name: 'Cup', id: 'cup', competitionId: { _id: 'cup' }, type: 'Cup' },
      ],
      loading: false,
    });
    renderCompetitions(['org-1'], '/org/org-1/org_season/season-1');

    expect(screen.getByRole('button', { name: 'Add competition' })).toBeInTheDocument();
    await screen.findByRole('tab', { name: 'League' });
    expect(screen.queryByText('No competitions yet')).not.toBeInTheDocument();
    expect(screen.getAllByRole('tab').map(tab => tab.textContent)).toEqual([
      'League',
      'Cup',
      'Matches',
      'Tables',
      'Goalscorers',
      'Details',
    ]);
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(screen.getByText('Details league for season-1')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Cup' }));
    expect(screen.getByRole('tablist', { name: 'Cup' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Tables' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(screen.getByText('Details cup for season-1')).toBeInTheDocument();
  });

  it.each([{ orgIds: [] }, { orgIds: ['another-org'] }])(
    'hides unconfigured competitions for org IDs $orgIds',
    async ({ orgIds }) => {
      mockCompetitionConfig.mockReturnValue({
        competitionConfig: [
          { name: 'League', id: 'league', competitionId: { _id: 'league' }, type: 'League' },
        ],
        loading: false,
      });
      const fetchCompetitions = renderCompetitions(orgIds, '/org/org-1', { unconfigured: true });

      expect(screen.queryByRole('button', { name: 'Add competition' })).not.toBeInTheDocument();
      expect(screen.getByRole('tab', { name: 'League' })).toBeInTheDocument();
      await userEvent.click(screen.getByRole('tab', { name: 'Details' }));
      expect(screen.getByText('Details league for default')).toBeInTheDocument();
      expect(screen.queryByRole('tab', { name: 'Inactive Cup' })).not.toBeInTheDocument();
      expect(fetchCompetitions).not.toHaveBeenCalled();
    }
  );

  it('uses the default season for the organization competition view', async () => {
    mockCompetitionConfig.mockReturnValue({
      competitionConfig: [
        { name: 'League', id: 'league', competitionId: { _id: 'league' }, type: 'League' },
      ],
      loading: false,
    });
    renderCompetitions(['org-1']);

    await screen.findByRole('tab', { name: 'League' });
    await userEvent.click(screen.getByRole('tab', { name: 'Details' }));
    expect(screen.getByText('Details league for default')).toBeInTheDocument();
  });

  it('offers unconfigured inactive competitions when no season is available', async () => {
    mockCompetitionConfig.mockReturnValue({
      error: { message: 'Season unavailable' },
      loading: false,
    });
    renderCompetitions(['org-1'], '/org/org-1', { unconfigured: true });
    expect(screen.getByRole('button', { name: 'Add competition' })).toBeInTheDocument();
    expect(screen.getByText('Season unavailable')).toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: 'Inactive Cup' })).toBeInTheDocument();
    expect(screen.getByText('Details unconfigured for no season')).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Matches' })).not.toBeInTheDocument();
  });

  it('reports an organization competition query error while retaining configured tabs', async () => {
    mockCompetitionConfig.mockReturnValue({
      competitionConfig: [
        { name: 'League', id: 'league', competitionId: { _id: 'league' }, type: 'League' },
      ],
      loading: false,
    });
    renderCompetitions(['org-1'], '/org/org-1', { error: true });
    expect(await screen.findByText('Competition list unavailable')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'League' })).toBeInTheDocument();
  });
});
