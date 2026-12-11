import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { clearAlert, resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_TEAMS_BY_USER } from '../../../profile/graphql';
import { ADD_TEAM } from '../../../team/graphql';
import { FETCH_ORG, FETCH_ORG_TEAMS } from '../../graphql';
import OrgTeams from '../OrgTeams';

vi.unmock('@apollo/client/react');

const orgId = 'org-1';
const org = {
  __typename: 'Organization',
  _id: orgId,
  name: 'League',
  city: 'London',
  country: 'GB',
  website: null,
  yearFounded: null,
  competitions: [],
  badge: { __typename: 'UploadedImage', url: null, public_id: null },
};

function renderTeams(
  orgIds: string[] | null,
  mocks: React.ComponentProps<typeof MockedProvider>['mocks'],
  inactive = false
) {
  if (orgIds !== null) store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds }));
  render(
    <TestWrapper>
      <MockedProvider mocks={mocks}>
        <MemoryRouter initialEntries={[`/org/${orgId}${inactive ? '?orgTeams=1' : ''}`]}>
          <Routes>
            <Route path="/org/:orgId" element={<OrgTeams />} />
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
  vi.restoreAllMocks();
});

describe('adding a team from the teams tab', () => {
  it.each([{ orgIds: null }, { orgIds: [] }, { orgIds: ['another-org'] }])(
    'hides the opener for org IDs $orgIds',
    async ({ orgIds }) => {
      const fetchOrg = vi.fn(() => ({ data: { org } }));
      renderTeams(orgIds, [
        {
          request: { query: FETCH_ORG_TEAMS, variables: { orgId, includeInactive: false } },
          result: { data: { teams: [] } },
        },
        { request: { query: FETCH_ORG, variables: { orgId } }, result: fetchOrg },
      ]);

      expect(await screen.findByText('No active teams')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /add team/i })).not.toBeInTheDocument();
      expect(fetchOrg).not.toHaveBeenCalled();
    }
  );

  it('keeps the opener available when the team list fails to load', async () => {
    renderTeams(
      ['org-1'],
      [
        {
          request: { query: FETCH_ORG_TEAMS, variables: { orgId, includeInactive: false } },
          error: new Error('Teams unavailable'),
        },
      ]
    );

    expect(screen.getByRole('button', { name: /add team/i })).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('Teams unavailable')).toBeInTheDocument();
  });

  it.each([false, true])('shows the newly created team in the %s inactive view', async inactive => {
    const user = userEvent.setup();
    const fetchOrg = vi.fn(() => ({ data: { org } }));
    const variables = vi.fn(
      (input: Record<string, unknown>) =>
        input.orgId === orgId &&
        input.teamName === 'United' &&
        input.location === 'London' &&
        input.country === 'GB' &&
        input.isActive === !inactive
    );
    const newTeam = {
      __typename: 'Team',
      _id: 'team-1',
      teamName: 'United',
      isActive: !inactive,
      teamBadge: null,
      homeShirt: '#ffffff',
      awayShirt: '#000000',
    };
    renderTeams(
      ['org-1'],
      [
        {
          request: { query: FETCH_ORG_TEAMS, variables: { orgId, includeInactive: inactive } },
          result: { data: { teams: [] } },
        },
        { request: { query: FETCH_ORG, variables: { orgId } }, result: fetchOrg },
        {
          request: { query: ADD_TEAM, variables },
          result: {
            data: {
              team: {
                __typename: 'Team',
                teamName: 'United',
                location: 'London',
                country: 'GB',
                isActive: !inactive,
              },
            },
          },
        },
        {
          request: { query: FETCH_ORG_TEAMS, variables: { orgId, includeInactive: false } },
          result: { data: { teams: inactive ? [] : [newTeam] } },
        },
        {
          request: { query: FETCH_ORG_TEAMS, variables: { orgId, includeInactive: true } },
          result: { data: { teams: [newTeam] } },
        },
        { request: { query: FETCH_TEAMS_BY_USER }, result: { data: { teams: [] } } },
      ],
      inactive
    );

    expect(
      await screen.findByText(inactive ? 'No inactive teams' : 'No active teams')
    ).toBeInTheDocument();
    expect(fetchOrg).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /add team/i }));
    await user.type(await screen.findByRole('textbox', { name: /team name/i }), 'United');
    if (inactive) await user.click(screen.getByRole('switch'));
    const submit = screen.getByRole('button', { name: 'SUBMIT' });
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    expect(await screen.findByRole('link', { name: 'United' })).toHaveAttribute(
      'href',
      '/org/org-1/team/team-1'
    );
    expect(fetchOrg).toHaveBeenCalledOnce();
    expect(variables).toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
