import { describe, expect, it } from 'vitest';
import { PLAIN_STAR, STAR_TINTS, TINTED_SHARE, pick, pickSometimes, starColor } from './nightSky';

/** Gives these numbers, one after the other. */
const rolls = (...numbers: number[]) => {
  const left = numbers.values();
  return () => left.next().value ?? 0;
};

describe('pick', () => {
  it.each([
    [0, 'a'],
    [0.34, 'b'],
    [0.999, 'c'],
  ])('a roll of %d picks %j', (roll, item) => {
    expect(pick(['a', 'b', 'c'], rolls(roll))).toBe(item);
  });

  it('has nothing to pick from an empty list', () => {
    expect(pick([], rolls(0))).toBeUndefined();
  });
});

describe('pickSometimes', () => {
  it.each([
    [0.25, 0, 'a'],
    [0.25, 0.249, 'a'],
    [0.25, 0.25, undefined],
    [0, 0, undefined],
    [1, 0.999, 'a'],
  ])('with a chance of %d, a roll of %d gives %j', (chance, roll, item) => {
    expect(pickSometimes(['a', 'b'], chance, rolls(roll, 0))).toBe(item);
  });
});

describe('starColor', () => {
  it.each([
    [TINTED_SHARE, 0, PLAIN_STAR],
    [0.999, 0, PLAIN_STAR],
    [0, 0, STAR_TINTS[0]],
    [0, 0.999, STAR_TINTS.at(-1)],
  ])('rolls of %d and %d give %j', (share, tint, color) => {
    expect(starColor(rolls(share, tint))).toBe(color);
  });
});
