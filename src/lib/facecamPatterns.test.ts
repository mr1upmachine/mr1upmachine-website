import { describe, expect, it } from 'vitest';
import { BROAD, SEPARATORS, WIDE } from './facecamPatterns';

describe('WIDE', () => {
  it.each(['😀', '🇺🇸', '漢', 'あ', 'カ', '한', '❤'])('matches %s', (character) => {
    expect(WIDE.test(character)).toBe(true);
  });

  it.each(['a', 'W', '1', ' ', '!', 'é'])("doesn't match %j", (character) => {
    expect(WIDE.test(character)).toBe(false);
  });
});

describe('SEPARATORS', () => {
  it.each([
    ['a | b', 'a b'],
    ['a||b', 'a b'],
    ['a   b', 'a b'],
    ['a\tb\nc', 'a b c'],
    ['a b', 'a b'],
    ['|', ' '],
  ])('%j with spaces for them is %j', (text, replaced) => {
    expect(text.replace(SEPARATORS, ' ')).toBe(replaced);
  });
});

describe('BROAD', () => {
  it.each(['M', 'W', 'm', 'w', '@', '%'])('matches %s', (character) => {
    expect(BROAD.test(character)).toBe(true);
  });

  it.each(['a', 'N', 'MW', '', ' '])("doesn't match %j", (character) => {
    expect(BROAD.test(character)).toBe(false);
  });
});
