import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { clearAlert, resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import {
  DELETE_COMPETITION,
  EDIT_COMPETITION,
  FETCH_COMPETITION,
  FETCH_COMPETITIONS,
} from '../../../competitions/graphql';
import { FETCH_ORG } from '../../../organization/graphql';
import Competitions from '../Competitions';

vi.unmock('@apollo/client/react');

const { mockCompetitionConfig } = vi.hoisted(() => ({ mockCompetitionConfig: vi.fn() }));
vi.mock('../../hooks/useCompetitionConfig', () => ({ default: mockCompetitionConfig }));
vi.mock('../ResultsWrapper', () => ({ default: () => <div>Matches content</div> }));
vi.mock('../../../tables/containers/LeagueTableWrapper', () => ({
  default: () => <div>Tables content</div>,
}));
vi.mock('../../../goalscorers/containers/Goalscorers', () => ({
  default: () => <div>Goalscorers content</div>,
}));

const league = {
  __typename: 'Competition',
  _id: 'league',
  name: 'League',
  competitionType: 'League',
  playersPerTeam: 11,
  matchMinutes: 90,
  isActive: true,
  winners: [],
};
const inactive = { ...league, _id: 'inactive', name: 'Inactive Cup', isActive: false };
const configured = {
  id: 'league',
  name: 'League',
  competitionId: { _id: 'league', name: 'League' },
  type: 'League',
  priority: 1,
};

function competitionsMock(competitions: (typeof league)[]) {
  return {
    request: { query: FETCH_COMPETITIONS, variables: { orgId: 'org-1' } },
    result: { data: { org: { __typename: 'Organization', _id: 'org-1', competitions } } },
  };
}

function orgMock(competitions: (typeof league)[]) {
  return {
    request: { query: FETCH_ORG, variables: { orgId: 'org-1' } },
    result: {
      data: {
        org: {
          __typename: 'Organization',
          _id: 'org-1',
          name: 'Organization',
          website: null,
          yearFounded: null,
          city: null,
          country: null,
          badge: { __typename: 'UploadedImage', url: null, public_id: null },
          competitions,
        },
      },
    },
  };
}

function renderTabs(
  orgIds: string[],
  mocks: ComponentProps<typeof MockedProvider>['mocks'],
  path = '/org/org-1'
) {
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds }));
  render(
    <TestWrapper>
      <MockedProvider mocks={mocks}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/org/:orgId" element={<Competitions />} />
            <Route path="/org/:orgId/org_season/:orgSeasonId" element={<Competitions />} />
          </Routes>
        </MemoryRouter>
      </MockedProvider>
    </TestWrapper>
  );
}

afterEach(() => {
  cleanup();
  store.dispatch(resetAuth());
  store.dispatch(clearAlert());
  mockCompetitionConfig.mockReset();
  vi.restoreAllMocks();
});

describe('competition details tabs', () => {
  it('loads public details on demand without exposing unconfigured competitions or edit', async () => {
    const user = userEvent.setup();
    const fetchDetails = vi.fn(() => ({ data: { competition: league } }));
    mockCompetitionConfig.mockReturnValue({ competitionConfig: [configured], loading: false });
    renderTabs(
      ['another-org'],
      [
        competitionsMock([league, inactive]),
        {
          request: { query: FETCH_COMPETITION, variables: { compId: 'league' } },
          result: fetchDetails,
        },
      ]
    );

    expect(await screen.findByText('Matches content')).toBeInTheDocument();
    expect(fetchDetails).not.toHaveBeenCalled();
    expect(screen.queryByRole('tab', { name: 'Inactive Cup' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(await screen.findByText('Players / Team')).toBeInTheDocument();
    expect(fetchDetails).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: /edit competition/i })).not.toBeInTheDocument();
  });

  it('shows details query errors instead of a form', async () => {
    const user = userEvent.setup();
    mockCompetitionConfig.mockReturnValue({ competitionConfig: [configured], loading: false });
    renderTabs(
      [],
      [
        {
          request: { query: FETCH_COMPETITION, variables: { compId: 'league' } },
          error: new Error('Details unavailable'),
        },
      ]
    );

    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(await screen.findByText('Details unavailable')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit competition/i })).not.toBeInTheDocument();
  });

  it('lets admins edit an inactive unconfigured competition without a current season', async () => {
    const user = userEvent.setup();
    const updated = { ...inactive, name: 'Updated Cup' };
    mockCompetitionConfig.mockReturnValue({
      error: new Error('No current season'),
      loading: false,
    });
    renderTabs(
      ['org-1'],
      [
        competitionsMock([inactive]),
        {
          request: { query: FETCH_COMPETITION, variables: { compId: 'inactive' } },
          result: { data: { competition: inactive } },
        },
        {
          request: {
            query: EDIT_COMPETITION,
            variables: {
              compId: 'inactive',
              orgId: 'org-1',
              name: 'Updated Cup',
              competitionType: 'League',
              matchMinutes: 90,
              playersPerTeam: 11,
              isActive: false,
            },
          },
          result: { data: { EDIT_COMPETITION: updated } },
        },
        {
          request: { query: FETCH_COMPETITION, variables: { compId: 'inactive' } },
          result: { data: { competition: updated } },
        },
        competitionsMock([updated]),
        orgMock([updated]),
      ]
    );

    expect(await screen.findByRole('tab', { name: 'Inactive Cup' })).toBeInTheDocument();
    expect(screen.getByText('No current season')).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: /edit competition/i }));
    const name = await screen.findByRole('textbox', { name: /name/i });
    await user.clear(name);
    await user.type(name, 'Updated Cup');
    await user.click(screen.getByRole('button', { name: 'SUBMIT' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByRole('tab', { name: 'Updated Cup' })).toBeInTheDocument();
    expect(store.getState().alertsReducer.type).toBe('success');
  });

  it('removes a deleted unconfigured competition from the tabs', async () => {
    const user = userEvent.setup();
    mockCompetitionConfig.mockReturnValue({ competitionConfig: [], loading: false });
    renderTabs(
      ['org-1'],
      [
        competitionsMock([inactive]),
        {
          request: { query: FETCH_COMPETITION, variables: { compId: 'inactive' } },
          result: { data: { competition: inactive } },
        },
        {
          request: {
            query: DELETE_COMPETITION,
            variables: { orgId: 'org-1', competitionId: 'inactive' },
          },
          result: { data: { DELETE_COMPETITION: { _id: 'inactive' } } },
        },
        competitionsMock([]),
        orgMock([]),
      ]
    );

    await user.click(await screen.findByRole('button', { name: /edit competition/i }));
    await screen.findByRole('textbox', { name: /name/i });
    await user.click(screen.getByRole('button', { expanded: false }));
    await user.click(screen.getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
    expect(await screen.findByRole('button', { name: /add competition/i })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Inactive Cup' })).not.toBeInTheDocument();
  });
});
