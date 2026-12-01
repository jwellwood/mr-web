import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { FETCH_ORG_TEAMS } from '../../../organization/graphql';
import { useTeamOptions } from '../useTeamOptions';

const request = {
  query: FETCH_ORG_TEAMS,
  variables: { orgId: 'org-1', includeInactive: true },
};

function makeWrapper(mocks: MockLink.MockedResponse[]) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MockedProvider mocks={mocks}>
        <MemoryRouter initialEntries={['/org/org-1']}>
          <Routes>
            <Route path="/org/:orgId" element={children} />
          </Routes>
        </MemoryRouter>
      </MockedProvider>
    );
  };
}

describe('useTeamOptions', () => {
  it('maps active and inactive organization teams to options', async () => {
    const { result } = renderHook(() => useTeamOptions(), {
      wrapper: makeWrapper([
        {
          request,
          result: {
            data: {
              teams: [
                {
                  _id: 'team-1',
                  teamName: 'United',
                  isActive: true,
                  teamBadge: null,
                  homeShirt: null,
                  awayShirt: null,
                },
                {
                  _id: 'team-2',
                  teamName: 'City',
                  isActive: false,
                  teamBadge: null,
                  homeShirt: null,
                  awayShirt: null,
                },
              ],
            },
          },
        },
      ]),
    });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBeUndefined();
    expect(result.current.teamOptions).toEqual([
      { value: 'team-1', label: 'United' },
      { value: 'team-2', label: 'City' },
    ]);
  });

  it('returns no options for an empty organization', async () => {
    const { result } = renderHook(() => useTeamOptions(), {
      wrapper: makeWrapper([{ request, result: { data: { teams: [] } } }]),
    });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.teamOptions).toEqual([]);
    expect(result.current.error).toBeUndefined();
  });

  it('exposes an organization teams query error', async () => {
    const { result } = renderHook(() => useTeamOptions(), {
      wrapper: makeWrapper([{ request, error: new Error('Teams unavailable') }]),
    });

    await waitFor(() => expect(result.current.error?.message).toBe('Teams unavailable'));
    expect(result.current.loading).toBe(false);
    expect(result.current.teamOptions).toEqual([]);
  });
});
