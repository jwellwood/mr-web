import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import TestWrapper from '../../../utils/test-helpers/TestWrapper';
import FilterBox from '../filter-box/FilterBox';

describe('FilterBox', () => {
  it('toggles boolean filters immediately and resets them', async () => {
    const user = userEvent.setup();
    function Filters() {
      const [checked, setChecked] = useState(false);
      return (
        <FilterBox
          applied={checked}
          onReset={() => setChecked(false)}
          filterData={[
            {
              type: 'toggle',
              name: 'Averages',
              label: 'Show averages',
              applied: checked,
              checked,
              onToggle: () => setChecked(previous => !previous),
            },
          ]}
        />
      );
    }

    render(
      <TestWrapper>
        <Filters />
      </TestWrapper>
    );
    const toggle = screen.getByRole('button', { name: 'Averages: Show averages' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
