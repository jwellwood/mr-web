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
import SeasonsView from '../../components/SeasonsView';
import {
  ADD_SEASON,
  DELETE_SEASON,
  EDIT_SEASON,
  FETCH_SEASON,
  FETCH_SEASONS,
  FETCH_SEASONS_POSITION,
} from '../../graphql';

vi.unmock('@apollo/client/react');

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
  };
});

vi.mock('../../hooks/useSeasonStats', () => ({
  useSeasonStats: () => ({ data: undefined, loading: false, error: undefined }),
}));
vi.mock('../../components/SeasonAwards', () => ({ default: () => <div>awards</div> }));

const season = {
  _id: 'season-1',
  name: '2023/24',
  yearStarted: '2023-08-01T00:00:00.000Z',
  yearEnded: '2024-05-01T00:00:00.000Z',
  leaguePosition: 3,
  totalFinalPositions: 20,
  division: null,
  comment: 'Original comment',
  orgSeasonId: null,
};

const positionRow = {
  seasonId: 'season-1',
  name: '2023/24',
  position: 3,
  totalFinalPositions: 20,
  division: null,
};

const positionsMock = {
  request: { query: FETCH_SEASONS_POSITION, variables: { teamId: 'team-1' } },
  result: { data: { position: [positionRow] } },
};
const seasonsMock = {
  request: { query: FETCH_SEASONS, variables: { teamId: 'team-1' } },
  result: { data: { seasons: [] } },
};
const seasonMock = {
  request: { query: FETCH_SEASON, variables: { seasonId: 'season-1' } },
  result: { data: { season } },
};

function renderSeasons({
  mocks = [],
  adminTeamIds = ['team-1'],
  positions = [positionRow],
}: {
  mocks?: ComponentProps<typeof MockedProvider>['mocks'];
  adminTeamIds?: string[];
  positions?: (typeof positionRow)[];
} = {}) {
  const store = configureStore({ reducer: { alertsReducer, authReducer } });
  store.dispatch(
    setAuth({ roles: [AUTH_ROLES.USER, AUTH_ROLES.TEAM_ADMIN], teamIds: adminTeamIds })
  );

  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider mocks={[seasonMock, ...mocks]}>
          <MemoryRouter initialEntries={['/team/team-1']}>
            <Routes>
              <Route
                path="/team/:teamId"
                element={<SeasonsView data={{ position: positions }} loading={false} />}
              />
            </Routes>
          </MemoryRouter>
        </MockedProvider>
      </ThemeProvider>
    </Provider>
  );
  return store;
}

async function openEdit(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /2023\/24/ }));
  await user.click(await screen.findByRole('button', { name: 'PAGES.EDIT_SEASON' }));
  return screen.findByLabelText(/FORM\.LABELS\.COMMENT/);
}

async function submitEdit(user: ReturnType<typeof userEvent.setup>) {
  const comment = await openEdit(user);
  await user.clear(comment);
  await user.type(comment, 'Updated comment');
  const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
  await waitFor(() => expect(submit).toBeEnabled());
  await user.click(submit);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('team season modals', () => {
  it('only shows Add to a team administrator, including in the empty state', () => {
    renderSeasons({ adminTeamIds: ['team-2'], positions: [] });
    expect(screen.queryByRole('button', { name: 'PAGES.ADD_SEASON' })).not.toBeInTheDocument();
    cleanup();

    renderSeasons({ positions: [] });
    expect(screen.getByRole('button', { name: 'PAGES.ADD_SEASON' })).toBeInTheDocument();
    expect(screen.getByText('NO_DATA.SEASONS')).toBeInTheDocument();
  });

  it('shows the Edit opener inside the season accordion only to a team administrator', async () => {
    const user = userEvent.setup();
    renderSeasons({ adminTeamIds: ['team-2'] });
    await user.click(screen.getByRole('button', { name: /2023\/24/ }));
    expect(await screen.findByText('HEADERS.SUMMARY')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'PAGES.EDIT_SEASON' })).not.toBeInTheDocument();
    cleanup();

    renderSeasons();
    await user.click(screen.getByRole('button', { name: /2023\/24/ }));
    expect(await screen.findByRole('button', { name: 'PAGES.EDIT_SEASON' })).toBeInTheDocument();
  });

  it('adds a season and closes the modal after success', async () => {
    const user = userEvent.setup();
    const refetchPositions = vi.fn(() => positionsMock.result);
    const variables = vi.fn((input: Record<string, unknown>) => input.teamId === 'team-1');
    const store = renderSeasons({
      positions: [],
      mocks: [
        {
          request: { query: ADD_SEASON, variables },
          result: { data: { season: { _id: 'new-season', name: '2024/25' } } },
        },
        { ...positionsMock, result: refetchPositions },
        seasonsMock,
      ],
    });

    await user.click(screen.getByRole('button', { name: 'PAGES.ADD_SEASON' }));
    const comment = await screen.findByLabelText(/FORM\.LABELS\.COMMENT/);
    await user.type(comment, 'New season');
    const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(refetchPositions).toHaveBeenCalled());
    expect(variables).toHaveBeenCalled();
    expect(store.getState().alertsReducer.type).toBe('success');
  });

  it('keeps the add modal open when the mutation fails', async () => {
    const user = userEvent.setup();
    const store = renderSeasons({
      positions: [],
      mocks: [
        { request: { query: ADD_SEASON, variables: () => true }, error: new Error('Add failed') },
      ],
    });

    await user.click(screen.getByRole('button', { name: 'PAGES.ADD_SEASON' }));
    await user.type(await screen.findByLabelText(/FORM\.LABELS\.COMMENT/), 'New season');
    const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
    await waitFor(() => expect(submit).toBeEnabled());
    await user.click(submit);

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByLabelText(/FORM\.LABELS\.COMMENT/)).toHaveValue('New season');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('saves an edited season using the accordion season id and closes the modal', async () => {
    const user = userEvent.setup();
    const refetchSeason = vi.fn(() => ({
      data: { season: { ...season, comment: 'Updated comment' } },
    }));
    const variables = vi.fn(
      (input: Record<string, unknown>) =>
        input.teamId === 'team-1' &&
        input.seasonId === 'season-1' &&
        input.comment === 'Updated comment'
    );
    const store = renderSeasons({
      mocks: [
        {
          request: { query: EDIT_SEASON, variables },
          result: { data: { season: { _id: 'season-1' } } },
        },
        positionsMock,
        seasonsMock,
        { ...seasonMock, result: refetchSeason },
      ],
    });

    await submitEdit(user);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(refetchSeason).toHaveBeenCalled());
    expect(variables).toHaveBeenCalled();
    expect(store.getState().alertsReducer.type).toBe('success');
  });

  it('keeps the edit modal open when the mutation fails', async () => {
    const user = userEvent.setup();
    const store = renderSeasons({
      mocks: [
        { request: { query: EDIT_SEASON, variables: () => true }, error: new Error('Edit failed') },
      ],
    });

    await submitEdit(user);

    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByLabelText(/FORM\.LABELS\.COMMENT/)).toHaveValue('Updated comment');
  });

  it('deletes a season and closes the edit modal', async () => {
    const user = userEvent.setup();
    const refetchPositions = vi.fn(() => ({ data: { position: [] } }));
    const variables = vi.fn(
      (input: Record<string, unknown>) => input.teamId === 'team-1' && input.seasonId === 'season-1'
    );
    const store = renderSeasons({
      mocks: [
        {
          request: { query: DELETE_SEASON, variables },
          result: { data: { season: { _id: 'season-1' } } },
        },
        { ...positionsMock, result: refetchPositions },
        seasonsMock,
      ],
    });

    await openEdit(user);
    await user.click(screen.getByTestId('delete-modal-trigger'));
    await user.click(screen.getByRole('button', { name: 'BUTTONS.DELETE' }));

    await waitFor(() => expect(variables).toHaveBeenCalled());
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(store.getState().alertsReducer.type).toBe('success');
  });
});
