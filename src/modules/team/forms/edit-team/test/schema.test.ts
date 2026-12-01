import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeTeam } from '../../../test/teamFixtures';
import { mapFormDataToMutationInput, mapTeamDataToFormData } from '../schema';

const team = makeTeam();

afterEach(() => {
  vi.useRealTimers();
});

describe('mapTeamDataToFormData', () => {
  it('maps existing details and converts the founding date', () => {
    expect(mapTeamDataToFormData(team)).toEqual({
      teamName: 'United',
      yearFounded: new Date('2000-01-01T00:00:00.000Z'),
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
    });
  });

  it('supplies form defaults for missing optional details', () => {
    const now = new Date('2024-06-01T00:00:00.000Z');
    vi.useFakeTimers();
    vi.setSystemTime(now);

    expect(
      mapTeamDataToFormData({
        ...team,
        yearFounded: null,
        location: null,
        country: null,
        stadiumName: null,
        stadiumLocation: null,
        stadiumCapacity: null,
        stadiumSurface: null,
        homeShirt: null,
        homeShorts: null,
        homeSocks: null,
        awayShirt: null,
        awayShorts: null,
        awaySocks: null,
        kitsBackground: null,
      })
    ).toEqual({
      teamName: 'United',
      yearFounded: now,
      location: null,
      country: '',
      stadiumName: undefined,
      stadiumLocation: undefined,
      stadiumCapacity: undefined,
      stadiumSurface: undefined,
      homeShirt: '#ffffff',
      homeShorts: '#ffffff',
      homeSocks: '#ffffff',
      awayShirt: '#000000',
      awayShorts: '#000000',
      awaySocks: '#000000',
      kitsBackground: '#808080',
      isActive: true,
    });
  });
});

describe('mapFormDataToMutationInput', () => {
  it('converts the founding date and preserves edited values', () => {
    const input = mapFormDataToMutationInput(mapTeamDataToFormData(team));

    expect(input).toMatchObject({
      teamName: 'United',
      yearFounded: '2000-01-01T00:00:00.000Z',
      stadiumCapacity: '10000',
      homeShirt: '#111111',
      isActive: true,
    });
  });

  it('maps missing optional values to null', () => {
    expect(
      mapFormDataToMutationInput({
        teamName: 'United',
        location: null,
        country: '',
        isActive: false,
      })
    ).toEqual({
      teamName: 'United',
      yearFounded: null,
      location: null,
      country: '',
      stadiumName: null,
      stadiumLocation: null,
      stadiumCapacity: null,
      stadiumSurface: null,
      homeShirt: null,
      homeShorts: null,
      homeSocks: null,
      awayShirt: null,
      awayShorts: null,
      awaySocks: null,
      kitsBackground: null,
      isActive: false,
    });
  });
});
