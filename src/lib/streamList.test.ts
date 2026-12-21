import { describe, expect, it } from 'vitest';
import { countText, sortEntries } from './streamList';

const entries = [
  { time: 2, username: 'bob', text: '"Zebra" crossing' },
  { time: 1, username: 'Alice', text: 'apple 10' },
  { time: 3, username: 'carol', text: 'Apple 2' },
  { time: 4, username: 'alice', text: 'mango' },
];

const timesBy = (key: string) => sortEntries(entries, key).map(({ time }) => time);

describe('sortEntries', () => {
  it.each([
    ['newest', [4, 3, 2, 1]],
    ['oldest', [1, 2, 3, 4]],
    // Ignores case and quote marks, and puts 2 before 10
    ['text', [3, 1, 4, 2]],
    // The same user's entries are newest first
    ['user', [4, 1, 2, 3]],
    ['unknown', [4, 3, 2, 1]],
    ['toString', [4, 3, 2, 1]],
  ])('by %s', (key, times) => {
    expect(timesBy(key)).toEqual(times);
  });

  it('leaves what it was given as it was', () => {
    const before = [...entries];
    sortEntries(entries, 'oldest');
    expect(entries).toEqual(before);
  });
});

describe('countText', () => {
  it.each([
    [5, 5, false, '5 entries'],
    [1, 1, false, '1 entry'],
    [0, 0, false, '0 entries'],
    [2, 5, true, '2 of 5 entries'],
    [0, 1, true, '0 of 1 entry'],
    [5, 5, true, '5 of 5 entries'],
  ])('%i of %i, searching: %s', (visible, total, searching, text) => {
    expect(countText(visible, total, searching)).toBe(text);
  });
});
