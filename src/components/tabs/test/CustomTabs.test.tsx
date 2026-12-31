import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import { describe, it, expect } from 'vitest';
import { theme } from '../../../theme';
import TestWrapper from '../../../utils/test-helpers/TestWrapper';
import CustomTabs from '../custom-tabs/CustomTabs';

describe('CustomTabs', () => {
  it('renders tabs and panels and switches on tab click', async () => {
    const tabs = [
      { label: 'Tab 1', component: <div>One</div> },
      { label: 'Tab 2', component: <div>Two</div> },
    ];

    render(
      <MemoryRouter>
        <CustomTabs type={'profile'} tabs={tabs} level="primary" />
      </MemoryRouter>
    );

    expect(screen.getAllByText('One')).toBeDefined();
    expect(screen.queryByText('Two')).toBeNull();

    // click the second tab
    const tabTwo = screen.getByText('Tab 2');
    fireEvent.click(tabTwo);

    expect(screen.queryByText('Two')).toBeDefined();
  });

  it('keeps an ID-selected tab active when tabs reorder, including legacy index links', async () => {
    const tabs = [
      { id: 'first', label: 'First', component: <input aria-label="First input" /> },
      { id: 'second', label: 'Second', component: <input aria-label="Second input" /> },
    ];
    const { rerender } = render(
      <MemoryRouter initialEntries={['/?profile=1']}>
        <CustomTabs type="profile" tabs={tabs} level="primary" selectionById />
      </MemoryRouter>
    );

    const input = screen.getByRole('textbox', { name: 'Second input' });
    fireEvent.change(input, { target: { value: 'Preserved' } });
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-selected', 'true')
    );
    rerender(
      <MemoryRouter initialEntries={['/?profile=1']}>
        <CustomTabs type="profile" tabs={[tabs[1], tabs[0]]} level="primary" selectionById />
      </MemoryRouter>
    );

    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('textbox', { name: 'Second input' })).toHaveValue('Preserved');
  });

  it('styles competition pills according to their selected state', () => {
    const tabs = [
      { label: 'League', component: <div>League content</div> },
      { label: 'Cup', component: <div>Cup content</div> },
    ];
    render(
      <MemoryRouter>
        <TestWrapper>
          <CustomTabs type="profile" tabs={tabs} level="buttons" appearance="competition" />
        </TestWrapper>
      </MemoryRouter>
    );

    const league = screen.getByRole('tab', { name: 'League' });
    const cup = screen.getByRole('tab', { name: 'Cup' });
    expect(league).toHaveStyle({
      backgroundColor: theme.palette.secondary.dark,
      color: theme.palette.primary.main,
      fontSize: '12px',
    });
    expect(cup).toHaveStyle({
      backgroundColor: theme.palette.secondary.dark,
      color: theme.palette.label.main,
      fontSize: '12px',
    });

    fireEvent.click(cup);
    expect(cup).toHaveStyle({ color: theme.palette.primary.main });
    expect(league).toHaveStyle({ color: theme.palette.label.main });
  });
});
