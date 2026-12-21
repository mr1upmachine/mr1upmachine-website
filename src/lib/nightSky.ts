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

/** How far down the sky is fully dark, in percent. The gradient in NightBackground.astro starts there. */
export const DARK_UNTIL = 65;

/**
 * How far down a star is, in percent. They're spread evenly over the dark part, then get fewer and
 * fewer down to the bottom, where there are none.
 */
export const starTop = (random: Random): number => {
  const fade = 100 - DARK_UNTIL;
  // The fading part holds half the stars it would if it were dark.
  const total = DARK_UNTIL + fade / 2;
  const place = random() * total;
  return place < DARK_UNTIL ? place : 100 - Math.sqrt(2 * fade * (total - place));
};
