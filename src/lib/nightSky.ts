/** Gives a number from 0 up to 1, as Math.random does. */
export type Random = () => number;

export const PLAIN_STAR = '#ffffff';

/** The colors real stars have, paled so they still read as stars. */
export const STAR_TINTS = ['#8fb8ff', '#ffd966', '#ffa65c', '#ff8a80'] as const;

/** How many of the stars have a color. */
export const TINTED_SHARE = 0.06;

export const pick = <T>(items: readonly T[], random: Random): T | undefined =>
  items[Math.floor(random() * items.length)];

/** One of the items, but only as often as the chance (0 to 1) says. */
export const pickSometimes = <T>(
  items: readonly T[],
  chance: number,
  random: Random
): T | undefined => (random() < chance ? pick(items, random) : undefined);

export const starColor = (random: Random): string =>
  pickSometimes(STAR_TINTS, TINTED_SHARE, random) ?? PLAIN_STAR;
