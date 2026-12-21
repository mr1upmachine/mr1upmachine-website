// The stream's background as tiles, one pixel each, for the small pictures of past palettes.
import {
  blendAt,
  clampSize,
  DEFAULT_PALETTE,
  geometry,
  REF_HEIGHT,
  REF_WIDTH,
  toRgb,
} from './palette';

export interface TileGrid {
  columns: number;
  rows: number;
  /** How big all the tiles are next to the picture, in percent: over 100 when the outer ones are cropped. */
  width: number;
  height: number;
}

/** The tiles that cover the picture. */
export const tileGrid = (size: number = DEFAULT_PALETTE.size): TileGrid => {
  const tile = clampSize(size, DEFAULT_PALETTE.size);
  const { columns, rows } = geometry(tile);
  return {
    columns,
    rows,
    width: ((columns * tile) / REF_WIDTH) * 100,
    height: ((rows * tile) / REF_HEIGHT) * 100,
  };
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
    ...blendAt(colors, d / last),
    255,
  ]);
  return Uint8ClampedArray.from(
    Array.from(
      { length: columns * rows },
      (_, i) => diagonals[Math.floor(i / columns) + columns - 1 - (i % columns)]
    ).flat()
  );
};
