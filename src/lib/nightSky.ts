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

/** From one new moon to the next on average, in days. */
const LUNAR_MONTH = 29.530588853;

const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

const DAY = 24 * 60 * 60 * 1000;

/** The part after the point, counted up from the whole number below, so -0.25 gives 0.75. */
const fraction = (n: number): number => n - Math.floor(n);

/**
 * How far the moon is through its phases: 0 is new, 0.25 the first quarter, 0.5 full and 0.75 the
 * last quarter. Real months vary a little, so it can be more than half a day off.
 */
export const moonPhase = (date: Date): number =>
  fraction((date.getTime() - KNOWN_NEW_MOON) / DAY / LUNAR_MONTH);

/**
 * The lit part of the moon as an SVG path around 0,0, as seen from the northern hemisphere. It goes
 * down the lit edge, then back up the line between light and dark. The dark part is what's lit half
 * a month later.
 */
export const moonPath = (phase: number, radius: number): string => {
  const waxing = fraction(phase) < 0.5;
  const bend = Math.cos(2 * Math.PI * phase);
  const bendRadius = Math.abs(bend * radius).toFixed(2);
  const edgeSweep = waxing ? 1 : 0;
  const bendSweep = waxing === bend < 0 ? 1 : 0;
  return `M0 ${-radius}A${radius} ${radius} 0 0 ${edgeSweep} 0 ${radius}A${bendRadius} ${radius} 0 0 ${bendSweep} 0 ${-radius}Z`;
};
