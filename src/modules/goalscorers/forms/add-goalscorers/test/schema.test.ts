import { describe, expect, it } from 'vitest';
import { createAddGoalscorersSchema } from '../schema';

describe('createAddGoalscorersSchema', () => {
  const schema = createAddGoalscorersSchema(3);

  it('accepts assigned goals below the team total', () => {
    const result = schema.safeParse({ goalscorers: [{ playerId: 'player-1', goals: 1 }] });

    expect(result.success).toBe(true);
  });

  it('coerces goal values and accepts multiple scorers at the team total', () => {
    const result = schema.parse({
      goalscorers: [
        { playerId: 'player-1', goals: '2' },
        { playerId: 'player-2', goals: '1' },
      ],
    });

    expect(result.goalscorers).toEqual([
      { playerId: 'player-1', goals: 2 },
      { playerId: 'player-2', goals: 1 },
    ]);
  });

  it('rejects totals above the team score', () => {
    const result = schema.safeParse({
      goalscorers: [
        { playerId: 'player-1', goals: 2 },
        { playerId: 'player-2', goals: 2 },
      ],
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['goalscorers'],
          message: 'Total goals cannot exceed 3',
        }),
      ])
    );
  });

  it.each([
    { name: 'no scorers', goalscorers: [] },
    { name: 'an empty player', goalscorers: [{ playerId: '', goals: 1 }] },
    { name: 'missing goals', goalscorers: [{ playerId: 'player-1' }] },
    { name: 'zero goals', goalscorers: [{ playerId: 'player-1', goals: 0 }] },
  ])('rejects $name', ({ goalscorers }) => {
    expect(schema.safeParse({ goalscorers }).success).toBe(false);
  });
});
