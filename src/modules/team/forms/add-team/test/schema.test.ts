import { describe, expect, it } from 'vitest';
import { mapFormDataToMutationInput, TeamDetailsSchema } from '../schema';

const validTeam = {
  teamName: 'FC',
  location: null,
  country: 'GB',
  isActive: true,
};

describe('TeamDetailsSchema', () => {
  it('accepts a two-character team name and a five-character stadium capacity', () => {
    const result = TeamDetailsSchema.safeParse({ ...validTeam, stadiumCapacity: '99999' });

    expect(result.success).toBe(true);
  });

  it.each([
    { field: 'teamName', value: 'F' },
    { field: 'stadiumCapacity', value: '100000' },
    { field: 'country', value: null },
    { field: 'isActive', value: undefined },
  ])('rejects invalid $field', ({ field, value }) => {
    const result = TeamDetailsSchema.safeParse({ ...validTeam, [field]: value });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map(issue => issue.path)).toContainEqual([field]);
  });

  it('converts a valid founding date and rejects an invalid date', () => {
    const result = TeamDetailsSchema.parse({ ...validTeam, yearFounded: '2000-01-01' });

    expect(result.yearFounded).toEqual(new Date('2000-01-01'));
    expect(TeamDetailsSchema.safeParse({ ...validTeam, yearFounded: 'not a date' }).success).toBe(
      false
    );
    expect(TeamDetailsSchema.safeParse(validTeam).success).toBe(true);
  });
});

describe('mapFormDataToMutationInput', () => {
  it('preserves team details and nullable location', () => {
    const formData = {
      ...validTeam,
      yearFounded: new Date('2000-01-01'),
      stadiumCapacity: '10000',
      isActive: false,
    };

    expect(mapFormDataToMutationInput(formData)).toEqual(formData);
  });
});
