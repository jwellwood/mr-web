import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { theme } from '../../../theme';
import TestWrapper from '../../../utils/test-helpers/TestWrapper';
import FilterChip from '../filter-chip/FilterChip';

function SelectionFilter() {
  const [value, setValue] = useState('all');
  return (
    <FilterChip
      type="select"
      name="Teams"
      label={value === 'all' ? 'All teams' : 'Team A'}
      applied={value !== 'all'}
      value={value}
      options={[
        { value: 'all', label: 'All teams' },
        { value: 'a', label: 'Team A' },
        { value: 'disabled', label: 'Unavailable', disabled: true },
      ]}
      onChange={setValue}
    />
  );
}

describe('FilterChip', () => {
  it('applies a selected menu option immediately and closes the menu', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <SelectionFilter />
      </TestWrapper>
    );

    const trigger = screen.getByRole('button', { name: 'Teams: All teams' });
    expect(screen.getByText('All teams')).toHaveStyle({ color: theme.palette.label.main });
    await user.click(trigger);
    const menu = screen.getByRole('menu', { name: 'Teams' });
    expect(trigger).toHaveAttribute('aria-controls', menu.id);
    expect(within(menu).getByRole('menuitemradio', { name: 'All teams' })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    expect(within(menu).getByRole('menuitemradio', { name: 'Unavailable' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    await user.click(within(menu).getByRole('menuitemradio', { name: 'Team A' }));

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByText('Team A')).toHaveStyle({ color: theme.palette.primary.main });
  });

  it('closes on Escape without applying a selection', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <SelectionFilter />
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: 'Teams: All teams' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Teams: All teams' })).toHaveFocus();
  });

  it('keeps long option lists bounded and allows selecting the final option', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <TestWrapper>
        <FilterChip
          type="select"
          name="Teams"
          label="All teams"
          applied={false}
          value="all"
          options={Array.from({ length: 40 }, (_, index) => ({
            value: String(index),
            label: `Team ${index}`,
          }))}
          onChange={onChange}
        />
      </TestWrapper>
    );
    await user.click(screen.getByRole('button', { name: 'Teams: All teams' }));
    const menu = screen.getByRole('menu', { name: 'Teams' });
    const paper = menu.closest('.MuiMenu-paper');
    if (!paper) throw new Error('Menu paper not found');
    expect(getComputedStyle(paper).maxHeight).toBe('min(320px, calc(100dvh - 32px))');
    expect(getComputedStyle(paper).overflowY).toBe('auto');
    await user.click(within(menu).getByRole('menuitemradio', { name: 'Team 39' }));
    expect(onChange).toHaveBeenCalledWith('39');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('shows selected and unselected options in a bordered section and supports keyboard selection', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <SelectionFilter />
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: 'Teams: All teams' }));
    const menu = screen.getByRole('menu', { name: 'Teams' });
    const paper = menu.closest('.MuiMenu-paper');
    expect(menu.closest('.MuiPaper-root')).not.toBe(paper);
    expect(within(menu).getByRole('menuitemradio', { name: 'All teams' })).toHaveStyle({
      color: theme.palette.primary.main,
    });
    expect(within(menu).getByRole('menuitemradio', { name: 'Team A' })).toHaveStyle({
      color: theme.palette.label.main,
    });

    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Teams: Team A' })).toBeInTheDocument();
  });

  it('uses bold small text for menu options', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <SelectionFilter />
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: 'Teams: All teams' }));
    const menu = screen.getByRole('menu', { name: 'Teams' });
    for (const label of ['All teams', 'Team A', 'Unavailable']) {
      expect(getComputedStyle(within(menu).getByText(label)).fontSize).toBe('14px');
      expect(getComputedStyle(within(menu).getByText(label)).fontWeight).toMatch(/^(bold|700)$/);
    }
  });
});
