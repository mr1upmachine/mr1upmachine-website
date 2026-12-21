import { describe, expect, it } from 'vitest';
import { isActivePath } from './nav';

describe('isActivePath', () => {
  it.each([
    ['/', '/', true],
    ['/', '/recipes', false],
    ['/recipes', '/recipes', true],
    ['/recipes', '/recipes/', true],
    ['/recipes', '/recipes/miso-soup', true],
    ['/recipes', '/recipes-old', false],
    ['/recipes', '/', false],
    ['/commands', '/recipes', false],
  ])('the %s link on %s: %s', (href, pathname, active) => {
    expect(isActivePath(href, pathname)).toBe(active);
  });
});
