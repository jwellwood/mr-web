import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { GoalscorersContext } from '../../context';
import GoalscorersFiltersDisplay from '../GoalscorersFiltersDisplay';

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

function renderWithContext(competitionId: string, teamId: string = 'all') {
  return render(
    <TestWrapper>
      <GoalscorersContext.Provider
        value={{ filters: { competitionId, teamId }, setFilters: vi.fn() }}
      >
        <GoalscorersFiltersDisplay
          competitionOptions={competitionOptions}
          teamOptions={teamOptions}
          onReset={vi.fn()}
        />
      </GoalscorersContext.Provider>
    </TestWrapper>
  );
}

describe('GoalscorersFiltersDisplay', () => {
  it('shows the "All Competitions" chip when no filter is applied', () => {
    renderWithContext('all');

    expect(screen.getByText('LABELS.ALL_COMPETITIONS')).toBeInTheDocument();
    expect(screen.getByText('LABELS.ALL_TEAMS')).toBeInTheDocument();
  });

  it('shows the competition name chip when a specific competition is selected', () => {
    renderWithContext('comp-1');

    expect(screen.getByText('League A')).toBeInTheDocument();
  });

  it('shows the selected team alongside the competition', () => {
    renderWithContext('comp-1', 'team-1');

    expect(screen.getByText('League A')).toBeInTheDocument();
    expect(screen.getByText('Team A')).toBeInTheDocument();
    expect(screen.queryByText('LABELS.ALL_TEAMS')).not.toBeInTheDocument();
  });

  it('shows the filter name while the selected competition is unavailable', () => {
    renderWithContext('unknown-id');

    expect(
      screen.getByRole('button', { name: 'LABELS.ALL_COMPETITIONS: LABELS.ALL_COMPETITIONS' })
    ).toBeInTheDocument();
  });
});
