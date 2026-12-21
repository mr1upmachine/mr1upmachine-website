import { describe, expect, it } from 'vitest';
import {
  advance,
  argsText,
  clampSize,
  clampSpeed,
  colorAt,
  DEFAULT_PALETTE,
  dropIndex,
  fromQuery,
  geometry,
  isHex,
  moved,
  normalizeHex,
  statusText,
  toQuery,
  toRgb,
  type Rgb,
} from './palette';

describe('normalizeHex', () => {
  it.each([
    ['ff8800', 'ff8800'],
    ['#FF8800', 'ff8800'],
    ['  #ff8800 ', 'ff8800'],
    ['f80', 'ff8800'],
    ['#F80', 'ff8800'],
    ['nope', 'nope'],
    ['', ''],
  ])('%j -> %j', (color, normalized) => {
    expect(normalizeHex(color)).toBe(normalized);
  });
});

describe('isHex', () => {
  it.each([
    ['ff8800', true],
    ['f80', false],
    ['#ff8800', false],
    ['zzzzzz', false],
  ])('%j: %s', (color, valid) => {
    expect(isHex(color)).toBe(valid);
  });
});

describe('clampSize', () => {
  it.each([
    [52, 52],
    [51.6, 52],
    [1, 16],
    [-40, 16],
    [5000, 1440],
    [Infinity, 1440],
    [NaN, 99],
  ])('%d -> %d', (value, size) => {
    expect(clampSize(value, 99)).toBe(size);
  });
});

describe('clampSpeed', () => {
  it.each([
    [1, 1],
    [2.5, 2.5],
    [0, 0],
    [0.01, 0.05],
    [-0.01, -0.05],
    [-3, -3],
    [500, 100],
    [-500, -100],
    [NaN, 7],
  ])('%d -> %d', (value, speed) => {
    expect(clampSpeed(value, 7)).toBe(speed);
  });
});

describe('fromQuery', () => {
  it.each([
    ['', DEFAULT_PALETTE],
    ['?size=abc&speed=&colors=', DEFAULT_PALETTE],
    ['?colors=ff0000', DEFAULT_PALETTE],
    ['?colors=ff0000,nope', DEFAULT_PALETTE],
    ['?size=100', { ...DEFAULT_PALETTE, size: 100 }],
    ['?size=2', { ...DEFAULT_PALETTE, size: 16 }],
    ['?speed=-2', { ...DEFAULT_PALETTE, speed: -2 }],
    ['?speed=0', { ...DEFAULT_PALETTE, speed: 0 }],
    ['?colors=f00,%2300FF00', { ...DEFAULT_PALETTE, colors: ['ff0000', '00ff00'] }],
    ['?colors=f00,nope,0000ff', { ...DEFAULT_PALETTE, colors: ['ff0000', '0000ff'] }],
    [
      '?colors=111111,222222,333333,444444&size=20&speed=0.5',
      { size: 20, speed: 0.5, colors: ['111111', '222222', '333333', '444444'] },
    ],
  ])('%j', (search, palette) => {
    expect(fromQuery(search)).toEqual(palette);
  });
});

describe('toQuery', () => {
  it.each([
    [DEFAULT_PALETTE, '', 'colors=ff5e5b,ffb400,3a0ca3&size=52&speed=1'],
    [
      { size: 20, speed: -0.5, colors: ['111111', '222222'] },
      '',
      'colors=111111,222222&size=20&speed=-0.5',
    ],
    [DEFAULT_PALETTE, '?ref=chat&size=9', 'ref=chat&size=52&colors=ff5e5b,ffb400,3a0ca3&speed=1'],
  ])('%j onto %j', (palette, search, query) => {
    expect(toQuery(palette, search)).toBe(query);
  });

  it.each([
    DEFAULT_PALETTE,
    { size: 16, speed: 0, colors: ['000000', 'ffffff'] },
    { size: 1440, speed: -100, colors: ['123456', 'abcdef', '0f0f0f', 'f0f0f0'] },
  ])('reads back the same: %j', (palette) => {
    expect(fromQuery(toQuery(palette))).toEqual(palette);
  });
});

describe('geometry', () => {
  it.each([
    [52, { size: 52, columns: 50, rows: 28, cropX: 40, cropY: 16, span: 76 }],
    [80, { size: 80, columns: 32, rows: 18, cropX: 0, cropY: 0, span: 48 }],
    [1440, { size: 1440, columns: 2, rows: 1, cropX: 320, cropY: 0, span: 1 }],
  ])('of size %i', (size, expected) => {
    expect(geometry(size)).toEqual(expected);
  });
});

describe('toRgb', () => {
  it.each([
    ['000000', [0, 0, 0]],
    ['ffffff', [255, 255, 255]],
    ['ff8800', [255, 136, 0]],
    ['3a0ca3', [58, 12, 163]],
  ])('%s', (hex, rgb) => {
    expect(toRgb(hex)).toEqual(rgb);
  });
});

describe('colorAt', () => {
  const colors: Rgb[] = [
    [0, 0, 0],
    [100, 200, 50],
  ];

  it.each([
    [0, 'rgb(0,0,0)'],
    [0.25, 'rgb(50,100,25)'],
    [0.5, 'rgb(100,200,50)'],
    // Past the last color it blends back to the first
    [0.75, 'rgb(50,100,25)'],
    [1, 'rgb(0,0,0)'],
    [1.25, 'rgb(50,100,25)'],
    [-0.25, 'rgb(50,100,25)'],
  ])('at %d', (phase, color) => {
    expect(colorAt(colors, phase)).toBe(color);
  });
});

describe('advance', () => {
  it.each([
    [0, 9000, 1, 0.1],
    [0.95, 9000, 1, 0.05],
    [0, 9000, -1, 0.9],
    [0.5, 9000, 0, 0.5],
    [0, 4500, 10, 0.5],
  ])('from %d after %ims at speed %d', (phase, milliseconds, speed, next) => {
    expect(advance(phase, milliseconds, speed)).toBeCloseTo(next);
  });
});

describe('argsText', () => {
  it.each([
    [DEFAULT_PALETTE, 'ff5e5b ffb400 3a0ca3 size=52 speed=1'],
    [{ size: 16, speed: -0.5, colors: ['000000', 'ffffff'] }, '000000 ffffff size=16 speed=-0.5'],
  ])('%j', (palette, text) => {
    expect(argsText(palette)).toBe(text);
  });
});

describe('statusText', () => {
  it.each([
    [52, '50x28 tiles, 40px x, 16px y cropped'],
    [80, '32x18 tiles, exact fit'],
    [1440, '2x1 tiles, 320px x, 0px y cropped'],
  ])('of size %i', (size, text) => {
    expect(statusText(size)).toBe(text);
  });
});

describe('dropIndex and moved', () => {
  // Dragging one of a, b, c, d. `nearest` counts the three that aren't dragged.
  it.each([
    ['a', 0, false, 'abcd'],
    ['a', 0, true, 'bacd'],
    ['a', 2, true, 'bcda'],
    ['b', 0, false, 'bacd'],
    ['b', 0, true, 'abcd'],
    ['b', 1, false, 'abcd'],
    ['b', 1, true, 'acbd'],
    ['d', 0, false, 'dabc'],
    ['d', 2, false, 'abdc'],
    ['d', 2, true, 'abcd'],
  ])('%s dropped by item %i (after: %s) gives %s', (dragged, nearest, after, result) => {
    const items = [...'abcd'];
    const from = items.indexOf(dragged);
    const to = dropIndex(from, nearest, after);
    expect((to === undefined ? items : moved(items, from, to)).join('')).toBe(result);
    expect(to === undefined).toBe(result === 'abcd');
  });
});
