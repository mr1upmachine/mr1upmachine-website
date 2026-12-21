import { describe, expect, it } from 'vitest';
import {
  PLAIN_STAR,
  STAR_TINTS,
  TINTED_SHARE,
  pick,
  pickSometimes,
  starColor,
  starTop,
} from './nightSky';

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

describe('starTop', () => {
  it.each([
    [0, 0],
    [0.5, 41.25],
    [0.7878, 65],
    [0.947, 82.5],
    [1, 100],
  ])('a roll of %d is %d% down', (roll, top) => {
    expect(starTop(rolls(roll))).toBeCloseTo(top, 1);
  });

  it.each([
    [0, 32.5, 0.394],
    [32.5, 65, 0.394],
    [65, 82.5, 0.159],
    [82.5, 100, 0.053],
  ])('from %d% to %d% down are %d of the stars', (from, to, share) => {
    const tops = Array.from({ length: 1000 }, (_, i) => starTop(() => i / 1000));
    expect(tops.filter((top) => top >= from && top < to).length / 1000).toBeCloseTo(share, 2);
  });
});
