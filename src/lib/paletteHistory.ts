// The palettes set on stream, as the bot saves them in KV (stream-engine: examples/palette).
import { isHex } from './palette';

export interface PaletteEntry {
  id?: number;
  timestamp: string;
  username: string;
  /** The colors, such as "ff5e5b,ffb400". */
  text: string;
  /** Tile size and speed, when they were given. */
  size?: number | string;
  speed?: number | string;
  /** The game it belongs to, for a game palette. */
  game?: string;
}

export interface PastPalette {
  id?: number;
  timestamp: string;
  username: string;
  colors: readonly string[];
  size?: number;
  speed?: number;
  game?: string;
}

const toNumber = (value: number | string | undefined): number | undefined =>
  value === undefined || value === '' || !Number.isFinite(Number(value))
    ? undefined
    : Number(value);

const toPalette = ({
  id,
  timestamp,
  username,
  text,
  size,
  speed,
  game,
}: PaletteEntry): PastPalette => ({
  id,
  timestamp,
  username,
  colors: text.split(',').map((color) => color.trim().toLowerCase()),
  size: toNumber(size),
  speed: toNumber(speed),
  game,
});

const isReadable = ({ colors, timestamp }: PastPalette): boolean =>
  colors.length > 1 && colors.every(isHex) && !Number.isNaN(Date.parse(timestamp));

/** The palettes that can be shown, newest first. */
export const toHistory = (entries: readonly PaletteEntry[]): PastPalette[] =>
  entries
    .map(toPalette)
    .filter(isReadable)
    .toSorted((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

/** The palettes of games, by the game's name. */
export const toGamePalettes = (entries: readonly PaletteEntry[]): PastPalette[] =>
  entries
    .map(toPalette)
    .filter((palette) => palette.game && isReadable(palette))
    .toSorted((a, b) => (a.game ?? '').localeCompare(b.game ?? ''));

/** Size and speed that were given, as [name, value]. */
const options = ({ size, speed }: PastPalette): [string, string][] =>
  Object.entries({ size, speed }).flatMap(([name, value]): [string, string][] =>
    value === undefined ? [] : [[name, String(value)]]
  );

/** What sets it again as the reward's text: its colors, then the size and speed that were given. */
export const redeemText = (palette: PastPalette): string =>
  [...palette.colors, ...options(palette).map((pair) => pair.join('='))].join(' ');

/** What sets it again in chat. */
export const commandText = (palette: PastPalette): string => `!setpalette ${redeemText(palette)}`;

/** Its address in the palette editor. */
export const editorUrl = (palette: PastPalette): string =>
  `/palette?${[['colors', palette.colors.join(',')], ...options(palette)].map((pair) => pair.join('=')).join('&')}`;
