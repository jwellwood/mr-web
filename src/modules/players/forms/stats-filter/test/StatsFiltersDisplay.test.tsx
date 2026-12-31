import '@testing-library/jest-dom/vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18next from 'i18next';
import { useState } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { describe, expect, it } from 'vitest';
import { resources } from '../../../../../i18n/resources';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import { PlayerStatsFiltersContext, TFilters } from '../../../context';
import StatsFiltersDisplay from '../StatsFiltersDisplay';

function Filters() {
  const [filters, setFilters] = useState<TFilters>({ seasons: 'all', competitions: 'all' });
  return (
    <PlayerStatsFiltersContext.Provider value={{ filters, setFilters }}>
      <StatsFiltersDisplay
        seasonOptions={[
          { value: 'all', label: 'All seasons' },
          { value: 'season', label: '2024' },
        ]}
        competitionOptions={[
          { value: 'all', label: 'All competitions' },
          { value: 'league', label: 'League' },
        ]}
        onReset={() => setFilters({ seasons: 'all', competitions: 'all' })}
      />
      <div data-testid="filters">{JSON.stringify(filters)}</div>
    </PlayerStatsFiltersContext.Provider>
  );
}

describe('player stats filters', () => {
  it('applies each selection independently and resets both', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <Filters />
      </TestWrapper>
    );
    await user.click(screen.getByRole('button', { name: 'All Seasons: All Seasons' }));
    await user.click(within(screen.getByRole('menu')).getByRole('menuitemradio', { name: '2024' }));
    await user.click(screen.getByRole('button', { name: 'All Comps: All Comps' }));
    await user.click(
      within(screen.getByRole('menu')).getByRole('menuitemradio', { name: 'League' })
    );
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"seasons":"season","competitions":"league"}'
    );
    await user.click(screen.getByRole('button', { name: 'BUTTONS.RESET' }));
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"seasons":"all","competitions":"all"}'
    );
  });

  it('retains the player-specific Spanish season label', async () => {
    const i18n = i18next.createInstance();
    await i18n.use(initReactI18next).init({
      resources,
      lng: 'en',
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
    });

    render(
      <TestWrapper>
        <I18nextProvider i18n={i18n}>
          <Filters />
        </I18nextProvider>
      </TestWrapper>
    );
    await act(async () => {
      await i18n.changeLanguage('es');
    });
    expect(screen.getByRole('button', { name: 'Todas Temps: Todas Temps' })).toBeInTheDocument();
  });
});
