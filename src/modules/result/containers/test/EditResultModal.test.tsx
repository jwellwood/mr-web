import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAlert } from '../../../../store';
import { store } from '../../../../store/store';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { FETCH_RESULTS } from '../../../results/graphql';
import { FETCH_ORG_SEASONS } from '../../../seasons/graphql';
import { FETCH_LEAGUE_TABLES } from '../../../tables/graphql';
import { ResultFormData } from '../../forms/result/schema';
import { EDIT_RESULT, FETCH_RESULT, T_FETCH_RESULT } from '../../graphql';
import ResultPage from '../../pages/ResultPage';

const { mutateEdit, mutateDelete, query, evict, auth } = vi.hoisted(() => ({
  mutateEdit: vi.fn(),
  mutateDelete: vi.fn(),
  query: vi.fn(),
  evict: vi.fn(),
  auth: vi.fn(),
}));

vi.mock('@apollo/client/react', () => ({
  useApolloClient: () => ({ query, cache: { evict } }),
  useMutation: (document: unknown) =>
    document === EDIT_RESULT ? [mutateEdit, {}] : [mutateDelete, {}],
}));
vi.mock('../../../../hooks', () => ({
  useCustomParams: () => ({ orgId: 'org-1', orgSeasonId: 'season-1', resultId: 'result-1' }),
  useAuth: () => auth(),
  useLogout: () => ({ onLogout: vi.fn() }),
}));
vi.mock('../../../seasons/hooks/useOrgSeasonOptions', () => ({
  useOrgSeasonOptions: () => ({ orgSeasonOptions: [], loading: false }),
}));
vi.mock('../../components/result-view/ResultDetails', () => ({
  default: () => <div>Result details</div>,
}));
vi.mock('../../forms/result/ResultForm', () => ({
  default: ({
    defaultValues,
    onSubmit,
  }: {
    defaultValues: ResultFormData;
    onSubmit: (data: ResultFormData) => void;
  }) => <button onClick={() => onSubmit({ ...defaultValues, homeGoals: 3 })}>Save result</button>,
}));

const result = {
  _id: 'result-1',
  date: '2025-01-01T10:00:00Z',
  kickoffTime: '10:00',
  gameWeek: 1,
  competitionId: { _id: 'competition-1', name: 'League' },
  orgSeasonId: { _id: 'season-1', name: 'Season' },
  homeTeam: { _id: 'home', teamName: 'Home' },
  awayTeam: { _id: 'away', teamName: 'Away' },
  homeGoals: 1,
  awayGoals: 0,
  isForfeit: false,
  isBye: false,
} as T_FETCH_RESULT['result'];

function CurrentLocation() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function renderPage() {
  render(
    <MemoryRouter initialEntries={['/org/org-1/org_season/season-1/result/result-1']}>
      <TestWrapper>
        <ResultPage data={{ result }} loading={false} />
        <CurrentLocation />
      </TestWrapper>
    </MemoryRouter>
  );
}

beforeEach(() => {
  store.dispatch(clearAlert());
  auth.mockReturnValue({ isOrgAuth: true });
  mutateEdit.mockReset().mockResolvedValue({});
  mutateDelete.mockReset().mockResolvedValue({});
  query.mockReset().mockResolvedValue({});
  evict.mockReset();
});

describe('edit result modal', () => {
  it('is not available to non-admins', () => {
    auth.mockReturnValue({ isOrgAuth: false });
    renderPage();
    expect(screen.getByText('Result details')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit result/i })).not.toBeInTheDocument();
  });

  it('saves, refreshes result and lists, and closes without navigating', async () => {
    let finishSave: (() => void) | undefined;
    mutateEdit.mockReturnValue(
      new Promise(resolve => {
        finishSave = () => resolve({});
      })
    );
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /edit result/i }));
    fireEvent.click(await screen.findByRole('button', { name: 'Save result' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Save result' })).toBeInTheDocument();
    finishSave?.();
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Save result' })).not.toBeInTheDocument()
    );
    expect(mutateEdit).toHaveBeenCalledWith({
      variables: expect.objectContaining({ orgId: 'org-1', resultId: 'result-1', homeGoals: 3 }),
    });
    expect(query).toHaveBeenCalledWith({
      query: FETCH_RESULT,
      variables: { resultId: 'result-1' },
      fetchPolicy: 'network-only',
    });
    expect(query).toHaveBeenCalledWith({
      query: FETCH_RESULTS,
      variables: { orgId: 'org-1', orgSeasonId: 'season-1', competitionId: 'competition-1' },
      fetchPolicy: 'network-only',
    });
    expect(query).toHaveBeenCalledWith({
      query: FETCH_LEAGUE_TABLES,
      variables: { orgId: 'org-1', orgSeasonId: 'season-1', compId: 'competition-1' },
      fetchPolicy: 'network-only',
    });
    expect(evict).toHaveBeenCalledWith({
      id: 'ROOT_QUERY',
      fieldName: 'RESULTS',
      args: { orgId: 'org-1', orgSeasonId: 'default', competitionId: 'competition-1' },
    });
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/org/org-1/org_season/season-1/result/result-1'
    );
  });

  it('keeps the form open when saving fails', async () => {
    mutateEdit.mockRejectedValue(new Error('save failed'));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /edit result/i }));
    fireEvent.click(await screen.findByRole('button', { name: 'Save result' }));
    await waitFor(() => expect(store.getState().alertsReducer.type).toBe('error'));
    expect(screen.getByRole('button', { name: 'Save result' })).toBeInTheDocument();
    expect(query).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('reports refresh failures separately after a successful save', async () => {
    query.mockRejectedValue(new Error('refresh failed'));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /edit result/i }));
    fireEvent.click(await screen.findByRole('button', { name: 'Save result' }));
    await waitFor(() => expect(store.getState().alertsReducer.text).toContain('was updated'));
    expect(store.getState().alertsReducer.type).toBe('error');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Save result' })).not.toBeInTheDocument()
    );
    consoleError.mockRestore();
  });

  it('deletes from the modal and returns to the season', async () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /edit result/i }));
    fireEvent.click(await screen.findByTestId('delete-modal-trigger'));
    fireEvent.click(screen.getByRole('button', { name: /^delete$/i }));
    await waitFor(() =>
      expect(mutateDelete).toHaveBeenCalledWith({
        variables: { orgId: 'org-1', resultId: 'result-1' },
      })
    );
    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/org/org-1/org_season/season-1')
    );
    expect(query).toHaveBeenCalledWith({
      query: FETCH_ORG_SEASONS,
      variables: { orgId: 'org-1' },
      fetchPolicy: 'network-only',
    });
  });
});
