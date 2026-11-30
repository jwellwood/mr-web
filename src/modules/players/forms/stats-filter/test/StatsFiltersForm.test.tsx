import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import StatsFiltersForm from '../StatsFiltersForm';

describe('StatsFiltersForm', () => {
  it('opens from the filter display and closes after applying filters', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <TestWrapper>
        <StatsFiltersForm
          onSubmit={onSubmit}
          onReset={vi.fn()}
          defaultValues={{ seasons: 'all', competitions: 'all' }}
          seasonOptions={[{ value: 'all', label: 'All seasons' }]}
          competitionOptions={[{ value: 'all', label: 'All competitions' }]}
        />
      </TestWrapper>
    );

    await user.click(screen.getByText('All seasons'));
    await user.click(screen.getByRole('button', { name: 'Apply' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ seasons: 'all', competitions: 'all' })
    );
    await waitFor(() => expect(screen.queryByText('Filters')).not.toBeInTheDocument());
  });
});
