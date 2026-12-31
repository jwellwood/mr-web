import { render } from '@testing-library/react';
import React from 'react';
import '@testing-library/jest-dom';
import { describe, it, expect } from 'vitest';
import { T_FETCH_RESULTS } from '../../../graphql';
import { rows } from '../result-table/rows';

const makeResult = (overrides: Partial<T_FETCH_RESULTS['results'][number]> = {}) =>
  ({
    _id: 'r-1',
    date: '2020-06-01T10:00:00.000Z',
    kickoffTime: '15:30',
    gameWeek: 1,
    homeGoals: 2,
    awayGoals: 1,
    isForfeit: false,
    resultStatus: null,
    homeTeam: { _id: 'h-1', teamName: 'Home FC' },
    awayTeam: { _id: 'a-1', teamName: 'Away FC' },
    competitionId: { _id: 'c-1', name: 'League' },
    orgSeasonId: { _id: 'os-1' },
    homeGoalscorers: [],
    awayGoalscorers: [],
    submittedByTeam: null,
    confirmedByTeam: null,
    ...overrides,
  }) as T_FETCH_RESULTS['results'][number];

describe('rows()', () => {
  it('returns one row per result', () => {
    const result = rows([makeResult(), makeResult({ _id: 'r-2' })], 'org-1');
    expect(result).toHaveLength(2);
  });

  it('maps homeTeam and awayTeam names', () => {
    const [row] = rows([makeResult()], 'org-1');
    const { container: homeContainer } = render(row.homeTeam.value);
    const { container: awayContainer } = render(row.awayTeam.value);

    expect(homeContainer).toHaveTextContent('Home FC');
    expect(awayContainer).toHaveTextContent('Away FC');
  });

  it('provides a React element for the divider', () => {
    const [row] = rows([makeResult()], 'org-1');
    expect(React.isValidElement(row.divider.value)).toBe(true);
  });

  it('returns an empty array when given no results', () => {
    expect(rows([], 'org-1')).toHaveLength(0);
  });
});
