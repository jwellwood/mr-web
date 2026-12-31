import '@testing-library/jest-dom/vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18next from 'i18next';
import { useState } from 'react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { describe, expect, it } from 'vitest';
import { resources } from '../../../../../../i18n/resources';
import TestWrapper from '../../../../../../utils/test-helpers/TestWrapper';
import { MatchOpponentsContext, TMatchOpponentFilters } from '../../../../context';
import OpponentFiltersDisplay from '../OpponentFiltersDisplay';

function Filters() {
  const [filters, setFilters] = useState<TMatchOpponentFilters>({
    showAllTeams: false,
    includeForfeits: true,
  });
  return (
    <MatchOpponentsContext.Provider value={{ filters, setFilters }}>
      <OpponentFiltersDisplay
        onReset={() => setFilters({ showAllTeams: false, includeForfeits: true })}
      />
      <div data-testid="filters">{JSON.stringify(filters)}</div>
    </MatchOpponentsContext.Provider>
  );
}

describe('match opponent filters', () => {
  it('toggles both filters without a menu and resets their defaults', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <Filters />
      </TestWrapper>
    );
    await user.click(screen.getByRole('button', { name: 'Inc. Inactive: Inc. Inactive' }));
    const forfeits = screen.getByRole('button', { name: 'Inc. Forfeits: Inc. Forfeits' });
    await user.click(forfeits);
    expect(forfeits).toHaveAttribute('aria-pressed', 'false');
    expect(forfeits).toHaveAccessibleName('Inc. Forfeits: Inc. Forfeits');
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"showAllTeams":true,"includeForfeits":false}'
    );
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'BUTTONS.RESET' }));
    expect(screen.getByTestId('filters')).toHaveTextContent(
      '{"showAllTeams":false,"includeForfeits":true}'
    );
  });

  it('updates filter labels and reset text when the language changes', async () => {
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
    expect(
      screen.getByRole('button', { name: 'Inc. Forfeits: Inc. Forfeits' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'BUTTONS.RESET' })).toBeInTheDocument();

    await act(async () => {
      await i18n.changeLanguage('es');
    });

    expect(screen.getByRole('button', { name: 'Inc. N/P: Inc. N/P' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'BUTTONS.RESET' })).toBeInTheDocument();
  });
});
