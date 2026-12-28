import '@testing-library/jest-dom/vitest';
import { MockedProvider } from '@apollo/client/testing/react';
import { ThemeProvider } from '@mui/material/styles';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { alertsReducer } from '../../../../store';
import { theme } from '../../../../theme';
import { ADD_GOALSCORERS, FETCH_PLAYERS_BY_TEAM } from '../../graphql';
import AddGoalscorers from '../AddGoalscorers';

vi.unmock('@apollo/client/react');

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

const playersMock = {
  request: {
    query: FETCH_PLAYERS_BY_TEAM,
    variables: { teamId: 'team-1', orgSeasonId: 'season-1' },
  },
  result: {
    data: {
      players: [
        { _id: 'player-1', name: 'Alice' },
        { _id: 'player-2', name: 'Bob' },
      ],
    },
  },
};

const mutationRequest = {
  query: ADD_GOALSCORERS,
  variables: {
    resultId: 'result-1',
    data: { goalscorers: [{ playerId: 'player-2', goals: 2 }], side: 'AWAY' },
  },
};

const title = 'BUTTONS.ADD_GOALSCORERS – Team A';

function renderContainer(mutationMock: {
  request: typeof mutationRequest;
  result?: () => { data: { result: { _id: string } } };
  error?: Error;
  delay?: number;
}) {
  const store = configureStore({ reducer: { alertsReducer } });
  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <MockedProvider mocks={[playersMock, mutationMock]}>
          <MemoryRouter initialEntries={['/seasons/season-1/results/result-1']}>
            <Routes>
              <Route
                path="/seasons/:orgSeasonId/results/:resultId"
                element={
                  <AddGoalscorers
                    teamId="team-1"
                    teamName="Team A"
                    teamGoals={3}
                    side="AWAY"
                    currentGoalscorers={[
                      { playerId: { _id: 'player-1', name: 'Alice' }, goals: 1 },
                    ]}
                  />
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

async function changeScorerAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: title.toUpperCase() }));
  const player = await screen.findByRole('combobox', { name: 'FORMS.LABELS.PLAYER' });
  expect(player).toHaveTextContent('Alice');
  expect(screen.getByRole('combobox', { name: 'FORMS.LABELS.GOALS' })).toHaveTextContent('1');

  await user.click(player);
  await user.click(screen.getByRole('option', { name: 'Bob' }));
  await user.click(screen.getByRole('combobox', { name: 'FORMS.LABELS.GOALS' }));
  await user.click(screen.getByRole('option', { name: '2' }));

  const submit = screen.getByRole('button', { name: 'BUTTONS.SUBMIT' });
  await waitFor(() => expect(submit).toBeEnabled());
  await user.click(submit);
}

describe('AddGoalscorers', () => {
  it('submits the edited scorer and closes the modal after the mutation succeeds', async () => {
    const user = userEvent.setup();
    const result = vi.fn(() => ({ data: { result: { _id: 'result-1' } } }));
    const store = renderContainer({ request: mutationRequest, result, delay: 300 });

    await changeScorerAndSubmit(user);

    await waitFor(() =>
      expect(
        screen.queryByRole('combobox', { name: 'FORMS.LABELS.PLAYER' })
      ).not.toBeInTheDocument()
    );
    expect(screen.getByText(title)).toBeInTheDocument();

    await waitFor(() => expect(screen.queryByText(title)).not.toBeInTheDocument());
    expect(result).toHaveBeenCalledTimes(1);
    expect(store.getState().alertsReducer).toEqual({
      text: 'ALERTS.ADD_GOALSCORERS.SUCCESS',
      type: 'success',
    });
  });

  it('keeps the modal open and shows an error when the mutation fails', async () => {
    const user = userEvent.setup();
    const store = renderContainer({
      request: mutationRequest,
      error: new Error('Save failed'),
    });

    await changeScorerAndSubmit(user);

    expect(await screen.findByText('Save failed')).toBeInTheDocument();
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(store.getState().alertsReducer).toEqual({
      text: 'ALERTS.ADD_GOALSCORERS.ERROR',
      type: 'error',
    });
  });
});
