import '@testing-library/jest-dom/vitest';
import { useQuery } from '@apollo/client/react';
import { MockedProvider } from '@apollo/client/testing/react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { clearAlert, resetAuth, setAuth } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_ORG } from '../../../organization/graphql';
import { FETCH_ORG_SEASON } from '../../../seasons/graphql';
import {
  ADD_COMPETITION,
  DELETE_COMPETITION,
  EDIT_COMPETITION,
  FETCH_COMPETITION,
  FETCH_COMPETITIONS,
} from '../../graphql';
import AddCompetition from '../AddCompetition';
import EditCompetition from '../EditCompetition';

vi.unmock('@apollo/client/react');

const competition = {
  __typename: 'Competition',
  _id: 'competition-1',
  name: 'League',
  competitionType: 'League',
  matchMinutes: 90,
  playersPerTeam: 11,
  isActive: true,
  winners: [],
};
const org = {
  __typename: 'Organization',
  _id: 'org-1',
  name: 'League Organization',
  website: null,
  yearFounded: null,
  city: null,
  country: null,
  badge: { __typename: 'UploadedImage', url: null, public_id: null },
  competitions: [competition],
};
const orgVariables = { orgId: 'org-1' };
const fetchCompetition = {
  request: { query: FETCH_COMPETITION, variables: { compId: 'competition-1' } },
  result: { data: { competition } },
};
const refreshMocks = [
  {
    request: { query: FETCH_COMPETITIONS, variables: orgVariables },
    result: {
      data: { org: { __typename: 'Organization', _id: 'org-1', competitions: [competition] } },
    },
  },
  {
    request: { query: FETCH_ORG, variables: orgVariables },
    result: { data: { org } },
  },
];
const seasonRefresh = {
  request: { query: FETCH_ORG_SEASON, variables: { orgId: 'org-1', seasonId: 'season-1' } },
  result: {
    data: {
      orgSeason: {
        _id: 'season-1',
        name: 'Season',
        yearStarted: 2025,
        yearEnded: 2026,
        isCurrent: true,
        comment: null,
        teamIds: [],
        competitionConfigs: [],
      },
    },
  },
};

function OrganizationCompetitions() {
  const { data } = useQuery(FETCH_ORG, { variables: orgVariables });
  return <div>{data?.org.competitions.map(item => item.name).join(', ')}</div>;
}

function renderModal(
  view: 'add' | 'edit',
  mocks: React.ComponentProps<typeof MockedProvider>['mocks'],
  onDeleted?: () => void,
  orgIds = ['org-1'],
  observeOrg = false
) {
  store.dispatch(setAuth({ roles: [AUTH_ROLES.USER], orgIds }));
  render(
    <TestWrapper>
      <MockedProvider mocks={mocks}>
        <MemoryRouter initialEntries={['/org/org-1']}>
          <Routes>
            <Route
              path="/org/:orgId"
              element={
                view === 'add' ? (
                  <>
                    {observeOrg && <OrganizationCompetitions />}
                    <AddCompetition />
                  </>
                ) : (
                  <>
                    <div>Organization page</div>
                    <EditCompetition
                      competitionId="competition-1"
                      seasonId="season-1"
                      onDeleted={onDeleted}
                    />
                  </>
                )
              }
            />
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

describe('competition modals', () => {
  it('creates a competition, refreshes the lists and closes the modal', async () => {
    const user = userEvent.setup();
    const add = vi.fn(() => ({ data: { ADD_COMPETITION: { _id: 'new-competition' } } }));
    const newCompetition = { ...competition, _id: 'new-competition', name: 'New League' };
    const refreshCompetitions = vi.fn(() => ({
      data: {
        org: {
          __typename: 'Organization',
          _id: 'org-1',
          competitions: [competition, newCompetition],
        },
      },
    }));
    const refreshOrg = vi.fn(() => ({
      data: { org: { ...org, competitions: [competition, newCompetition] } },
    }));
    renderModal(
      'add',
      [
        refreshMocks[1],
        {
          request: {
            query: ADD_COMPETITION,
            variables: {
              orgId: 'org-1',
              name: 'New League',
              competitionType: 'League',
              matchMinutes: 0,
              playersPerTeam: 0,
              isActive: true,
            },
          },
          result: add,
        },
        { ...refreshMocks[0], result: refreshCompetitions },
        { ...refreshMocks[1], result: refreshOrg },
      ],
      undefined,
      ['org-1'],
      true
    );

    await screen.findByText('League');
    await user.click(screen.getByRole('button', { name: /add competition/i }));
    await user.type(screen.getByRole('textbox', { name: /name/i }), 'New League');
    await user.click(screen.getByRole('combobox', { name: /type/i }));
    await user.click(screen.getByRole('option', { name: 'League' }));
    await user.click(screen.getByRole('button', { name: 'SUBMIT' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(add).toHaveBeenCalledOnce();
    expect(refreshCompetitions).toHaveBeenCalledOnce();
    expect(refreshOrg).toHaveBeenCalledOnce();
    expect(await screen.findByText('League, New League')).toBeInTheDocument();
  });

  it('keeps the add modal open and displays mutation errors', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderModal('add', [
      {
        request: {
          query: ADD_COMPETITION,
          variables: {
            orgId: 'org-1',
            name: 'New League',
            competitionType: 'League',
            matchMinutes: 0,
            playersPerTeam: 0,
            isActive: true,
          },
        },
        error: new Error('Creation rejected'),
      },
    ]);

    await user.click(screen.getByRole('button', { name: /add competition/i }));
    await user.type(screen.getByRole('textbox', { name: /name/i }), 'New League');
    await user.click(screen.getByRole('combobox', { name: /type/i }));
    await user.click(screen.getByRole('option', { name: 'League' }));
    await user.click(screen.getByRole('button', { name: 'SUBMIT' }));

    expect(await screen.findByText('Creation rejected')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('edits the selected competition and refreshes the season before closing', async () => {
    const user = userEvent.setup();
    const edit = vi.fn(() => ({
      data: { EDIT_COMPETITION: { ...competition, name: 'Updated League' } },
    }));
    const refreshedSeason = vi.fn(() => seasonRefresh.result);
    renderModal('edit', [
      fetchCompetition,
      {
        request: {
          query: EDIT_COMPETITION,
          variables: {
            compId: 'competition-1',
            orgId: 'org-1',
            name: 'Updated League',
            competitionType: 'League',
            matchMinutes: 90,
            playersPerTeam: 11,
            isActive: true,
          },
        },
        result: edit,
      },
      fetchCompetition,
      ...refreshMocks,
      { ...seasonRefresh, result: refreshedSeason },
    ]);

    await user.click(screen.getByRole('button', { name: /edit competition/i }));
    const name = await screen.findByRole('textbox', { name: /name/i });
    await user.clear(name);
    await user.type(name, 'Updated League');
    await user.click(screen.getByRole('button', { name: 'SUBMIT' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(edit).toHaveBeenCalledOnce();
    expect(refreshedSeason).toHaveBeenCalledOnce();
  });

  it('displays an edit query error instead of loading indefinitely', async () => {
    const user = userEvent.setup();
    renderModal('edit', [
      { request: fetchCompetition.request, error: new Error('Competition unavailable') },
    ]);

    await user.click(screen.getByRole('button', { name: /edit competition/i }));
    expect(await screen.findByText('Competition unavailable')).toBeInTheDocument();
  });

  it('keeps the edit modal open when the mutation fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderModal('edit', [
      fetchCompetition,
      {
        request: {
          query: EDIT_COMPETITION,
          variables: {
            compId: 'competition-1',
            orgId: 'org-1',
            name: 'Updated League',
            competitionType: 'League',
            matchMinutes: 90,
            playersPerTeam: 11,
            isActive: true,
          },
        },
        error: new Error('Edit rejected'),
      },
    ]);

    await user.click(screen.getByRole('button', { name: /edit competition/i }));
    const name = await screen.findByRole('textbox', { name: /name/i });
    await user.clear(name);
    await user.type(name, 'Updated League');
    await user.click(screen.getByRole('button', { name: 'SUBMIT' }));

    expect(await screen.findByText('Edit rejected')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('deletes from the editor without using browser history', async () => {
    const user = userEvent.setup();
    const deleted = vi.fn();
    renderModal(
      'edit',
      [
        fetchCompetition,
        {
          request: {
            query: DELETE_COMPETITION,
            variables: { orgId: 'org-1', competitionId: 'competition-1' },
          },
          result: { data: { DELETE_COMPETITION: { _id: 'competition-1' } } },
        },
        ...refreshMocks,
        seasonRefresh,
      ],
      deleted
    );

    await user.click(screen.getByRole('button', { name: /edit competition/i }));
    await screen.findByRole('textbox', { name: /name/i });
    await user.click(screen.getByRole('button', { expanded: false }));
    await user.click(screen.getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByText('Organization page')).toBeInTheDocument();
    expect(deleted).toHaveBeenCalledOnce();
  });

  it('keeps the editor open and reports a failed deletion', async () => {
    const user = userEvent.setup();
    const deleted = vi.fn();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderModal(
      'edit',
      [
        fetchCompetition,
        {
          request: {
            query: DELETE_COMPETITION,
            variables: { orgId: 'org-1', competitionId: 'competition-1' },
          },
          error: new Error('Deletion rejected'),
        },
      ],
      deleted
    );

    await user.click(screen.getByRole('button', { name: /edit competition/i }));
    await screen.findByRole('textbox', { name: /name/i });
    await user.click(screen.getByRole('button', { expanded: false }));
    await user.click(screen.getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(await screen.findByRole('textbox', { name: /name/i })).toBeInTheDocument();
    expect(deleted).not.toHaveBeenCalled();
  });
});
