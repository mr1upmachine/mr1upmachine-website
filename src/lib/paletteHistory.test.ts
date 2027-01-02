import { describe, expect, it } from 'vitest';
import {
  commandText,
  editorUrl,
  redeemText,
  toGamePalettes,
  toHistory,
  type PastPalette,
} from './paletteHistory';

const entry = (text: string, rest = {}) => ({
  timestamp: '2025-01-01T00:00:00.000Z',
  username: 'someone',
  text,
  ...rest,
});

const past = (rest: Partial<PastPalette>): PastPalette => ({
  timestamp: '2025-01-01T00:00:00.000Z',
  username: 'someone',
  colors: ['ff0000', '0000ff'],
  ...rest,
});

describe('toHistory', () => {
  it.each([
    ['ff0000,0000ff', ['ff0000', '0000ff']],
    ['FF0000, 0000FF', ['ff0000', '0000ff']],
    ['ff0000,00ff00,0000ff', ['ff0000', '00ff00', '0000ff']],
  ])('reads the colors of %j', (text, colors) => {
    expect(toHistory([entry(text)]).map((palette) => palette.colors)).toEqual([colors]);
  });

  it.each([
    ['one color', entry('ff0000')],
    ['no colors', entry('')],
    ['a color that is not hex', entry('ff0000,nope')],
    ['a short color', entry('f00,00f')],
    ['a color with its #', entry('#ff0000,#0000ff')],
    ['a time that is not one', entry('ff0000,0000ff', { timestamp: 'yesterday' })],
  ])('leaves out an entry with %s', (_, bad) => {
    expect(toHistory([bad])).toEqual([]);
  });

  it.each([
    [80, 80],
    ['80', 80],
    ['0.5', 0.5],
    [0, 0],
    ['', undefined],
    ['big', undefined],
    [undefined, undefined],
  ])('reads size and speed %j as %j', (given, read) => {
    const [palette] = toHistory([entry('ff0000,0000ff', { size: given, speed: given })]);
    expect([palette.size, palette.speed]).toEqual([read, read]);
  });

  it('puts the newest first', () => {
    const history = toHistory([
      entry('ff0000,0000ff', { id: 1, timestamp: '2025-01-01T00:00:00.000Z' }),
      entry('ff0000,0000ff', { id: 3, timestamp: '2025-03-01T00:00:00.000Z' }),
      entry('ff0000,0000ff', { id: 2, timestamp: '2025-02-01T00:00:00.000Z' }),
    ]);
    expect(history.map((palette) => palette.id)).toEqual([3, 2, 1]);
  });
});

describe('toGamePalettes', () => {
  it('sorts by game', () => {
    const palettes = toGamePalettes(
      ['TOEM', 'Celeste', 'Pikmin'].map((game) => entry('ff0000,0000ff', { game }))
    );
    expect(palettes.map(({ game }) => game)).toEqual(['Celeste', 'Pikmin', 'TOEM']);
  });

  it.each([
    ['no game', entry('ff0000,0000ff')],
    ['an empty game', entry('ff0000,0000ff', { game: '' })],
    ['colors that cannot be read', entry('nope', { game: 'TOEM' })],
  ])('leaves out an entry with %s', (_, bad) => {
    expect(toGamePalettes([bad])).toEqual([]);
  });
});

describe('commandText', () => {
  it.each([
    [{}, '!setpalette ff0000 0000ff'],
    [{ size: 80 }, '!setpalette ff0000 0000ff size=80'],
    [{ speed: 0 }, '!setpalette ff0000 0000ff speed=0'],
    [{ size: 80, speed: -2 }, '!setpalette ff0000 0000ff size=80 speed=-2'],
  ])('%j -> %j', (rest, text) => {
    expect(commandText(past(rest))).toBe(text);
  });
});

describe('redeemText', () => {
  it.each([
    [{}, 'ff0000 0000ff'],
    [{ size: 80 }, 'ff0000 0000ff size=80'],
    [{ speed: 0 }, 'ff0000 0000ff speed=0'],
    [{ size: 80, speed: -2 }, 'ff0000 0000ff size=80 speed=-2'],
  ])('%j -> %j', (rest, text) => {
    expect(redeemText(past(rest))).toBe(text);
  });
});

describe('editorUrl', () => {
  it.each([
    [{}, '/palette?colors=ff0000,0000ff'],
    [{ size: 80 }, '/palette?colors=ff0000,0000ff&size=80'],
    [{ size: 80, speed: 0 }, '/palette?colors=ff0000,0000ff&size=80&speed=0'],
  ])('%j -> %j', (rest, url) => {
    expect(editorUrl(past(rest))).toBe(url);
  });
});
