// What the palette editor copies, and how its preview is laid out. The numbers are the same as the
// stream overlay's: change both together.
import { FULL_HEX, HEX_PREFIX, SHORT_HEX } from './palettePatterns';

export interface Palette {
  /** A tile's side, in pixels of the reference size. */
  size: number;
  /** Color cycles per BASE_CYCLE_SECONDS: negative runs backwards, 0 stands still. */
  speed: number;
  /** Hex colors without their #. */
  colors: readonly string[];
}

export type Rgb = readonly [number, number, number];

export interface Geometry {
  size: number;
  columns: number;
  rows: number;
  /** How much of the outer tiles is cut off, in pixels. */
  cropX: number;
  cropY: number;
  /** The last diagonal: tiles on the same diagonal share a color. */
  span: number;
}

/** The stream's size. The preview is drawn at it and scaled down, so it's cropped the same way. */
export const REF_WIDTH = 2560;
export const REF_HEIGHT = 1440;
export const MIN_SIZE = 16;
export const MAX_SIZE = 1440;
export const MIN_COLORS = 2;
export const MIN_SPEED = 0.05;
export const MAX_SPEED = 100;
/** How long one full color cycle takes at speed 1. */
export const BASE_CYCLE_SECONDS = 90;

export const DEFAULT_PALETTE: Palette = {
  size: 52,
  speed: 1,
  colors: ['ff5e5b', 'ffb400', '3a0ca3'],
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The fraction of a number, from 0 up to 1, for negative numbers too. */
const wrap = (value: number) => ((value % 1) + 1) % 1;

/** Lowercase, without the #, and "f80" written out as "ff8800". */
export const normalizeHex = (color: string): string => {
  const hex = color.trim().replace(HEX_PREFIX, '').toLowerCase();
  return SHORT_HEX.test(hex) ? Array.from(hex, (digit) => digit + digit).join('') : hex;
};

export const isHex = (color: string): boolean => FULL_HEX.test(color);

export const clampSize = (value: number, fallback: number): number =>
  Number.isNaN(value) ? fallback : clamp(Math.round(value), MIN_SIZE, MAX_SIZE);

/** Keeps the direction and 0, and clamps how fast it goes. */
export const clampSpeed = (value: number, fallback: number): number => {
  if (Number.isNaN(value)) return fallback;
  return value === 0 ? 0 : Math.sign(value) * clamp(Math.abs(value), MIN_SPEED, MAX_SPEED);
};

/** The palette in a link's query, with the default for whatever is missing or wrong. */
export const fromQuery = (search: string): Palette => {
  const params = new URLSearchParams(search);
  const colors = (params.get('colors') ?? '').split(',').map(normalizeHex).filter(isHex);
  return {
    size: clampSize(parseFloat(params.get('size') ?? ''), DEFAULT_PALETTE.size),
    speed: clampSpeed(parseFloat(params.get('speed') ?? ''), DEFAULT_PALETTE.speed),
    colors: colors.length >= MIN_COLORS ? colors : DEFAULT_PALETTE.colors,
  };
};

/** The query with the palette in it, so it can be shared as a link. Keeps what else was there. */
export const toQuery = (palette: Palette, search = ''): string => {
  const params = new URLSearchParams(search);
  params.set('colors', palette.colors.join(','));
  params.set('size', String(palette.size));
  params.set('speed', String(palette.speed));
  return params.toString().replaceAll('%2C', ',');
};

export const geometry = (size: number): Geometry => {
  const columns = Math.ceil(REF_WIDTH / size);
  const rows = Math.ceil(REF_HEIGHT / size);
  return {
    size,
    columns,
    rows,
    cropX: columns * size - REF_WIDTH,
    cropY: rows * size - REF_HEIGHT,
    span: Math.max(1, columns + rows - 2),
  };
};

export const toRgb = (hex: string): Rgb => [
  parseInt(hex.slice(0, 2), 16),
  parseInt(hex.slice(2, 4), 16),
  parseInt(hex.slice(4, 6), 16),
];

/** The color at a point in the cycle: a blend of its two neighbours, wrapping round to the first. */
export const blendAt = (colors: readonly Rgb[], phase: number): Rgb => {
  const position = wrap(phase) * colors.length;
  const index = Math.floor(position);
  const from = colors[index % colors.length];
  const to = colors[(index + 1) % colors.length];
  const blend = (k: 0 | 1 | 2) => Math.round(from[k] + (to[k] - from[k]) * (position - index));
  return [blend(0), blend(1), blend(2)];
};

/** The same, as a CSS color. */
export const colorAt = (colors: readonly Rgb[], phase: number): string =>
  `rgb(${blendAt(colors, phase).join(',')})`;

/** Where the cycle is after some milliseconds. It adds up, so changing speed never jumps. */
export const advance = (phase: number, milliseconds: number, speed: number): number =>
  wrap(phase + (milliseconds / 1000) * (speed / BASE_CYCLE_SECONDS));

/** The redeem's text, such as "ff5e5b ffb400 size=52 speed=1". The command is the same after !setpalette. */
export const argsText = ({ colors, size, speed }: Palette): string =>
  `${colors.join(' ')} size=${size} speed=${speed}`;

/** Such as "50x28 tiles, 40px x, 16px y cropped". */
export const statusText = (size: number): string => {
  const { columns, rows, cropX, cropY } = geometry(size);
  const fit = cropX || cropY ? `${cropX}px x, ${cropY}px y cropped` : 'exact fit';
  return `${columns}x${rows} tiles, ${fit}`;
};

/**
 * Where a dragged item lands, or undefined when it stays where it was.
 * `nearest` counts the items without the dragged one; `after` is which side of that item it's dropped on.
 */
export const dropIndex = (from: number, nearest: number, after: boolean): number | undefined => {
  const to = nearest + (after ? 1 : 0);
  return to === from ? undefined : to;
};

export const moved = <T>(items: readonly T[], from: number, to: number): T[] =>
  items.toSpliced(from, 1).toSpliced(to, 0, items[from]);
