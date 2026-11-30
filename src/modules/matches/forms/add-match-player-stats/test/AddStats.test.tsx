import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetTmpPlayers, setTmpPlayers, store } from '../../../../../store';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import { initPlayerInMatch } from '../../add-match-players/state';
import AddStats from '../AddStats';
import type { AddMatchPlayerStatsFormValues } from '../schema';

vi.mock('../AddMatchPlayerStatsForm', () => ({
  default: ({
    defaultValues,
    onSubmit,
  }: {
    defaultValues: AddMatchPlayerStatsFormValues;
    onSubmit: (data: AddMatchPlayerStatsFormValues) => void;
  }) => <button onClick={() => onSubmit({ ...defaultValues, goals: 2 })}>Save stats</button>,
}));

describe('AddStats', () => {
  beforeEach(() => {
    store.dispatch(resetTmpPlayers());
    store.dispatch(
      setTmpPlayers({
        matchPlayers: [{ ...initPlayerInMatch, playerId: 'player-1', playerName: 'Player One' }],
      })
    );
  });

  it('updates the selected player and closes the modal', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <AddStats
          playerId="player-1"
          title="Player One"
          buttonElement={<button>Player One</button>}
        />
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: 'Player One' }));
    await user.click(screen.getByRole('button', { name: 'Save stats' }));

    expect(store.getState().playersReducer.matchPlayers[0].goals).toBe(2);
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Save stats' })).not.toBeInTheDocument()
    );
  });
});
