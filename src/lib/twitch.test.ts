import { describe, expect, it } from 'vitest';
import { formatDateTime, parseText, twitchUrl } from './twitch';

describe('twitchUrl', () => {
  it.each([
    ['mr1upmachine', 'https://www.twitch.tv/mr1upmachine'],
    ['Mr1upMachine', 'https://www.twitch.tv/mr1upmachine'],
  ])('%s -> %s', (username, url) => {
    expect(twitchUrl(username)).toBe(url);
  });
});

describe('formatDateTime', () => {
  it.each([
    ['2025-01-05T14:05:00.000Z', 'UTC', 'Jan 5 2025 14:05'],
    ['2025-01-05T00:00:00.000Z', 'UTC', 'Jan 5 2025 00:00'],
    ['2025-12-31T23:59:00.000Z', 'UTC', 'Dec 31 2025 23:59'],
    ['2025-01-05T02:15:00.000Z', 'America/New_York', 'Jan 4 2025 21:15'],
  ])('%s in %s -> %s', (iso, timeZone, formatted) => {
    expect(formatDateTime(iso, timeZone)).toBe(formatted);
  });
});

describe('parseText', () => {
  it.each([
    ['', []],
    ['just text', [{ type: 'text', value: 'just text' }]],
    ['@someone', [{ type: 'mention', value: 'someone' }]],
    [
      'thanks @someone!',
      [
        { type: 'text', value: 'thanks ' },
        { type: 'mention', value: 'someone' },
        { type: 'text', value: '!' },
      ],
    ],
    [
      '@a@b',
      [
        { type: 'mention', value: 'a' },
        { type: 'mention', value: 'b' },
      ],
    ],
  ])('%j', (text, parts) => {
    expect(parseText(text)).toEqual(parts);
  });
});
