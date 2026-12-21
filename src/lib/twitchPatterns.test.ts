import { describe, expect, it } from 'vitest';
import { MENTION } from './twitchPatterns';

describe('MENTION', () => {
  it.each([
    ['@mr1upmachine', '@mr1upmachine'],
    ['hi @Some_User!', '@Some_User'],
    ['(@a)', '@a'],
    ['@first and @second', '@first'],
    [`@${'a'.repeat(30)}`, `@${'a'.repeat(25)}`],
  ])('finds the mention in %j', (text, mention) => {
    expect(text.match(MENTION)?.[1]).toBe(mention);
  });

  it.each(['no mention here', '@', '@ spaced', 'mail@'])('finds none in %j', (text) => {
    expect(MENTION.test(text)).toBe(false);
  });

  it('keeps the mentions when a text is split on it', () => {
    expect('a @b c'.split(MENTION)).toEqual(['a ', '@b', ' c']);
  });
});
