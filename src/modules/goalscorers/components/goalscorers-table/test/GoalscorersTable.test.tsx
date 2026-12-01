import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import GoalScorersTable from '../GoalscorersTable';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

const mockData = {
  entries: [
    {
      goals: 5,
      player: { _id: 'p1', name: 'Alice' },
      team: { _id: 't1', teamName: 'Team A', badgeUrl: null },
    },
    {
      goals: 3,
      player: { _id: 'p2', name: 'Bob' },
      team: { _id: 't2', teamName: 'Team B', badgeUrl: null },
    },
  ],
  total: 2,
  page: 1,
  totalPages: 1,
};

const emptyData = { entries: [], total: 0, page: 1, totalPages: 0 };

function renderTable(props: Partial<ComponentProps<typeof GoalScorersTable>> = {}) {
  return render(
    <TestWrapper>
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route
            path="/org/:orgId"
            element={
              <GoalScorersTable
                page={1}
                pageSize={10}
                totalPages={1}
                onPageChange={vi.fn()}
                {...props}
              />
            }
          />
        </Routes>
      </MemoryRouter>
    </TestWrapper>
  );
}

describe('GoalScorersTable', () => {
  it('displays scorer rankings, goals, and player and team links', () => {
    renderTable({ data: mockData, page: 2 });

    const aliceLink = screen.getByRole('link', { name: 'Alice' });
    expect(aliceLink).toHaveAttribute('href', '/org/org-1/team/t1/player/p1');
    expect(screen.getByRole('link', { name: 'Team A' })).toHaveAttribute(
      'href',
      '/org/org-1/team/t1'
    );
    const aliceRow = aliceLink.closest('tr');
    if (!aliceRow) throw new Error('Alice row not found');
    expect(within(aliceRow).getByRole('cell', { name: '11' })).toBeInTheDocument();
    expect(within(aliceRow).getByRole('cell', { name: '5' })).toBeInTheDocument();

    const bobLink = screen.getByRole('link', { name: 'Bob' });
    expect(bobLink).toHaveAttribute('href', '/org/org-1/team/t2/player/p2');
    expect(screen.getByRole('link', { name: 'Team B' })).toHaveAttribute(
      'href',
      '/org/org-1/team/t2'
    );
    const bobRow = bobLink.closest('tr');
    if (!bobRow) throw new Error('Bob row not found');
    expect(within(bobRow).getByRole('cell', { name: '12' })).toBeInTheDocument();
    expect(within(bobRow).getByRole('cell', { name: '3' })).toBeInTheDocument();
  });

  it('calls onPageChange when another page is selected', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    renderTable({ data: mockData, page: 2, totalPages: 3, onPageChange });

    await user.click(screen.getByRole('button', { name: 'Go to page 3' }));

    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('shows no data when there are no entries and loading has finished', () => {
    renderTable({ data: emptyData, loading: false });

    expect(screen.getByText('NO_DATA.GOALSCORERS')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it.each([
    { name: 'undefined', data: undefined },
    { name: 'empty', data: emptyData },
  ])('shows the table while loading with $name data', ({ data }) => {
    renderTable({ data, loading: true });

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.queryByText('NO_DATA.GOALSCORERS')).not.toBeInTheDocument();
  });

  it('shows a query error', () => {
    renderTable({ data: emptyData, error: { message: 'Network error' } });

    expect(screen.getByText('Network error')).toBeInTheDocument();
  });
});
