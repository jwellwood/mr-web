import type { T_FETCH_TEAM_QUERY } from '../graphql';

export function makeTeam(
  overrides: Partial<T_FETCH_TEAM_QUERY['team']> = {}
): T_FETCH_TEAM_QUERY['team'] {
  return {
    _id: 'team-1',
    teamName: 'United',
    yearFounded: '2000-01-01T00:00:00.000Z',
    location: 'London',
    country: 'GB',
    stadiumName: 'Ground',
    stadiumLocation: 'Main Street',
    stadiumCapacity: '10000',
    stadiumSurface: 'Grass',
    homeShirt: '#111111',
    homeShorts: '#222222',
    homeSocks: '#333333',
    awayShirt: '#444444',
    awayShorts: '#555555',
    awaySocks: '#666666',
    kitsBackground: '#777777',
    isActive: true,
    teamRoles: [],
    teamBadge: null,
    orgId: {
      _id: 'org-1',
      name: 'Organization',
      badge: { public_id: 'org-badge', url: 'https://example.com/org-badge.png' },
    },
    ...overrides,
  };
}
