import { Mail } from 'lucide';
import { siTwitch } from 'simple-icons';
import { describe, expect, it } from 'vitest';
import { isBrandIcon } from './icons';

describe('isBrandIcon', () => {
  it.each([
    ['a Lucide icon', Mail, false],
    ['a brand mark', siTwitch, true],
    ['a bare path', { path: 'M0 0h24v24H0z' }, true],
  ])('%s -> %s', (_name, icon, expected) => {
    expect(isBrandIcon(icon)).toBe(expected);
  });
});
