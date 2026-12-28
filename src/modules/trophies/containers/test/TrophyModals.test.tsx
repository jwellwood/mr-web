import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { alertsReducer, authReducer, setAuth } from '../../../../store';
import { theme } from '../../../../theme';
import PlayerTrophiesView from '../../../players/components/player-honors/PlayerTrophiesView';
import PlayerTrophies from '../../../players/containers/PlayerTrophies';
import { FETCH_PLAYER_TROPHIES } from '../../../players/graphql';
import { FETCH_SEASONS } from '../../../teamseasons/graphql';
import TrophiesView from '../../components/TrophiesView';
import {
  ADD_TROPHY,
  DELETE_TROPHY,
  EDIT_TROPHY,
  FETCH_TROPHIES,
  FETCH_TROPHY,
} from '../../graphql';
import Trophies from '../Trophies';

vi.unmock('@apollo/client/react');

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

const trophy = {
  _id: 'trophy-1',
  orgTrophyId: null,
  name: 'Cup',
  season: '2023/24',
  opponent: null,
  year: '2024',
  isFinal: false,
  isWinner: true,
  comment: 'Original comment',
};

const seasonsMock = {
  request: { query: FETCH_SEASONS, variables: { teamId: 'team-1' } },
  result: {
    data: {
      seasons: [
        {
          _id: 'season-1',
          name: '2023/24',
          yearStarted: 2023,
          yearEnded: 2024,
          leaguePosition: null,
          totalFinalPositions: null,
          division: null,
        },
      ],
    },
  },
};

const trophiesMock = {
  request: { query: FETCH_TROPHIES, variables: { teamId: 'team-1' } },
  result: { data: { trophies: [] } },
};
const trophyMock = {
  request: { query: FETCH_TROPHY, variables: { trophyId: 'trophy-1' } },
  result: { data: { trophy } },
};

function renderTrophies({
  view,
  mocks = [],
  adminTeamIds = ['team-1'],
  managed = false,
  teamTrophies = [trophy],
  liveList = false,
}: {
  view: 'list' | 'detail' | 'player';
  mocks?: ComponentProps<typeof MockedProvider>['mocks'];
  adminTeamIds?: string[];
  managed?: boolean;
  teamTrophies?: (typeof trophy)[];
  liveList?: boolean;
}) {
  const store = configureStore({ reducer: { alertsReducer, authReducer } });
  store.dispatch(
    setAuth({ roles: [AUTH_ROLES.USER, AUTH_ROLES.TEAM_ADMIN], teamIds: adminTeamIds })
  );

  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider
          mocks={[
            ...(view === 'list'
              ? []
              : [
                  {
                    ...trophyMock,
                    result: {
                      data: {
                        trophy: { ...trophy, orgTrophyId: managed ? 'org-trophy-1' : null },
                      },
                    },
                  },
                ]),
            ...mocks,
          ]}
        >
          <MemoryRouter
            initialEntries={[
              view === 'player'
                ? '/org/org-1/team/team-1/player/player-1'
                : '/org/org-1/team/team-1?team=3&history=1',
            ]}
          >
            <Routes>
              <Route
                path="/org/:orgId/team/:teamId"
                element={
                  liveList ? (
                    <Trophies />
                  ) : (
                    <TrophiesView
                      data={{ trophies: view === 'list' ? [] : teamTrophies }}
                      loading={false}
                    />
                  )
                }
              />
              <Route
                path="/org/:orgId/team/:teamId/player/:playerId"
                element={
                  liveList ? (
                    <PlayerTrophies />
                  ) : (
                    <PlayerTrophiesView data={{ trophies: [trophy] }} loading={false} />
                  )
                }
              />
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </ThemeProvider>
    </Provider>
  );
  return store;
}

async function submitAdd(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'PAGE.ADD_TROPHY' }));
  await user.type(await screen.findByLabelText(/FORMS\.LABELS\.NAME/), 'New Cup');
  await user.click(screen.getByRole('combobox', { name: 'FORMS.LABELS.SEASON' }));
  await user.click(screen.getByRole('option', { name: '2023/24' }));
  const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
  await waitFor(() => expect(submit).toBeEnabled());
  await user.click(submit);
}

async function openEdit(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: /Cup/ }));
  await screen.findByText('Original comment');
  await user.click(screen.getByRole('button', { name: 'PAGE.EDIT_TROPHY' }));
  return screen.findByLabelText(/FORMS\.LABELS\.COMMENT/);
}

async function submitEdit(user: ReturnType<typeof userEvent.setup>) {
  const comment = await openEdit(user);
  await user.clear(comment);
  await user.type(comment, 'Updated comment');
  const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
  await waitFor(() => expect(submit).toBeEnabled());
  await user.click(submit);
}

async function confirmDelete(user: ReturnType<typeof userEvent.setup>) {
  await openEdit(user);
  await user.click(screen.getByRole('button', { expanded: false }));
  await user.click(screen.getByTestId('delete-modal-trigger'));
  await user.click(screen.getByRole('button', { name: 'BUTTONS.DELETE' }));
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('team trophy modals', () => {
  it('only shows Add to a team administrator, including in the empty state', () => {
    renderTrophies({ view: 'list', adminTeamIds: ['team-2'] });
    expect(screen.queryByRole('button', { name: 'PAGE.ADD_TROPHY' })).not.toBeInTheDocument();
    cleanup();

    renderTrophies({ view: 'list' });
    expect(screen.getByRole('button', { name: 'PAGE.ADD_TROPHY' })).toBeInTheDocument();
    expect(screen.getByText('NO_DATA.TROPHIES')).toBeInTheDocument();
  });

  it.each(['detail', 'player'] as const)(
    'opens trophy details from the %s list and only shows Edit to the team administrator',
    async view => {
      const user = userEvent.setup();
      renderTrophies({ view, adminTeamIds: ['team-2'] });
      await user.click(screen.getByRole('button', { name: /Cup/ }));
      expect(await screen.findByText('Original comment')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'PAGE.EDIT_TROPHY' })).not.toBeInTheDocument();
      cleanup();

      renderTrophies({ view });
      await user.click(screen.getByRole('button', { name: /Cup/ }));
      expect(await screen.findByRole('button', { name: 'PAGE.EDIT_TROPHY' })).toBeInTheDocument();
    }
  );

  it.each(['date', 'competition', 'type'] as const)(
    'opens the selected trophy when ordered by %s',
    async order => {
      const user = userEvent.setup();
      const other = { ...trophy, _id: 'trophy-2', name: 'League', comment: 'League comment' };
      renderTrophies({
        view: 'detail',
        teamTrophies: [trophy, other],
        mocks: [
          {
            request: { query: FETCH_TROPHY, variables: { trophyId: 'trophy-2' } },
            result: { data: { trophy: other } },
          },
        ],
      });

      if (order !== 'date') {
        await user.click(screen.getByRole('combobox', { name: 'FILTERS.ORDER.LABEL' }));
        await user.click(
          screen.getByRole('option', {
            name: order === 'competition' ? 'FILTERS.ORDER.COMPETITION' : 'FILTERS.ORDER.TYPE',
          })
        );
      }

      await user.click(screen.getByRole('button', { name: /League/ }));
      expect(await screen.findByText('League comment')).toBeInTheDocument();
    }
  );

  it('adds a trophy with the selected season and closes the modal after success', async () => {
    const user = userEvent.setup();
    const refetchTrophies = vi.fn(() => trophiesMock.result);
    const variables = vi.fn(
      (input: Record<string, unknown>) =>
        input.teamId === 'team-1' &&
        input.seasonId === 'season-1' &&
        input.name === 'New Cup' &&
        input.year === String(new Date().getFullYear()) &&
        input.isWinner === true &&
        input.isFinal === false
    );
    const store = renderTrophies({
      view: 'list',
      mocks: [
        seasonsMock,
        {
          request: { query: ADD_TROPHY, variables },
          result: { data: { trophy: { _id: 'new-trophy' } } },
        },
        { ...trophiesMock, result: refetchTrophies },
      ],
    });

    await submitAdd(user);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(refetchTrophies).toHaveBeenCalled());
    expect(variables).toHaveBeenCalled();
    expect(store.getState().alertsReducer.type).toBe('success');
  });

  it('keeps the add modal open when the mutation fails', async () => {
    const user = userEvent.setup();
    const store = renderTrophies({
      view: 'list',
      mocks: [
        seasonsMock,
        {
          request: { query: ADD_TROPHY, variables: () => true },
          error: new Error('Add failed'),
        },
      ],
    });

    await submitAdd(user);

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByLabelText(/FORMS\.LABELS\.NAME/)).toHaveValue('New Cup');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('saves edited trophy details and closes the modal after success', async () => {
    const user = userEvent.setup();
    const refetchTrophies = vi.fn(() => trophiesMock.result);
    const refetchTrophy = vi.fn(() => ({
      data: { trophy: { ...trophy, comment: 'Updated comment' } },
    }));
    const variables = vi.fn(
      (input: Record<string, unknown>) =>
        input.teamId === 'team-1' &&
        input.trophyId === 'trophy-1' &&
        input.seasonId === 'season-1' &&
        input.name === 'Cup' &&
        input.year === String(new Date('2024').getFullYear()) &&
        input.comment === 'Updated comment'
    );
    const store = renderTrophies({
      view: 'detail',
      mocks: [
        seasonsMock,
        {
          request: { query: EDIT_TROPHY, variables },
          result: { data: { trophy: { _id: 'trophy-1' } } },
        },
        { ...trophiesMock, result: refetchTrophies },
        { ...trophyMock, result: refetchTrophy },
      ],
    });

    await submitEdit(user);

    await waitFor(() =>
      expect(screen.queryByLabelText(/FORMS\.LABELS\.COMMENT/)).not.toBeInTheDocument()
    );
    await waitFor(() => {
      expect(refetchTrophies).toHaveBeenCalled();
      expect(refetchTrophy).toHaveBeenCalled();
    });
    expect(await screen.findByText('Updated comment')).toBeInTheDocument();
    expect(variables).toHaveBeenCalled();
    expect(store.getState().alertsReducer.type).toBe('success');
  });

  it('preserves the edit form when saving fails', async () => {
    const user = userEvent.setup();
    const store = renderTrophies({
      view: 'detail',
      mocks: [
        seasonsMock,
        { request: { query: EDIT_TROPHY, variables: () => true }, error: new Error('Save failed') },
      ],
    });

    await submitEdit(user);

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByLabelText(/FORMS\.LABELS\.COMMENT/)).toHaveValue('Updated comment');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('only allows comments for organization-managed trophies', async () => {
    const user = userEvent.setup();
    renderTrophies({ view: 'detail', managed: true, mocks: [seasonsMock] });

    expect(await openEdit(user)).toHaveValue('Original comment');
    expect(screen.queryByLabelText(/FORMS\.LABELS\.NAME/)).not.toBeInTheDocument();
    expect(screen.queryByTestId('delete-modal-trigger')).not.toBeInTheDocument();
    expect(screen.getByText('FORMS.SUMMARY.MANAGED_BY_ORGANIZATION')).toBeInTheDocument();
  });

  it('shows a season loading error instead of leaving the edit modal spinning', async () => {
    const user = userEvent.setup();
    renderTrophies({
      view: 'detail',
      mocks: [{ request: seasonsMock.request, error: new Error('Seasons unavailable') }],
    });

    await user.click(screen.getByRole('button', { name: /Cup/ }));
    await user.click(await screen.findByRole('button', { name: 'PAGE.EDIT_TROPHY' }));
    expect(await screen.findByText('Seasons unavailable')).toBeInTheDocument();
  });

  it('shows an empty state when no seasons are available for editing', async () => {
    const user = userEvent.setup();
    renderTrophies({
      view: 'detail',
      mocks: [{ request: seasonsMock.request, result: { data: { seasons: [] } } }],
    });

    await user.click(screen.getByRole('button', { name: /Cup/ }));
    await user.click(await screen.findByRole('button', { name: 'PAGE.EDIT_TROPHY' }));
    expect(await screen.findByText('NO_DATA.SEASONS')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('closes both modals after deleting a trophy without navigating away', async () => {
    const user = userEvent.setup();
    const result = vi.fn(() => ({ data: { trophy: { _id: 'trophy-1' } } }));
    const store = renderTrophies({
      view: 'detail',
      mocks: [
        seasonsMock,
        {
          request: {
            query: DELETE_TROPHY,
            variables: { teamId: 'team-1', trophyId: 'trophy-1' },
          },
          result,
        },
        trophiesMock,
      ],
    });

    await confirmDelete(user);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: /Cup/ })).toBeInTheDocument();
    expect(result).toHaveBeenCalledTimes(1);
    expect(store.getState().alertsReducer.type).toBe('success');
  });

  it('keeps the edit modal open when deletion fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const store = renderTrophies({
      view: 'detail',
      mocks: [
        seasonsMock,
        {
          request: {
            query: DELETE_TROPHY,
            variables: { teamId: 'team-1', trophyId: 'trophy-1' },
          },
          error: new Error('Delete failed'),
        },
      ],
    });

    await confirmDelete(user);

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByLabelText(/FORMS\.LABELS\.COMMENT/)).toBeInTheDocument();
  });

  it('refreshes player honors after deleting from a player trophy', async () => {
    const user = userEvent.setup();
    const refetchPlayerTrophies = vi.fn(() => ({ data: { trophies: [] } }));
    renderTrophies({
      view: 'player',
      mocks: [
        seasonsMock,
        {
          request: {
            query: DELETE_TROPHY,
            variables: { teamId: 'team-1', trophyId: 'trophy-1' },
          },
          result: { data: { trophy: { _id: 'trophy-1' } } },
        },
        trophiesMock,
        {
          request: { query: FETCH_PLAYER_TROPHIES, variables: { playerId: 'player-1' } },
          result: refetchPlayerTrophies,
        },
      ],
    });

    await confirmDelete(user);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(refetchPlayerTrophies).toHaveBeenCalled());
  });

  it.each(['detail', 'player'] as const)(
    'removes the deleted trophy from the active %s list',
    async view => {
      const user = userEvent.setup();
      const listRequest =
        view === 'detail'
          ? { query: FETCH_TROPHIES, variables: { teamId: 'team-1' } }
          : { query: FETCH_PLAYER_TROPHIES, variables: { playerId: 'player-1' } };
      renderTrophies({
        view,
        liveList: true,
        mocks: [
          { request: listRequest, result: { data: { trophies: [trophy] } } },
          seasonsMock,
          {
            request: {
              query: DELETE_TROPHY,
              variables: { teamId: 'team-1', trophyId: 'trophy-1' },
            },
            result: { data: { trophy: { _id: 'trophy-1' } } },
          },
          { request: listRequest, result: { data: { trophies: [] } } },
          ...(view === 'player' ? [trophiesMock] : []),
        ],
      });

      await confirmDelete(user);

      expect(await screen.findByText('NO_DATA.TROPHIES')).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Cup/ })).not.toBeInTheDocument();
    }
  );

  it.each(['detail', 'player'] as const)(
    'keeps the presentation open with refreshed details after editing from the active %s list',
    async view => {
      const user = userEvent.setup();
      const listRequest =
        view === 'detail'
          ? { query: FETCH_TROPHIES, variables: { teamId: 'team-1' } }
          : { query: FETCH_PLAYER_TROPHIES, variables: { playerId: 'player-1' } };
      const updated = { ...trophy, comment: 'Updated comment' };
      const refetchList = vi.fn(() => ({ data: { trophies: [updated] } }));
      renderTrophies({
        view,
        liveList: true,
        mocks: [
          { request: listRequest, result: { data: { trophies: [trophy] } } },
          seasonsMock,
          {
            request: { query: EDIT_TROPHY, variables: () => true },
            result: { data: { trophy: { _id: 'trophy-1' } } },
          },
          { request: listRequest, result: refetchList, delay: 100 },
          { ...trophyMock, result: { data: { trophy: updated } } },
          ...(view === 'player' ? [trophiesMock] : []),
        ],
      });

      await submitEdit(user);

      await waitFor(() =>
        expect(screen.queryByLabelText(/FORMS\.LABELS\.COMMENT/)).not.toBeInTheDocument()
      );
      await waitFor(() => expect(refetchList).toHaveBeenCalled());
      expect(await screen.findByText('Updated comment')).toBeInTheDocument();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    }
  );

  it('refreshes player honors after editing from a player trophy', async () => {
    const user = userEvent.setup();
    const refetchPlayerTrophies = vi.fn(() => ({ data: { trophies: [] } }));
    renderTrophies({
      view: 'player',
      mocks: [
        seasonsMock,
        {
          request: { query: EDIT_TROPHY, variables: () => true },
          result: { data: { trophy: { _id: 'trophy-1' } } },
        },
        trophiesMock,
        trophyMock,
        {
          request: { query: FETCH_PLAYER_TROPHIES, variables: { playerId: 'player-1' } },
          result: refetchPlayerTrophies,
        },
      ],
    });

    await submitEdit(user);

    await waitFor(() => expect(refetchPlayerTrophies).toHaveBeenCalled());
  });
});
