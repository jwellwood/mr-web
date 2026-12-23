import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { Result } from '../../../organization/router/routes';
import { FETCH_RESULT } from '../../graphql';

const { useQuery } = vi.hoisted(() => ({ useQuery: vi.fn() }));

vi.mock('@apollo/client/react', () => ({ useQuery }));
vi.mock('../../pages/ResultPage', () => ({
  default: ({ data }: { data: { result: { _id: string } } }) => <div>{data.result._id}</div>,
}));

it('loads the single result for the result route', async () => {
  useQuery.mockReturnValue({ data: { result: { _id: 'result-1' } }, loading: false });

  render(
    <MemoryRouter initialEntries={['/org/org-1/org_season/season-1/result/result-1']}>
      <Routes>
        <Route
          path="/org/:orgId/org_season/:orgSeasonId/result/:resultId"
          element={
            <Suspense fallback="Loading">
              <Result />
            </Suspense>
          }
        />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByText('result-1', {}, { timeout: 10000 })).toBeInTheDocument();
  expect(useQuery).toHaveBeenCalledWith(FETCH_RESULT, { variables: { resultId: 'result-1' } });
}, 15000);
