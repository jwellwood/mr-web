import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAlert } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { DELETE_ORG_SEASON, FETCH_ORG_SEASONS } from '../../graphql';
import DeleteOrgSeason from '../DeleteOrgSeason';

const { deleteSeason, mockUseMutation } = vi.hoisted(() => ({
  deleteSeason: vi.fn(),
  mockUseMutation: vi.fn(),
}));

vi.mock('@apollo/client/react', () => ({
  useMutation: (...args: unknown[]) => mockUseMutation(...args),
}));
vi.mock('../../../../components/modals', () => ({
  DeleteModal: ({ onDelete }: { onDelete: () => void }) => (
    <button onClick={onDelete}>Confirm deletion</button>
  ),
}));

function renderDelete(onDeleted: () => void) {
  render(
    <TestWrapper>
      <MemoryRouter initialEntries={['/org/org-1?results=2']}>
        <Routes>
          <Route
            path="/org/:orgId"
            element={<DeleteOrgSeason seasonId="season-1" onDeleted={onDeleted} />}
          />
        </Routes>
      </MemoryRouter>
    </TestWrapper>
  );
}

beforeEach(() => {
  deleteSeason.mockReset();
  mockUseMutation.mockReset().mockReturnValue([deleteSeason, { loading: false }]);
});

afterEach(() => {
  cleanup();
  store.dispatch(clearAlert());
  vi.restoreAllMocks();
});

describe('DeleteOrgSeason', () => {
  it('closes after the selected season is deleted and refreshed', async () => {
    const user = userEvent.setup();
    const onDeleted = vi.fn();
    let resolve!: () => void;
    deleteSeason.mockReturnValue(
      new Promise<void>(done => {
        resolve = done;
      })
    );
    renderDelete(onDeleted);

    await user.click(screen.getByRole('button', { name: 'Confirm deletion' }));
    expect(onDeleted).not.toHaveBeenCalled();
    expect(deleteSeason).toHaveBeenCalledWith({
      variables: { orgId: 'org-1', orgSeasonId: 'season-1' },
    });
    expect(mockUseMutation).toHaveBeenCalledWith(
      DELETE_ORG_SEASON,
      expect.objectContaining({
        refetchQueries: [{ query: FETCH_ORG_SEASONS, variables: { orgId: 'org-1' } }],
        awaitRefetchQueries: true,
      })
    );
    await act(async () => resolve());
    await waitFor(() => expect(onDeleted).toHaveBeenCalledOnce());
    expect(store.getState().alertsReducer.type).toBe('success');
  });

  it('keeps the editor open and reports a deletion failure', async () => {
    const user = userEvent.setup();
    const onDeleted = vi.fn();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    deleteSeason.mockRejectedValue(new Error('Delete failed'));
    renderDelete(onDeleted);

    await user.click(screen.getByRole('button', { name: 'Confirm deletion' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(onDeleted).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Confirm deletion' })).toBeInTheDocument();
  });
});
