import { describe, expect, it } from 'vitest';
import { copyFeedback, copyTitle } from './copyButton';

describe('copyFeedback', () => {
  it.each([
    [true, { said: 'Copied!', mark: '\u2713' }],
    [false, { said: 'Copy failed', mark: '\u2717' }],
  ])('copied %j -> %j', (copied, feedback) => {
    expect(copyFeedback(copied)).toEqual(feedback);
  });
});

describe('copyTitle', () => {
  it.each([
    [null, 'ff0000 0000ff', 'ff0000 0000ff'],
    ['Copy for redeem', 'ff0000 0000ff', 'Copy for redeem: ff0000 0000ff'],
    [
      'Copy !setpalette',
      '!setpalette ff0000 0000ff',
      'Copy !setpalette: !setpalette ff0000 0000ff',
    ],
  ])('a button named %j copying %j -> %j', (name, text, title) => {
    expect(copyTitle(name, text)).toBe(title);
  });
});
