import { describe, expect, it } from 'vitest';
import { countText, mapUrl, matchesFilter, percent, typeStyle, wikiUrl } from './totkBounties';

describe('typeStyle', () => {
  it.each(['photo', 'shrine', 'lightroot', 'cave', 'well', 'armor', 'recipe'])(
    '%s has its own icon',
    (type) => {
      expect(typeStyle(type).image).toBe(`/totk-icons/${type}.png`);
    }
  );

  it.each(['mystery', '', 'toString'])('%j falls back to the default', (type) => {
    expect(typeStyle(type)).toMatchObject({ color: '#0f766e' });
    expect(typeStyle(type).image).toBeUndefined();
  });
});

describe('wikiUrl', () => {
  it.each([
    ['Ukouh Shrine', 'search=Ukouh%20Shrine&go=Go'],
    ["Traveler's Sword (Pristine)", "search=Traveler's%20Sword&go=Go"],
    ['Rock & Roll', 'search=Rock%20%26%20Roll&go=Go'],
  ])('%j', (text, query) => {
    expect(wikiUrl(text)).toBe(`https://www.zeldadungeon.net/wiki/Special:Search?${query}`);
  });
});

describe('mapUrl', () => {
  it.each([
    ['shrine', 'Ukouh Shrine', 'Surface?q=Ukouh%20Shrine'],
    ['cave', 'Pondside Cave', 'Surface?q=Pondside%20Cave'],
    ['well', 'Kakariko Village Well', 'Surface?q=Kakariko%20Village%20Well'],
    ['photo', 'Stalnox', 'Surface?q=Stalnox'],
    ['lightroot', 'Gadohsi Lightroot', 'Depths?q=Gadohsi'],
  ])('%s %j', (type, text, end) => {
    expect(mapUrl(type, text)).toBe(`https://objmap-totk.zeldamods.org/#/map/z3,0,0,${end}`);
  });

  it.each(['armor', 'recipe', 'mystery', 'toString'])('%s has nothing on the map', (type) => {
    expect(mapUrl(type, 'Anything')).toBeUndefined();
  });
});

describe('matchesFilter', () => {
  const open = { type: 'shrine', done: false, searchText: '#2 ukouh shrine shrine' };
  const done = { ...open, done: true };
  const everything = { query: '', type: '', status: '' };

  it.each([
    ['no filters', open, everything, true],
    ['its type', open, { ...everything, type: 'shrine' }, true],
    ['another type', open, { ...everything, type: 'cave' }, false],
    ['open, when open', open, { ...everything, status: 'open' }, true],
    ['open, when done', done, { ...everything, status: 'open' }, false],
    ['done, when done', done, { ...everything, status: 'done' }, true],
    ['done, when open', open, { ...everything, status: 'done' }, false],
    ['an unknown status', done, { ...everything, status: 'toString' }, true],
    ['text in it', open, { ...everything, query: 'ukouh' }, true],
    ['its id', open, { ...everything, query: '#2' }, true],
    ['text not in it', open, { ...everything, query: 'pondo' }, false],
    ['every filter', open, { query: 'shrine', type: 'shrine', status: 'open' }, true],
    ['all but one filter', open, { query: 'shrine', type: 'shrine', status: 'done' }, false],
  ])('%s', (_name, item, filter, matches) => {
    expect(matchesFilter(item, filter)).toBe(matches);
  });
});

describe('countText', () => {
  it.each([
    [6, 'open', '6 remaining'],
    [2, 'done', '2 completed'],
    [8, '', '8 total'],
    [8, 'other', '8 total'],
    [8, 'toString', '8 total'],
  ])('%i with status %j', (count, status, text) => {
    expect(countText(count, status)).toBe(text);
  });
});

describe('percent', () => {
  it.each([
    [0, 0, 0],
    [0, 5, 0],
    [1, 3, 33],
    [2, 3, 67],
    [5, 5, 100],
  ])('%i of %i is %i%%', (done, total, expected) => {
    expect(percent(done, total)).toBe(expected);
  });
});
