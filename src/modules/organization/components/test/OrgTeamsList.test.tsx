import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_TEAM_ADMIN_VIEW } from '../../../admin/graphql';
import OrgTeams from '../../containers/OrgTeams';
import { FETCH_ORG_TEAMS, T_FETCH_ORG_TEAMS } from '../../graphql';

vi.mock('../../../admin/components/TeamAdminView', () => ({
  default: ({ data }: { data?: { team?: { teamName?: string } } }) =>
    data ? <div>Team admin: {data.team?.teamName}</div> : null,
}));

const teams: T_FETCH_ORG_TEAMS['teams'] = [
  {
    _id: 'active-team',
    teamName: 'Active Team',
    isActive: true,
    teamBadge: null,
    homeShirt: 'red',
    awayShirt: 'blue',
  },
  {
    _id: 'inactive-team',
    teamName: 'Inactive Team',
    isActive: false,
    teamBadge: null,
    homeShirt: 'red',
    awayShirt: 'blue',
  },
];

function renderTeams(orgIds: string[], teamId = 'active-team') {
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds }));
  const teamAdminResult = vi.fn(() => ({
    data: {
      team: {
        teamName: teams.find(team => team._id === teamId)?.teamName,
        teamAdminAccessCode: 'code',
        adminUsers: [],
      },
    },
  }));
  const mocks = [
    {
      request: { query: FETCH_ORG_TEAMS, variables: { orgId: 'org-1', includeInactive: false } },
      result: { data: { teams: teams.filter(team => team.isActive) } },
    },
    {
      request: { query: FETCH_ORG_TEAMS, variables: { orgId: 'org-1', includeInactive: true } },
      result: { data: { teams } },
    },
    {
      request: { query: FETCH_TEAM_ADMIN_VIEW, variables: { teamId } },
      result: teamAdminResult,
    },
  ];

  render(
    <TestWrapper>
      <MockedProvider mocks={mocks}>
        <MemoryRouter initialEntries={['/org/org-1']}>
          <Routes>
            <Route path="/org/:orgId" element={<OrgTeams />} />
            <Route path="/org/:orgId/team/:teamId" element={<div>Team page</div>} />
          </Routes>
        </MemoryRouter>
      </MockedProvider>
    </TestWrapper>
  );
  return teamAdminResult;
}

afterEach(() => {
  cleanup();
  store.dispatch(resetAuth());
});

describe('OrgTeamsList', () => {
  it.each([[], ['another-org']])(
    'shows links but no admin controls for org IDs %j',
    async orgIds => {
      const user = userEvent.setup();
      const teamAdminResult = renderTeams(orgIds);

      expect(await screen.findByRole('link', { name: 'Active Team' })).toHaveAttribute(
        'href',
        '/org/org-1/team/active-team'
      );
      expect(screen.queryByRole('button', { name: /^admin$/i })).not.toBeInTheDocument();
      await user.click(screen.getByRole('tab', { name: 'Inactive' }));
      expect(await screen.findByRole('link', { name: 'Inactive Team' })).toHaveAttribute(
        'href',
        '/org/org-1/team/inactive-team'
      );
      expect(screen.queryByRole('button', { name: /^admin$/i })).not.toBeInTheDocument();
      expect(teamAdminResult).not.toHaveBeenCalled();
    }
  );

  it.each([
    ['active-team', 'Active Team'],
    ['inactive-team', 'Inactive Team'],
  ])('opens admin details for %s without navigating', async (teamId, teamName) => {
    const user = userEvent.setup();
    const teamAdminResult = renderTeams(['org-1'], teamId);
    await screen.findByRole('link', { name: 'Active Team' });
    if (teamId === 'inactive-team') {
      await user.click(screen.getByRole('tab', { name: 'Inactive' }));
    }
    const teamLink = await screen.findByRole('link', { name: teamName });
    const row = teamLink.closest('li');
    expect(row).not.toBeNull();
    expect(teamAdminResult).not.toHaveBeenCalled();

    await user.click(within(row!).getByRole('button', { name: /^admin$/i }));

    expect(await screen.findByText(`Team admin: ${teamName}`)).toBeInTheDocument();
    expect(teamAdminResult).toHaveBeenCalledOnce();
    expect(teamLink).toBeInTheDocument();
    expect(screen.queryByText('Team page')).not.toBeInTheDocument();
  });

  it('navigates to the team page when an admin clicks the team name', async () => {
    const user = userEvent.setup();
    renderTeams(['org-1']);

    await user.click(await screen.findByRole('link', { name: 'Active Team' }));

    expect(screen.getByText('Team page')).toBeInTheDocument();
  });
});
