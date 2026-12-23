import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TestWrapper from '../../../../../utils/test-helpers/TestWrapper';
import { RESULT_STATUS } from '../../../../result/constants';
import { T_FETCH_RESULTS } from '../../../graphql';
import AccordionSection from '../AccordionSection';

const mockUseAuth = vi.fn();
const mockUseCustomParams = vi.fn();
vi.mock('../../../../../hooks', () => ({
  useCustomParams: () => mockUseCustomParams(),
  useAuth: (...args: unknown[]) => mockUseAuth(...args),
}));

vi.mock('../../../../../components/buttons/admin-buttons/AdminButtonWrapper', () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="admin-actions">{children}</div>
  ),
}));

vi.mock('../../../containers/BatchConfirmResults', () => ({
  default: ({ results }: { results: T_FETCH_RESULTS['results'] }) => (
    <button
      data-testid="batch-confirm"
      data-result-ids={results.map(result => result._id).join(',')}
    >
      Confirm round
    </button>
  ),
}));

vi.mock('../../../containers/EditGameweekResults', () => ({
  default: ({
    gameweekResults,
    seasonQueryId,
  }: {
    gameweekResults: T_FETCH_RESULTS['results'];
    seasonQueryId: string;
  }) => (
    <button
      data-testid="edit-round"
      data-result-ids={gameweekResults.map(result => result._id).join(',')}
      data-season-query-id={seasonQueryId}
    >
      Edit round
    </button>
  ),
}));

vi.mock('../AccordionTitle', () => ({
  default: ({
    gameWeek,
    statusCounts,
  }: {
    gameWeek: string;
    statusCounts?: { pending: number; disputed: number; submitted: number };
  }) => (
    <div
      data-testid="accordion-title"
      data-status-counts={statusCounts ? JSON.stringify(statusCounts) : undefined}
    >
      Round {gameWeek}
    </div>
  ),
}));

vi.mock('../ResultTable', () => ({
  default: ({ results }: { results: { _id: string }[] }) => (
    <div data-testid="result-table" data-result-ids={results.map(result => result._id).join(',')}>
      {results.length} results
    </div>
  ),
}));

vi.mock('../ByeGames', () => ({
  default: ({ results }: { results: T_FETCH_RESULTS['results'] }) => (
    <div data-testid="bye-games">{results.map(result => result._id).join(',')}</div>
  ),
}));

vi.mock('../../../../../components/accordion', () => ({
  CustomAccordion: ({
    children,
    title,
    isExpanded,
  }: {
    children: React.ReactNode;
    title: React.ReactNode;
    isExpanded: boolean;
  }) => (
    <div data-testid="accordion" data-expanded={String(isExpanded)}>
      <div data-testid="accordion-title-wrapper">{title}</div>
      <div data-testid="accordion-content">{children}</div>
    </div>
  ),
}));

vi.mock('../../../../../components', () => ({
  SectionContainer: ({ children, subtitle }: { children: React.ReactNode; subtitle?: string }) => (
    <div data-testid="section-container">
      <div data-testid="section-subtitle">{subtitle}</div>
      {children}
    </div>
  ),
  CustomTypography: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../../../../utils', () => ({
  parseDate: (dateStr: string) => `Parsed:${dateStr}`,
}));

const makeResult = (overrides: Partial<T_FETCH_RESULTS['results'][number]> = {}) =>
  ({
    _id: 'r-1',
    date: '2020-06-01T10:00:00.000Z',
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

const renderSection = (props: Partial<React.ComponentProps<typeof AccordionSection>> = {}) =>
  render(
    <MemoryRouter>
      <TestWrapper>
        <AccordionSection gameWeek="1" gwResults={[makeResult()]} isExpanded={false} {...props} />
      </TestWrapper>
    </MemoryRouter>
  );

describe('AccordionSection', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ isOrgAuth: false });
    mockUseCustomParams.mockReturnValue({ orgId: 'org-1', orgSeasonId: 'os-1' });
  });

  it('places round-wide admin actions before the results tables, not in the title', () => {
    mockUseAuth.mockReturnValue({ isOrgAuth: true });
    renderSection({
      gwResults: [
        makeResult({ _id: 'first' }),
        makeResult({ _id: 'second', date: '2020-06-08T10:00:00.000Z' }),
      ],
    });

    const actions = screen.getByTestId('admin-actions');
    expect(screen.getByTestId('accordion-title-wrapper')).not.toContainElement(actions);
    expect(actions.compareDocumentPosition(screen.getAllByTestId('result-table')[0])).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    expect(within(actions).getByTestId('batch-confirm')).toHaveAttribute(
      'data-result-ids',
      'first,second'
    );
    expect(within(actions).getByTestId('edit-round')).toHaveAttribute(
      'data-result-ids',
      'first,second'
    );
    expect(within(actions).getByTestId('edit-round')).toHaveAttribute(
      'data-season-query-id',
      'os-1'
    );
  });

  it.each([
    { status: RESULT_STATUS.SUBMITTED, icon: 'submitted' },
    { status: RESULT_STATUS.DISPUTED, icon: 'disputed' },
    { status: null, icon: 'pending' },
  ])(
    'shows confirm and passes the $icon count to the title for eligible results',
    ({ status, icon }) => {
      mockUseAuth.mockReturnValue({ isOrgAuth: true });
      renderSection({
        gwResults: [
          makeResult({
            resultStatus: status as T_FETCH_RESULTS['results'][number]['resultStatus'],
          }),
        ],
      });
      expect(screen.getByTestId('accordion-title')).toHaveAttribute(
        'data-status-counts',
        JSON.stringify({
          pending: Number(icon === 'pending'),
          disputed: Number(icon === 'disputed'),
          submitted: Number(icon === 'submitted'),
        })
      );
      expect(screen.getByTestId('batch-confirm')).toBeInTheDocument();
    }
  );

  it.each([
    { status: RESULT_STATUS.CONFIRMED, date: '2020-01-01' },
    { status: null, date: '2099-01-01' },
  ])('hides confirmation for ineligible results', ({ status, date }) => {
    mockUseAuth.mockReturnValue({ isOrgAuth: true });
    renderSection({
      gwResults: [
        makeResult({
          date,
          resultStatus: status as T_FETCH_RESULTS['results'][number]['resultStatus'],
        }),
      ],
    });
    expect(screen.queryByTestId('batch-confirm')).not.toBeInTheDocument();
    expect(screen.getByTestId('edit-round')).toBeInTheDocument();
    expect(screen.getByTestId('accordion-title')).toHaveAttribute(
      'data-status-counts',
      JSON.stringify({ pending: 0, disputed: 0, submitted: 0 })
    );
  });

  it('uses the default query season on the organization page', () => {
    mockUseAuth.mockReturnValue({ isOrgAuth: true });
    mockUseCustomParams.mockReturnValue({ orgId: 'org-1' });
    renderSection();
    expect(screen.getByTestId('edit-round')).toHaveAttribute('data-season-query-id', 'default');
  });

  it('does not expose admin controls to other users', () => {
    renderSection();
    expect(screen.queryByTestId('admin-actions')).not.toBeInTheDocument();
    expect(screen.getByTestId('accordion-title')).not.toHaveAttribute('data-status-counts');
  });

  it('renders the accordion', () => {
    renderSection();
    expect(screen.getByTestId('accordion')).toBeInTheDocument();
    expect(screen.getByTestId('accordion')).toHaveAttribute('data-expanded', 'false');
  });

  it('renders the AccordionTitle with the correct gameWeek', () => {
    renderSection({ gameWeek: '5' });
    expect(screen.getByText('Round 5')).toBeInTheDocument();
  });

  it('creates one section per distinct date', () => {
    const results = [
      makeResult({ _id: 'r-1', date: '2020-06-01T10:00:00.000Z' }),
      makeResult({ _id: 'r-2', date: '2020-06-01T14:00:00.000Z' }), // same day
      makeResult({ _id: 'r-3', date: '2020-06-08T10:00:00.000Z' }), // different day
    ];
    renderSection({ gwResults: results });
    const sections = screen.getAllByTestId('section-container');
    expect(sections).toHaveLength(2);
  });

  it('sorts date sections with the most recent date first', () => {
    const results = [
      makeResult({ _id: 'r-1', date: '2020-06-01T10:00:00.000Z' }),
      makeResult({ _id: 'r-2', date: '2020-06-15T10:00:00.000Z' }),
    ];
    renderSection({ gwResults: results });
    const subtitles = screen.getAllByTestId('section-subtitle');
    expect(subtitles[0]).toHaveTextContent('Parsed:2020-06-15');
    expect(subtitles[1]).toHaveTextContent('Parsed:2020-06-01');
  });

  it('passes the correct results to ResultTable for each date group', () => {
    const results = [
      makeResult({ _id: 'r-1', date: '2020-06-01T10:00:00.000Z' }),
      makeResult({ _id: 'r-2', date: '2020-06-01T12:00:00.000Z' }),
      makeResult({ _id: 'r-3', date: '2020-06-08T10:00:00.000Z' }),
    ];
    renderSection({ gwResults: results });
    const tables = screen.getAllByTestId('result-table');
    expect(tables).toHaveLength(2);
    expect(tables.find(t => t.textContent === '2 results')).toBeInTheDocument();
    expect(tables.find(t => t.textContent === '1 results')).toBeInTheDocument();
  });

  it('sorts fixtures by kickoff time earliest first', () => {
    renderSection({
      gwResults: [
        makeResult({ _id: 'late', kickoffTime: '18:00' }),
        makeResult({ _id: 'early', kickoffTime: '09:00' }),
        makeResult({ _id: 'middle', kickoffTime: '12:00' }),
        makeResult({ _id: 'default-time', kickoffTime: null }),
      ],
    });

    expect(screen.getByTestId('result-table')).toHaveAttribute(
      'data-result-ids',
      'early,default-time,middle,late'
    );
  });

  it('renders bye games separately from the dated result tables', () => {
    renderSection({
      gwResults: [makeResult({ _id: 'normal-1' }), makeResult({ _id: 'bye-1', isBye: true })],
    });

    expect(screen.getByTestId('result-table')).toHaveTextContent('1 results');
    expect(screen.getByTestId('bye-games')).toHaveTextContent('bye-1');
  });
});
