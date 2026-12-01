import { MockLink } from '@apollo/client/testing';
import { MockedProvider } from '@apollo/client/testing/react';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { FETCH_ORG } from '../../../organization/graphql';
import { useInitialTeamState } from '../useInitialTeamState';

const request = { query: FETCH_ORG, variables: { orgId: 'org-1' } };

function orgMock(city: string | null, country: string | null): MockLink.MockedResponse {
  return {
    request,
    result: {
      data: {
        org: {
          _id: 'org-1',
          name: 'Organization',
          website: null,
          yearFounded: null,
          city,
          country,
          competitions: [],
          badge: null,
        },
      },
    },
  };
}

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

describe('useInitialTeamState', () => {
  it('loads the organization and uses its location for the initial form', async () => {
    const { result } = renderHook(() => useInitialTeamState(), {
      wrapper: makeWrapper([orgMock('London', 'GB')]),
    });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBeUndefined();
    expect(result.current.initialTeamDetailsState).toMatchObject({
      teamName: '',
      location: 'London',
      country: 'GB',
      isActive: true,
    });
  });

  it('uses empty location defaults when the organization does not provide them', async () => {
    const { result } = renderHook(() => useInitialTeamState(), {
      wrapper: makeWrapper([orgMock(null, null)]),
    });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.initialTeamDetailsState).toMatchObject({ location: '', country: '' });
    expect(result.current.error).toBeUndefined();
  });

  it('exposes an organization query error', async () => {
    const { result } = renderHook(() => useInitialTeamState(), {
      wrapper: makeWrapper([{ request, error: new Error('Organization unavailable') }]),
    });

    await waitFor(() => expect(result.current.error?.message).toBe('Organization unavailable'));
    expect(result.current.loading).toBe(false);
  });
});
