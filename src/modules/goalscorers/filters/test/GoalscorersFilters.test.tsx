import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { GoalscorersContext, TGoalscorersFilters } from '../../context';
import GoalscorersFilters from '../GoalscorersFilters';

vi.mock('../../../results/hooks/useCompetitionConfig', () => ({
  default: () => ({
    competitionConfig: [
      { id: 'comp-1', name: 'League A' },
      { id: 'comp-2', name: 'League B' },
    ],
  }),
}));

vi.mock('../../../../hooks', () => ({
  useTeamOptions: () => ({
    teamOptions: [
      { label: 'All Teams', value: 'all' },
      { label: 'Team A', value: 'team-1' },
    ],
  }),
}));

function Filters() {
  const [filters, setFilters] = useState<TGoalscorersFilters>({
    competitionId: 'comp-1',
    teamId: 'all',
  });
  return (
    <GoalscorersContext.Provider value={{ filters, setFilters }}>
      <GoalscorersFilters competitionId="comp-1" />
      <div data-testid="filters">{JSON.stringify(filters)}</div>
    </GoalscorersContext.Provider>
  );
}

describe('GoalscorersFilters', () => {
  it('applies each selection immediately and resets to the supplied competition', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <Filters />
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: 'All Teams: All Teams' }));
    await user.click(
      within(screen.getByRole('menu')).getByRole('menuitemradio', { name: 'Team A' })
    );
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"competitionId":"comp-1","teamId":"team-1"}'
    );

    await user.click(screen.getByRole('button', { name: 'All Comps: League A' }));
    await user.click(
      within(screen.getByRole('menu')).getByRole('menuitemradio', { name: 'League B' })
    );
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"competitionId":"comp-2","teamId":"team-1"}'
    );

    await user.click(screen.getByRole('button', { name: 'BUTTONS.RESET' }));
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"competitionId":"comp-1","teamId":"all"}'
    );
  });
});
