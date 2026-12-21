import { describe, expect, it } from 'vitest';
import { tileGrid, tilePixels } from './paletteTiles';

describe('tileGrid', () => {
  it.each([
    [undefined, { columns: 50, rows: 28 }],
    [80, { columns: 32, rows: 18, width: 100, height: 100 }],
    [1440, { columns: 2, rows: 1, width: 112.5, height: 100 }],
    [5000, { columns: 2, rows: 1 }],
    [1, { columns: 160, rows: 90 }],
    [NaN, { columns: 50, rows: 28 }],
  ])('size %j -> %j', (size, grid) => {
    expect(tileGrid(size)).toMatchObject(grid);
  });
});

describe('tilePixels', () => {
  const pixelAt = (pixels: Uint8ClampedArray, columns: number, x: number, y: number) => [
    ...pixels.slice((y * columns + x) * 4, (y * columns + x) * 4 + 4),
  ];

  it('has four numbers for each tile', () => {
    expect(tilePixels(['ff0000', '0000ff'], 4, 3)).toHaveLength(4 * 3 * 4);
  });

  it.each([
    ['top right', 2, 0, [255, 0, 0, 255]],
    ['middle', 1, 1, [0, 0, 255, 255]],
    ['top left', 0, 0, [0, 0, 255, 255]],
    ['bottom right', 2, 2, [0, 0, 255, 255]],
    ['bottom left', 0, 2, [255, 0, 0, 255]],
  ])('the %s tile of a 3x3 picture', (_, x, y, color) => {
    expect(pixelAt(tilePixels(['ff0000', '0000ff'], 3, 3), 3, x, y)).toEqual(color);
  });

  it('blends between neighbouring colors', () => {
    expect(pixelAt(tilePixels(['ff0000', '0000ff'], 5, 1), 5, 3, 0)).toEqual([128, 0, 128, 255]);
  });
});
