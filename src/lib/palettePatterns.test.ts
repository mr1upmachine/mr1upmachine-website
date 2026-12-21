import { describe, expect, it } from 'vitest';
import { FULL_HEX, HEX_PREFIX, SHORT_HEX } from './palettePatterns';

describe('HEX_PREFIX', () => {
  it.each([
    ['#ff8800', 'ff8800'],
    ['ff8800', 'ff8800'],
    ['##ff8800', '#ff8800'],
    ['ff#8800', 'ff#8800'],
  ])('%j without it is %j', (color, without) => {
    expect(color.replace(HEX_PREFIX, '')).toBe(without);
  });
});

describe('SHORT_HEX', () => {
  it.each(['f80', '000', 'abc'])('matches %j', (color) => {
    expect(SHORT_HEX.test(color)).toBe(true);
  });

  it.each(['', 'f8', 'f800', 'ff8800', 'F80', 'g80', '#f80', ' f80'])(
    "doesn't match %j",
    (color) => {
      expect(SHORT_HEX.test(color)).toBe(false);
    }
  );
});

describe('FULL_HEX', () => {
  it.each(['ff8800', '000000', 'abcdef', '012345'])('matches %j', (color) => {
    expect(FULL_HEX.test(color)).toBe(true);
  });

  it.each(['', 'f80', 'ff880', 'ff88000', 'FF8800', 'gg8800', '#ff8800', 'ff8800 '])(
    "doesn't match %j",
    (color) => {
      expect(FULL_HEX.test(color)).toBe(false);
    }
  );
});
