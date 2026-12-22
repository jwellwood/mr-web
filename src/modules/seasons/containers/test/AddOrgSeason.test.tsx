import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { clearAlert, resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_COMPETITIONS } from '../../../competitions/graphql';
import { FETCH_ORG, FETCH_ORG_TEAMS } from '../../../organization/graphql';
import { useOrgSetupChecklist } from '../../../organization/hooks/useOrgSetupChecklist';
import { ADD_ORG_SEASON, FETCH_ORG_SEASON, FETCH_ORG_SEASONS } from '../../graphql';
import OrgSeasons from '../OrgSeasons';

vi.unmock('@apollo/client/react');

const orgId = 'org-1';
const team = {
  __typename: 'Team',
  _id: 'team-1',
  teamName: 'United',
  isActive: true,
  teamBadge: null,
  homeShirt: '#ffffff',
  awayShirt: '#000000',
};
const competition = {
  __typename: 'Competition',
  _id: 'competition-1',
  name: 'League',
  competitionType: 'League',
  playersPerTeam: 11,
  matchMinutes: 90,
  isActive: true,
};
const newSeason = {
  __typename: 'OrgSeason',
  _id: 'season-1',
  name: '2026/27',
  yearStarted: 2026,
  yearEnded: 2027,
  isCurrent: true,
  comment: null,
};

function ChecklistStatus() {
  const { steps } = useOrgSetupChecklist();
  return <div data-testid="checklist-current-season">{steps[2].secondary}</div>;
}

function renderSeasons(
  orgIds: string[] | null,
  mocks: ComponentProps<typeof MockedProvider>['mocks'],
  checklist = false
) {
  if (orgIds !== null) store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds }));
  render(
    <TestWrapper>
      <MockedProvider mocks={mocks}>
        <MemoryRouter initialEntries={['/org/org-1']}>
          <Routes>
            <Route
              path="/org/:orgId"
              element={
                <>
                  {checklist && <ChecklistStatus />}
                  <OrgSeasons />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </MockedProvider>
    </TestWrapper>
  );
}

const emptySeasons = {
  request: { query: FETCH_ORG_SEASONS, variables: { orgId } },
  result: { data: { orgSeasons: [] } },
};

function optionMocks() {
  const teams = vi.fn(() => ({ data: { teams: [team] } }));
  const competitions = vi.fn(() => ({
    data: { org: { __typename: 'Organization', _id: orgId, competitions: [competition] } },
  }));
  return {
    teams,
    competitions,
    mocks: [
      {
        request: { query: FETCH_ORG_TEAMS, variables: { orgId, includeInactive: true } },
        result: teams,
      },
      { request: { query: FETCH_COMPETITIONS, variables: { orgId } }, result: competitions },
    ],
  };
}

async function completeForm(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /add season/i }));
  await user.click((await screen.findAllByRole('combobox'))[0]);
  await user.click(await screen.findByRole('option', { name: /United/ }));
  await user.keyboard('{Escape}');
  await user.click(screen.getAllByRole('combobox')[1]);
  await user.click(await screen.findByRole('option', { name: /League/ }));
  await user.keyboard('{Escape}');
  await user.click(screen.getByRole('switch'));
  const submit = screen.getByRole('button', { name: 'SUBMIT' });
  await waitFor(() => expect(submit).toBeEnabled());
  await user.click(submit);
}

afterEach(() => {
  cleanup();
  store.dispatch(resetAuth());
  store.dispatch(clearAlert());
  vi.restoreAllMocks();
});

describe('adding a season from the history tab', () => {
  it.each([{ orgIds: null }, { orgIds: [] }, { orgIds: ['another-org'] }])(
    'hides the opener for org IDs $orgIds',
    async ({ orgIds }) => {
      const options = optionMocks();
      renderSeasons(orgIds, [emptySeasons, ...options.mocks]);

      expect(await screen.findByText('No seasons yet.')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /add season/i })).not.toBeInTheDocument();
      expect(options.teams).not.toHaveBeenCalled();
      expect(options.competitions).not.toHaveBeenCalled();
    }
  );

  it('keeps the opener available while loading and when the seasons query fails', async () => {
    renderSeasons(
      ['org-1'],
      [
        {
          request: { query: FETCH_ORG_SEASONS, variables: { orgId } },
          error: new Error('Seasons unavailable'),
        },
      ]
    );

    expect(screen.getByRole('button', { name: /add season/i })).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('Seasons unavailable')).toBeInTheDocument();
  });

  it('loads options only on opening and refreshes the list and checklist after creation', async () => {
    const user = userEvent.setup();
    const options = optionMocks();
    const variables = vi.fn(
      (input: Record<string, unknown>) =>
        input.orgId === orgId &&
        input.isCurrent === true &&
        JSON.stringify(input.teamIds) === '["team-1"]' &&
        JSON.stringify(input.competitionIds) === '["competition-1"]'
    );
    const refreshed = vi.fn(() => ({ data: { orgSeasons: [newSeason] } }));
    renderSeasons(
      ['org-1'],
      [
        emptySeasons,
        ...options.mocks,
        {
          request: { query: FETCH_ORG, variables: { orgId } },
          result: {
            data: {
              org: {
                __typename: 'Organization',
                _id: orgId,
                name: 'League',
                website: null,
                yearFounded: null,
                city: null,
                country: null,
                badge: { __typename: 'UploadedImage', url: null, public_id: null },
                competitions: [competition],
              },
            },
          },
        },
        {
          request: { query: FETCH_ORG_TEAMS, variables: { orgId } },
          result: { data: { teams: [team] } },
        },
        {
          request: { query: ADD_ORG_SEASON, variables },
          result: { data: { season: { __typename: 'OrgSeason', _id: 'season-1' } } },
        },
        {
          request: { query: FETCH_ORG_SEASONS, variables: { orgId } },
          delay: 500,
          result: refreshed,
        },
        {
          request: { query: FETCH_ORG_SEASON, variables: { orgId, seasonId: 'season-1' } },
          result: { data: { orgSeason: { ...newSeason, teamIds: [], competitionConfigs: [] } } },
        },
      ],
      true
    );

    expect(await screen.findByText('No seasons yet.')).toBeInTheDocument();
    expect(screen.getByTestId('checklist-current-season')).toHaveTextContent('0 added');
    expect(options.teams).not.toHaveBeenCalled();
    expect(options.competitions).not.toHaveBeenCalled();
    await completeForm(user);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), {
      timeout: 5000,
    });
    expect(await screen.findByRole('button', { name: /2026\/27/ })).toBeInTheDocument();
    expect(screen.getByTestId('checklist-current-season')).toHaveTextContent('2026/27 added');
    expect(refreshed).toHaveBeenCalledOnce();
    expect(variables).toHaveBeenCalled();
    expect(options.teams).toHaveBeenCalledOnce();
    expect(store.getState().alertsReducer.type).toBe('success');
  });

  it('retains the form and reports a mutation failure', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const options = optionMocks();
    renderSeasons(
      ['org-1'],
      [
        emptySeasons,
        ...options.mocks,
        {
          request: { query: ADD_ORG_SEASON, variables: () => true },
          error: new Error('Save failed'),
        },
      ]
    );

    await screen.findByText('No seasons yet.');
    await completeForm(user);
    expect(await screen.findByText('Save failed')).toBeInTheDocument();
    expect(store.getState().alertsReducer.type).toBe('error');
    expect(within(screen.getByRole('dialog')).getByRole('switch')).toBeChecked();
  });

  it('reports option query errors inside the modal', async () => {
    const user = userEvent.setup();
    const options = optionMocks();
    renderSeasons(
      ['org-1'],
      [
        emptySeasons,
        {
          request: { query: FETCH_ORG_TEAMS, variables: { orgId, includeInactive: true } },
          error: new Error('Teams unavailable'),
        },
        options.mocks[1],
      ]
    );

    await user.click(screen.getByRole('button', { name: /add season/i }));
    expect(await screen.findByText('Teams unavailable')).toBeInTheDocument();
  });

  it('keeps the form open and reports a failed seasons refresh', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const options = optionMocks();
    renderSeasons(
      ['org-1'],
      [
        emptySeasons,
        ...options.mocks,
        {
          request: { query: ADD_ORG_SEASON, variables: () => true },
          result: { data: { season: { __typename: 'OrgSeason', _id: 'season-1' } } },
        },
        {
          request: { query: FETCH_ORG_SEASONS, variables: { orgId } },
          error: new Error('Refresh failed'),
        },
      ]
    );

    await screen.findByText('No seasons yet.');
    await completeForm(user);
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('switch')).toBeChecked();
  });
});
