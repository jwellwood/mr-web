import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../utils/test-helpers/TestWrapper';
import { RESULT_STATUS } from '../../../results/constants';
import ResultGoalscorers from '../ResultGoalscorers';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

type Result = ComponentProps<typeof ResultGoalscorers>['result'];

const result: Result = {
  _id: 'result-1',
  date: '2024-01-01',
  kickoffTime: '12:00',
  gameWeek: 1,
  competitionId: { _id: 'competition-1', name: 'League' },
  orgSeasonId: { _id: 'season-1', name: 'Season' },
  homeTeam: { _id: 'home-1', teamName: 'Home' },
  awayTeam: { _id: 'away-1', teamName: 'Away' },
  homeGoals: 1,
  awayGoals: 0,
  decision: null,
  winnerSide: null,
  isForfeit: false,
  isBye: false,
  homeGoalscorers: [],
  awayGoalscorers: [],
  resultStatus: RESULT_STATUS.PENDING,
  createdAt: '2024-01-01',
  createdBy: { _id: 'user-1', username: 'admin', email: 'admin@example.com' },
  updatedAt: '2024-01-01',
  updatedBy: { _id: 'user-1', username: 'admin', email: 'admin@example.com' },
  submittedByTeam: null,
  confirmedByTeam: null,
  disputedByTeam: null,
};

function renderResult(overrides: Partial<Result> = {}) {
  return render(
    <TestWrapper>
      <ResultGoalscorers result={{ ...result, ...overrides }} />
    </TestWrapper>
  );
}

describe('ResultGoalscorers', () => {
  it('orders each team by goals and falls back for a missing player', () => {
    const homeGoalscorers = [
      { playerId: { _id: 'p1', name: 'Bob' }, goals: 1 },
      { playerId: { _id: 'p2', name: 'Alice' }, goals: 3 },
    ];
    const awayGoalscorers = [
      { playerId: null, goals: 1 },
      { playerId: { _id: 'p3', name: 'Cara' }, goals: 2 },
    ];
    renderResult({ homeGoals: 4, awayGoals: 3, homeGoalscorers, awayGoalscorers });

    const [home, away] = screen.getAllByRole('list');
    const homeItems = within(home).getAllByRole('listitem');
    const awayItems = within(away).getAllByRole('listitem');
    expect(homeItems[0]).toHaveTextContent('Alice');
    expect(homeItems[0]).toHaveTextContent('3');
    expect(homeItems[1]).toHaveTextContent('Bob');
    expect(awayItems[0]).toHaveTextContent('Cara');
    expect(awayItems[0]).toHaveTextContent('2');
    expect(awayItems[1]).toHaveTextContent('-');
    expect(awayItems[1]).toHaveTextContent('1');
    expect(homeGoalscorers[0].playerId.name).toBe('Bob');
    expect(awayGoalscorers[0].playerId).toBeNull();
  });

  it('shows no-data text when a scored result has no recorded scorers', () => {
    renderResult();

    expect(screen.getByText('NO_DATA.GOALSCORERS')).toBeInTheDocument();
  });

  it('shows recorded scorers when only one team has them', () => {
    renderResult({
      awayGoals: 1,
      homeGoalscorers: [{ playerId: { _id: 'p1', name: 'Alice' }, goals: 1 }],
    });

    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.queryByText('NO_DATA.GOALSCORERS')).not.toBeInTheDocument();
  });

  it('renders nothing for a goalless result', () => {
    const { container } = renderResult({ homeGoals: 0, awayGoals: 0 });

    expect(container).toBeEmptyDOMElement();
  });
});
