import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { GoalscorersContext, TGoalscorersFilters } from '../../context';
import GoalscorersFiltersForm from '../GoalscorersFiltersForm';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

const competitionOptions = [
  { label: 'All Competitions', value: 'all' },
  { label: 'League A', value: 'comp-1' },
];

const teamOptions = [
  { label: 'All Teams', value: 'all' },
  { label: 'Team A', value: 'team-1' },
];

const defaultValues: TGoalscorersFilters = { competitionId: 'all', teamId: 'all' };

function renderForm({
  onSubmit = vi.fn(),
  onReset = vi.fn(),
}: {
  onSubmit?: (values: TGoalscorersFilters) => void;
  onReset?: () => void;
} = {}) {
  return render(
    <TestWrapper>
      <GoalscorersContext.Provider
        value={{ filters: { competitionId: 'all', teamId: 'all' }, setFilters: vi.fn() }}
      >
        <GoalscorersFiltersForm
          onSubmit={onSubmit}
          onReset={onReset}
          defaultValues={defaultValues}
          competitionOptions={competitionOptions}
          teamOptions={teamOptions}
        />
      </GoalscorersContext.Provider>
    </TestWrapper>
  );
}

describe('GoalscorersFiltersForm', () => {
  it('renders the filter display chip', () => {
    renderForm();

    expect(screen.getByText('FILTERS.ALL_COMPETITIONS')).toBeInTheDocument();
  });

  it('opens the modal when the display is clicked', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByText('FILTERS.ALL_COMPETITIONS'));

    expect(screen.getByText('FILTERS.TITLE')).toBeInTheDocument();
    expect(screen.getByText('FILTERS.COMPETITIONS')).toBeInTheDocument();
  });

  it('applies the selected filters and closes the modal', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    renderForm({ onSubmit });

    await user.click(screen.getByText('FILTERS.ALL_COMPETITIONS'));
    await user.click(screen.getByRole('combobox', { name: 'FILTERS.COMPETITIONS' }));
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'League A' }));
    await user.click(screen.getByRole('combobox', { name: 'FILTERS.TEAMS' }));
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Team A' }));
    await user.click(screen.getByText('FILTERS.APPLY'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ competitionId: 'comp-1', teamId: 'team-1' });
      expect(screen.queryByText('FILTERS.TITLE')).not.toBeInTheDocument();
    });
  });

  it('resets edited selections to their defaults and calls onReset', async () => {
    const onReset = vi.fn();
    const user = userEvent.setup();
    renderForm({ onReset });

    await user.click(screen.getByText('FILTERS.ALL_COMPETITIONS'));
    await user.click(screen.getByRole('combobox', { name: 'FILTERS.COMPETITIONS' }));
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'League A' }));
    await user.click(screen.getByRole('combobox', { name: 'FILTERS.TEAMS' }));
    await user.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Team A' }));
    await user.click(screen.getByTestId('reset-icon'));

    expect(onReset).toHaveBeenCalledOnce();
    expect(screen.getByRole('combobox', { name: 'FILTERS.COMPETITIONS' })).toHaveTextContent(
      'All Competitions'
    );
    expect(screen.getByRole('combobox', { name: 'FILTERS.TEAMS' })).toHaveTextContent('All Teams');
  });
});
