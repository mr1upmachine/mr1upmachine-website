import { describe, expect, it } from 'vitest';
import { argsText, cleanText, fitLines, problemWith, STYLES, type Slot } from './facecam';

const [meme, wanted] = STYLES;
const slot = (over: Partial<Slot> = {}): Slot => ({
  key: 'top',
  label: 'Top text',
  max: 60,
  maxLines: 3,
  shape: 10,
  example: '',
  ...over,
});

describe('STYLES', () => {
  it.each(STYLES.flatMap((style) => style.slots.map((s) => [style.key, s.key, s] as const)))(
    "%s's %s example fits in it",
    (_style, _key, s) => {
      expect(cleanText(s.example, s)).toBe(s.example);
    }
  );
});

describe('cleanText', () => {
  it.each([
    ['plain', 'plain'],
    ['  padded  ', 'padded'],
    ['a | b', 'a b'],
    ['a\nb', 'a b'],
    ['a    b', 'a b'],
    ['|', ''],
    ['', ''],
  ])('%j -> %j', (text, cleaned) => {
    expect(cleanText(text, slot())).toBe(cleaned);
  });

  it.each([
    ['abcdef', 3, 'abc'],
    ['ab cdef', 3, 'ab'],
    // An emoji made of several characters counts as one
    ['👨‍👩‍👧‍👦👨‍👩‍👧‍👦👨‍👩‍👧‍👦', 2, '👨‍👩‍👧‍👦👨‍👩‍👧‍👦'],
  ])('%j cut to %i is %j', (text, max, cleaned) => {
    expect(cleanText(text, slot({ max }))).toBe(cleaned);
  });
});

describe('fitLines', () => {
  it.each([
    ['', { text: '', lines: 1, width: 1 }],
    ['Hi', { text: 'Hi', lines: 1, width: 2 }],
    // Short enough to be as big on one line
    ['One more try', { text: 'One more try', lines: 1, width: 12.5 }],
    ['Three hours later', { text: 'Three hours later', lines: 1, width: 17 }],
    // Bigger on two lines than on one or three, and the two are as even as they can be
    [
      'aaaa bbbb cccc dddd eeee ffff gggg hhhh',
      { text: 'aaaa bbbb cccc dddd\neeee ffff gggg hhhh', lines: 2, width: 19 },
    ],
    ['oneverylongwordwithnospaces', { text: 'oneverylongwordwithnospaces', lines: 1, width: 28 }],
  ])('%j', (text, fitted) => {
    expect(fitLines(text, slot())).toEqual(fitted);
  });

  it.each([1, 2, 3])('never makes more than %i lines', (maxLines) => {
    const fitted = fitLines('a b c d e f g h i j k l m n o p', slot({ maxLines }));
    expect(fitted.lines).toBeLessThanOrEqual(maxLines);
    expect(fitted.text.split('\n')).toHaveLength(fitted.lines);
  });

  it.each([
    ['MW', 3],
    ['😀a', 3],
    ['漢字', 4],
    ['ab', 2],
  ])('counts %s as %d letters wide', (text, width) => {
    expect(fitLines(text, slot()).width).toBe(width);
  });
});

describe('argsText', () => {
  it.each([
    [meme, { top: 'One', bottom: 'Two' }, 'meme One | Two'],
    [meme, { top: 'One', bottom: '' }, 'meme One'],
    [meme, { top: 'One' }, 'meme One'],
    [meme, { top: '', bottom: 'Two' }, 'meme  | Two'],
    [meme, {}, 'meme '],
    [wanted, { crime: 'tax fraud', reward: '$5' }, 'wanted tax fraud | $5'],
    [wanted, { crime: 'tax fraud', reward: '' }, 'wanted tax fraud'],
  ])('%#: %j', (style, texts, args) => {
    expect(argsText(style, texts)).toBe(args);
  });
});

describe('problemWith', () => {
  it.each([
    [meme, { top: 'One', bottom: 'Two' }, ''],
    [meme, { top: '', bottom: 'Two' }, ''],
    [meme, { top: '', bottom: '' }, 'Type some text first'],
    [meme, {}, 'Type some text first'],
    [wanted, { crime: 'tax fraud', reward: '' }, ''],
    [wanted, { crime: '', reward: '$5' }, 'Crime is missing'],
    [wanted, {}, 'Crime is missing'],
  ])('%#: %j -> %j', (style, texts, problem) => {
    expect(problemWith(style, texts)).toBe(problem);
  });
});
