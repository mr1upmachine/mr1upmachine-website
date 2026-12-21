// The palettes set on stream, as the bot saves them in KV (stream-engine: examples/palette).
import { HEX_COLOR } from './palettePatterns';

export interface PaletteEntry {
  id?: number;
  timestamp: string;
  username: string;
  /** The colors, such as "ff5e5b,ffb400". */
  text: string;
  /** Tile size and speed, when they were given. */
  size?: number | string;
  speed?: number | string;
}

export interface Palette {
  id?: number;
  timestamp: string;
  username: string;
  colors: readonly string[];
  size?: number;
  speed?: number;
}

const toNumber = (value: number | string | undefined): number | undefined =>
  value === undefined || value === '' || !Number.isFinite(Number(value))
    ? undefined
    : Number(value);

const toPalette = ({ id, timestamp, username, text, size, speed }: PaletteEntry): Palette => ({
  id,
  timestamp,
  username,
  colors: text.split(',').map((color) => color.trim().toLowerCase()),
  size: toNumber(size),
  speed: toNumber(speed),
});

const isReadable = ({ colors, timestamp }: Palette): boolean =>
  colors.length > 1 &&
  colors.every((color) => HEX_COLOR.test(color)) &&
  !Number.isNaN(Date.parse(timestamp));

/** The palettes that can be shown, newest first. */
export const toHistory = (entries: readonly PaletteEntry[]): Palette[] =>
  entries
    .map(toPalette)
    .filter(isReadable)
    .toSorted((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

/** Size and speed that were given, as [name, value]. */
const options = ({ size, speed }: Palette): [string, string][] =>
  Object.entries({ size, speed }).flatMap(([name, value]): [string, string][] =>
    value === undefined ? [] : [[name, String(value)]]
  );

/** What sets it again in chat. */
export const commandText = (palette: Palette): string =>
  ['!setpalette', ...palette.colors, ...options(palette).map((pair) => pair.join('='))].join(' ');

/** Its address in the palette editor. */
export const editorUrl = (palette: Palette): string =>
  `/palette?${[['colors', palette.colors.join(',')], ...options(palette)].map((pair) => pair.join('=')).join('&')}`;
