import '@testing-library/jest-dom/vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18next from 'i18next';
import { useState } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { describe, expect, it } from 'vitest';
import { resources } from '../../../../i18n/resources';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { SquadStatsFiltersContext, TFilters } from '../../context/SquadStatsFiltersContext';
import StatsFiltersDisplay from '../StatsFiltersDisplay';

function Filters() {
  const [filters, setFilters] = useState<TFilters>({ seasons: 'all', competitions: 'all' });
  return (
    <SquadStatsFiltersContext.Provider value={{ filters, setFilters }}>
      <StatsFiltersDisplay
        seasonOptions={[
          { value: 'all', label: 'All seasons' },
          { value: 'season-1', label: '2024' },
        ]}
        competitionOptions={[{ value: 'all', label: 'All competitions' }]}
        onReset={() => setFilters({ seasons: 'all', competitions: 'all', showAverages: false })}
      />
      <div data-testid="filters">{JSON.stringify(filters)}</div>
    </SquadStatsFiltersContext.Provider>
  );
}

describe('squad stats filters', () => {
  it('applies selections and averages independently and resets both', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <Filters />
      </TestWrapper>
    );

    await user.click(screen.getByRole('button', { name: 'LABELS.SEASON: All Seasons' }));
    await user.click(within(screen.getByRole('menu')).getByRole('menuitemradio', { name: '2024' }));
    await user.click(screen.getByRole('button', { name: 'Averages: Averages' }));
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"seasons":"season-1","competitions":"all","showAverages":true}'
    );

    await user.click(screen.getByRole('button', { name: 'BUTTONS.RESET' }));
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"seasons":"all","competitions":"all","showAverages":false}'
    );
  });

  it('uses the existing short squad labels in Spanish', async () => {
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
    expect(screen.getByRole('button', { name: 'LABELS.SEASON: All Seasons' })).toBeInTheDocument();

    await act(async () => {
      await i18n.changeLanguage('es');
    });

    expect(screen.getByRole('button', { name: 'LABELS.SEASON: Todas Temps' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'LABELS.COMPETITION: Todas Comps' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Medias: Medias' })).toBeInTheDocument();
  });
});
