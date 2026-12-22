import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLES } from '../../../../constants';
import { alertsReducer, authReducer, setAuth } from '../../../../store';
import { theme } from '../../../../theme';
import { FETCH_PLAYERS_FOR_MATCH_INPUT } from '../../../matches/graphql';
import SeasonAwards from '../../../teamseasons/components/SeasonAwards';
import {
  ADD_AWARD,
  DELETE_AWARD,
  EDIT_AWARD,
  FETCH_AWARD,
  FETCH_AWARDS,
  FETCH_AWARDS_BY_PLAYER,
} from '../../graphql';
import Awards from '../Awards';
import PlayerAwards from '../PlayerAwards';

vi.unmock('@apollo/client/react');
vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

const award = {
  _id: 'award-1',
  awardName: 'Player of the Year',
  winners: [{ _id: 'player-1', name: 'Alex' }],
  awardValue: null,
  comment: 'Original comment',
};
const awardsMock = {
  request: { query: FETCH_AWARDS, variables: { seasonId: 'season-1' } },
  result: { data: { awards: [award] } },
};
const awardMock = {
  request: { query: FETCH_AWARD, variables: { awardId: 'award-1' } },
  result: { data: { award } },
};
const playersMock = {
  request: {
    query: FETCH_PLAYERS_FOR_MATCH_INPUT,
    variables: { teamId: 'team-1', seasonId: 'season-1' },
  },
  result: { data: { players: [] } },
};
const playerAwardsMock = {
  request: { query: FETCH_AWARDS_BY_PLAYER, variables: { playerId: 'player-1' } },
  result: {
    data: {
      awards: [
        {
          _id: 'award-1',
          season: '2023/24',
          awardName: award.awardName,
          awardValue: null,
          comment: award.comment,
        },
      ],
    },
  },
};

function renderAwards({
  view = 'season',
  admin = true,
  mocks = [],
  empty = false,
}: {
  view?: 'season' | 'season-page' | 'player';
  admin?: boolean;
  mocks?: ComponentProps<typeof MockedProvider>['mocks'];
  empty?: boolean;
} = {}) {
  const store = configureStore({ reducer: { alertsReducer, authReducer } });
  store.dispatch(
    setAuth({
      roles: [AUTH_ROLES.USER, AUTH_ROLES.TEAM_ADMIN],
      teamIds: [admin ? 'team-1' : 'another-team'],
    })
  );
  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider
          mocks={[
            view !== 'player'
              ? { ...awardsMock, result: { data: { awards: empty ? [] : [award] } } }
              : playerAwardsMock,
            awardMock,
            playersMock,
            ...mocks,
          ]}
        >
          <MemoryRouter
            initialEntries={[
              view === 'season'
                ? '/team/team-1'
                : view === 'season-page'
                  ? '/team/team-1/season/season-1'
                  : '/team/team-1/player/player-1',
            ]}
          >
            <Routes>
              <Route path="/team/:teamId" element={<SeasonAwards seasonId="season-1" />} />
              <Route path="/team/:teamId/season/:seasonId" element={<Awards />} />
              <Route path="/team/:teamId/player/:playerId" element={<PlayerAwards />} />
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </ThemeProvider>
    </Provider>
  );
  return store;
}

async function openEdit(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('button', { name: /Player of the Year/ }));
  await user.click(await screen.findByRole('button', { name: 'PAGES.EDIT_AWARD' }));
  return screen.findByLabelText(/FORM\.LABELS\.COMMENT/);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('award modals', () => {
  it('renders award winners without block elements inside a paragraph', async () => {
    renderAwards();

    const button = await screen.findByRole('button', { name: /Player of the Year/ });
    const winner = within(button).getByText('Alex');
    const paragraph = winner.closest('p');
    expect(paragraph).not.toBeNull();
    expect(paragraph?.querySelector('div')).toBeNull();
    expect(winner.parentElement).toHaveStyle({ display: 'block' });
    expect(within(button).getByText('Original comment')).toBeInTheDocument();
  });

  it('only offers add to the team administrator in an empty season', async () => {
    renderAwards({ admin: false, empty: true });
    expect(await screen.findByText('NO_DATA.AWARDS')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'PAGES.ADD_AWARD' })).not.toBeInTheDocument();
    cleanup();
    renderAwards({ empty: true });
    expect(await screen.findByRole('button', { name: 'PAGES.ADD_AWARD' })).toBeInTheDocument();
  });

  it.each(['season', 'season-page'] as const)(
    'opens details from %s and restricts edit to the team administrator',
    async view => {
      const user = userEvent.setup();
      renderAwards({ view, admin: false });
      await user.click(await screen.findByRole('button', { name: /Player of the Year/ }));
      const dialog = await screen.findByRole('dialog');
      expect(await within(dialog).findByText('Original comment')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'PAGES.EDIT_AWARD' })).not.toBeInTheDocument();
      cleanup();
      renderAwards({ view });
      await user.click(await screen.findByRole('button', { name: /Player of the Year/ }));
      expect(await screen.findByRole('button', { name: 'PAGES.EDIT_AWARD' })).toBeInTheDocument();
    }
  );

  it.each([false, true])(
    'shows the season name and no edit button in player honors (admin: %s)',
    async admin => {
      const user = userEvent.setup();
      renderAwards({ view: 'player', admin });
      await user.click(await screen.findByRole('button', { name: /Player of the Year/ }));
      const dialog = await screen.findByRole('dialog');
      expect(await within(dialog).findByText('Alex - 2023/24')).toBeInTheDocument();
      expect(within(dialog).getByText('Original comment')).toBeInTheDocument();
      expect(
        within(dialog).queryByRole('button', { name: 'PAGES.EDIT_AWARD' })
      ).not.toBeInTheDocument();
    }
  );

  it('adds an award to the accordion season and closes on success', async () => {
    const user = userEvent.setup();
    const variables = vi.fn((input: Record<string, unknown>) => {
      return (
        input.teamId === 'team-1' && input.seasonId === 'season-1' && input.awardName === 'MVP'
      );
    });
    const refetch = vi.fn(() => awardsMock.result);
    const store = renderAwards({
      empty: true,
      mocks: [
        {
          request: { query: ADD_AWARD, variables },
          result: { data: { ADD_AWARD: { _id: 'new' } } },
        },
        { ...awardsMock, result: refetch },
      ],
    });
    await user.click(screen.getByRole('button', { name: 'PAGES.ADD_AWARD' }));
    await user.type(await screen.findByLabelText(/FORM\.LABELS\.AWARD_NAME/), 'MVP');
    await user.click(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
    await waitFor(() => expect(refetch).toHaveBeenCalled());
    expect(variables).toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.queryByLabelText(/FORM\.LABELS\.AWARD_NAME/)).not.toBeInTheDocument()
    );
  });

  it('keeps the add form open when saving fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const store = renderAwards({
      empty: true,
      mocks: [{ request: { query: ADD_AWARD, variables: () => true }, error: new Error('Failed') }],
    });
    await user.click(screen.getByRole('button', { name: 'PAGES.ADD_AWARD' }));
    await user.type(await screen.findByLabelText(/FORM\.LABELS\.AWARD_NAME/), 'MVP');
    await user.click(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByLabelText(/FORM\.LABELS\.AWARD_NAME/)).toHaveValue('MVP');
  });

  it.each(['season', 'season-page'] as const)(
    'edits from %s using the selected season ID',
    async view => {
      const user = userEvent.setup();
      const variables = vi.fn((input: Record<string, unknown>) => {
        return (
          input.awardId === 'award-1' && input.teamId === 'team-1' && input.comment === 'Updated'
        );
      });
      const refetchSeason = vi.fn(() => awardsMock.result);
      const refetchAward = vi.fn(() => ({ data: { award: { ...award, comment: 'Updated' } } }));
      const store = renderAwards({
        view,
        mocks: [
          {
            request: { query: EDIT_AWARD, variables },
            result: { data: { EDIT_AWARD: { _id: 'award-1' } } },
          },
          { ...awardsMock, result: refetchSeason },
          { ...awardMock, result: refetchAward },
        ],
      });
      const comment = await openEdit(user);
      await user.clear(comment);
      await user.type(comment, 'Updated');
      await user.click(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' }));
      await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
      await waitFor(() => expect(refetchSeason).toHaveBeenCalled());
      expect(await screen.findByText('Updated')).toBeInTheDocument();
      expect(variables).toHaveBeenCalled();
    }
  );

  it('keeps the edit form open when saving fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const store = renderAwards({
      mocks: [
        { request: { query: EDIT_AWARD, variables: () => true }, error: new Error('Failed') },
      ],
    });
    const comment = await openEdit(user);
    await user.clear(comment);
    await user.type(comment, 'Updated');
    await user.click(screen.getByRole('button', { name: 'BUTTONS.SUBMIT' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByLabelText(/FORM\.LABELS\.COMMENT/)).toHaveValue('Updated');
  });

  it('deletes an award and closes both modals without navigating', async () => {
    const user = userEvent.setup();
    const deleted = vi.fn(() => ({ data: { award: { _id: 'award-1' } } }));
    const playerQueryVariables = vi.fn(() => true);
    const store = renderAwards({
      mocks: [
        {
          request: { query: DELETE_AWARD, variables: { teamId: 'team-1', awardId: 'award-1' } },
          result: deleted,
        },
        awardsMock,
        {
          request: { query: FETCH_AWARDS_BY_PLAYER, variables: playerQueryVariables },
          result: playerAwardsMock.result,
        },
      ],
    });
    await openEdit(user);
    await user.click(screen.getByRole('button', { expanded: false }));
    await user.click(screen.getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'BUTTONS.DELETE' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('success'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(deleted).toHaveBeenCalledOnce();
    expect(playerQueryVariables).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Player of the Year/ })).toBeInTheDocument();
  });
});
