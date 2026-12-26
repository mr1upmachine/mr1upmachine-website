import { describe, expect, it } from 'vitest';
import {
  PLAIN_STAR,
  STAR_TINTS,
  TINTED_SHARE,
  moonPath,
  moonPhase,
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

describe('moonPhase', () => {
  const DAY_OF_PHASE = 1 / 29.53;

  it.each([
    ['new', '2000-01-06T18:14Z', 0],
    ['new', '2024-04-08T18:21Z', 0],
    ['the first quarter', '2025-01-06T23:56Z', 0.25],
    ['full', '2025-03-14T06:55Z', 0.5],
    ['the last quarter', '2025-01-21T20:31Z', 0.75],
    ['full, before the known new moon', '1999-12-22T17:31Z', 0.5],
    ['new, before the known new moon', '1999-08-11T11:08Z', 0],
  ])('is %s on %s', (_, date, expected) => {
    const phase = moonPhase(new Date(date));
    expect(phase).toBeGreaterThanOrEqual(0);
    expect(phase).toBeLessThan(1);
    // Just before a new moon the phase is almost 1, which is as near to 0 as just after it
    const apart = Math.abs(phase - expected);
    expect(Math.min(apart, 1 - apart)).toBeLessThan(DAY_OF_PHASE);
  });
});

describe('moonPath', () => {
  it.each([
    ['new', 0, 'M0 -10A10 10 0 0 1 0 10A10.00 10 0 0 0 0 -10Z'],
    ['a waxing crescent', 0.125, 'M0 -10A10 10 0 0 1 0 10A7.07 10 0 0 0 0 -10Z'],
    ['the first quarter', 0.25, 'M0 -10A10 10 0 0 1 0 10A0.00 10 0 0 0 0 -10Z'],
    ['waxing gibbous', 0.375, 'M0 -10A10 10 0 0 1 0 10A7.07 10 0 0 1 0 -10Z'],
    ['full', 0.5, 'M0 -10A10 10 0 0 0 0 10A10.00 10 0 0 0 0 -10Z'],
    ['waning gibbous', 0.625, 'M0 -10A10 10 0 0 0 0 10A7.07 10 0 0 0 0 -10Z'],
    ['a waning crescent', 0.875, 'M0 -10A10 10 0 0 0 0 10A7.07 10 0 0 1 0 -10Z'],
    ['a waxing crescent, a month later', 1.125, 'M0 -10A10 10 0 0 1 0 10A7.07 10 0 0 0 0 -10Z'],
  ])('draws %s at %d', (_, phase, path) => {
    expect(moonPath(phase, 10)).toBe(path);
  });
});
