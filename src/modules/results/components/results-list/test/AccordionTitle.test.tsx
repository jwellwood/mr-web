import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import { T_FETCH_RESULTS } from '../../../graphql';
import AccordionTitle from '../AccordionTitle';

vi.mock('react-i18next', async importOriginal => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return { ...actual, useTranslation: () => ({ t: (key: string) => key }) };
});

vi.mock('../../../hooks/useCompetitionConfig', () => ({
  default: () => ({ competitionConfig: [{ id: 'c-1', name: 'Cup', priority: 1, rounds: 4 }] }),
}));

vi.mock('../../../../../components/icons', async importOriginal => {
  const actual = await importOriginal<typeof import('../../../../../components/icons')>();
  return {
    ...actual,
    AppIcon: ({ icon }: { icon: string }) => <span data-testid={`icon-${icon}`} />,
  };
});

const PAST = '2020-01-01T10:00:00.000Z';

const makeResult = (overrides: Partial<T_FETCH_RESULTS['results'][number]> = {}) =>
  ({
    _id: 'r-1',
    date: PAST,
    resultStatus: null,
    homeTeam: { _id: 'h-1', teamName: 'Home' },
    awayTeam: { _id: 'a-1', teamName: 'Away' },
    homeGoals: 1,
    awayGoals: 0,
    kickoffTime: '10:00',
    gameWeek: 1,
    isForfeit: false,
    competitionId: { _id: 'c-1', name: 'Cup' },
    orgSeasonId: { _id: 'os-1' },
    homeGoalscorers: [],
    awayGoalscorers: [],
    submittedByTeam: null,
    confirmedByTeam: null,
    ...overrides,
  }) as T_FETCH_RESULTS['results'][number];

const renderTitle = (props: Partial<React.ComponentProps<typeof AccordionTitle>> = {}) =>
  render(
    <MemoryRouter>
      <TestWrapper>
        <AccordionTitle gameWeek="1" gwResults={[makeResult()]} {...props} />
      </TestWrapper>
    </MemoryRouter>
  );

describe('AccordionTitle', () => {
  it('renders the round number and game count', () => {
    renderTitle({
      gameWeek: '3',
      gwResults: [
        makeResult({ competitionId: { _id: 'c-league', name: 'League' } }),
        makeResult({ _id: 'r-2', competitionId: { _id: 'c-league', name: 'League' } }),
      ],
    });
    expect(screen.getByText(/LABELS\.ROUND 3/)).toBeInTheDocument();
    expect(screen.getByText(/2 LABELS\.GAMEs/)).toBeInTheDocument();
  });

  it('uses singular "GAME" (no trailing s) for a single result', () => {
    renderTitle({ gwResults: [makeResult()] });
    expect(screen.getByText(/1 LABELS\.GAME$/)).toBeInTheDocument();
  });

  it('displays the nonzero status counts in the title', () => {
    renderTitle({ statusCounts: { pending: 2, disputed: 1, submitted: 3 } });

    expect(screen.getByTestId('icon-pending').parentElement).toHaveTextContent('2');
    expect(screen.getByTestId('icon-disputed').parentElement).toHaveTextContent('1');
    expect(screen.getByTestId('icon-submitted').parentElement).toHaveTextContent('3');
  });

  it('hides zero status counts', () => {
    renderTitle({ statusCounts: { pending: 0, disputed: 0, submitted: 1 } });

    expect(screen.queryByTestId('icon-pending')).not.toBeInTheDocument();
    expect(screen.queryByTestId('icon-disputed')).not.toBeInTheDocument();
    expect(screen.getByTestId('icon-submitted')).toBeInTheDocument();
  });
});
