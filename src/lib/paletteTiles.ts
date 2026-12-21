// The stream's background as tiles, one pixel each. The colors and grid are the same as the palette
// editor's (src/pages/palette/index.astro): change both together.
const REF_W = 2560;
const REF_H = 1440;
const MIN_SIZE = 16;
const MAX_SIZE = 1440;
const DEFAULT_SIZE = 52;

type Rgb = readonly number[];

export interface TileGrid {
  columns: number;
  rows: number;
  /** How big all the tiles are next to the picture, in percent: over 100 when the outer ones are cropped. */
  width: number;
  height: number;
}

/** The tiles that cover the picture. */
export const tileGrid = (size: number = DEFAULT_SIZE): TileGrid => {
  const tile = Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(size)));
  const columns = Math.ceil(REF_W / tile);
  const rows = Math.ceil(REF_H / tile);
  return {
    columns,
    rows,
    width: ((columns * tile) / REF_W) * 100,
    height: ((rows * tile) / REF_H) * 100,
  };
};

const toRgb = (hex: string): Rgb => [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16));

/** The blend of neighboring colors at `at`, from 0 to 1, where the last one runs back to the first. */
const colorAt = (colors: readonly Rgb[], at: number): Rgb => {
  const position = (at % 1) * colors.length;
  const index = Math.floor(position);
  const from = colors[index];
  const to = colors[(index + 1) % colors.length];
  return from.map((channel, k) => Math.round(channel + (to[k] - channel) * (position - index)));
};

/** Each tile's red, green, blue and alpha, row by row. Tiles on a diagonal share a color, from the top right. */
export const tilePixels = (
  hexColors: readonly string[],
  columns: number,
  rows: number
): Uint8ClampedArray<ArrayBuffer> => {
  const colors = hexColors.map(toRgb);
  const last = Math.max(1, columns + rows - 2);
  const diagonals = Array.from({ length: columns + rows - 1 }, (_, d) => [
    ...colorAt(colors, d / last),
    255,
  ]);
  return Uint8ClampedArray.from(
    Array.from(
      { length: columns * rows },
      (_, i) => diagonals[Math.floor(i / columns) + columns - 1 - (i % columns)]
    ).flat()
  );
};
