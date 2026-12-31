import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import TestWrapper from '../../../../../../utils/test-helpers/TestWrapper';
import { MatchStatsContext, TMatchStatsFilters } from '../../../../context';
import MatchStatsFiltersDisplay from '../MatchStatsFiltersDisplay';

function Filters() {
  const [filters, setFilters] = useState<TMatchStatsFilters>({
    competition: 'all',
    includeForfeits: true,
  });
  return (
    <MatchStatsContext.Provider value={{ filters, setFilters }}>
      <MatchStatsFiltersDisplay
        competitionOptions={[
          { value: 'all', label: 'All Competitions' },
          { value: 'league', label: 'League' },
        ]}
        onReset={() => setFilters({ competition: 'all', includeForfeits: true })}
      />
      <div data-testid="filters">{JSON.stringify(filters)}</div>
    </MatchStatsContext.Provider>
  );
}

describe('match stats filters', () => {
  it('applies competition and forfeit changes without losing the other filter', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <Filters />
      </TestWrapper>
    );
    await user.click(screen.getByRole('button', { name: 'LABELS.COMPETITIONS: All Comps' }));
    await user.click(
      within(screen.getByRole('menu')).getByRole('menuitemradio', { name: 'League' })
    );
    await user.click(screen.getByRole('button', { name: 'Inc. Forfeits: Inc. Forfeits' }));
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"competition":"league","includeForfeits":false}'
    );
    await user.click(screen.getByRole('button', { name: 'BUTTONS.RESET' }));
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"competition":"all","includeForfeits":true}'
    );
  });
});
