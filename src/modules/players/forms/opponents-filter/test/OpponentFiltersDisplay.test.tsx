import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import { PlayerOpponentFiltersContext, TPlayerOpponentFilters } from '../../../context';
import OpponentFiltersDisplay from '../OpponentFiltersDisplay';

function Filters() {
  const [filters, setFilters] = useState<TPlayerOpponentFilters>({
    showAllOpponents: false,
    showAverages: false,
  });
  return (
    <PlayerOpponentFiltersContext.Provider value={{ filters, setFilters }}>
      <OpponentFiltersDisplay
        onReset={() => setFilters({ showAllOpponents: false, showAverages: false })}
      />
      <div data-testid="filters">{JSON.stringify(filters)}</div>
    </PlayerOpponentFiltersContext.Provider>
  );
}

describe('player opponent filters', () => {
  it('toggles both filters directly and resets them', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <Filters />
      </TestWrapper>
    );
    await user.click(screen.getByRole('button', { name: 'Inc. Inactive: Inc. Inactive' }));
    await user.click(screen.getByRole('button', { name: 'Averages: Averages' }));
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"showAllOpponents":true,"showAverages":true}'
    );
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'BUTTONS.RESET' }));
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"showAllOpponents":false,"showAverages":false}'
    );
  });
});
