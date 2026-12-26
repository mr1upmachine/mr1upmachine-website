import { describe, expect, it } from 'vitest';
import {
  BLANK_LINES,
  EMPHASIS,
  ESCAPED,
  GROUP_START,
  LEADING_HEADING,
  LINK,
  LIST_ITEM,
  PLACEHOLDER,
  SECTION_START,
  WRAPPED_LINE,
} from './recipePatterns';

describe('splitting', () => {
  it.each([
    ['SECTION_START', SECTION_START, 'a\n## B\n### C\n## D', ['a\n', '## B\n### C\n', '## D']],
    ['GROUP_START', GROUP_START, '## B\n### C\nc\n### D', ['## B\n', '### C\nc\n', '### D']],
    ['BLANK_LINES', BLANK_LINES, 'a\nb\n\nc\n  \n\nd', ['a\nb', 'c', 'd']],
  ])('%s', (_name, pattern, text, parts) => {
    expect(text.split(pattern)).toEqual(parts);
  });
});

describe('capturing', () => {
  it.each([
    ['LEADING_HEADING', LEADING_HEADING, '## Steps', 'Steps'],
    [
      'LEADING_HEADING',
      LEADING_HEADING,
      '### Baked Topping (optional)\n- a',
      'Baked Topping (optional)',
    ],
    ['LEADING_HEADING', LEADING_HEADING, '# Title', undefined],
    ['LEADING_HEADING', LEADING_HEADING, 'text\n## Steps', undefined],
    ['LIST_ITEM', LIST_ITEM, '- 1 egg', '1 egg'],
    ['LIST_ITEM', LIST_ITEM, '  * nested', 'nested'],
    ['LIST_ITEM', LIST_ITEM, '12. Bake', 'Bake'],
    ['LIST_ITEM', LIST_ITEM, '2) Mix', 'Mix'],
    ['LIST_ITEM', LIST_ITEM, '(Makes a dozen)', undefined],
    ['LIST_ITEM', LIST_ITEM, '**Bold** text', undefined],
    ['LIST_ITEM', LIST_ITEM, '1½ cups milk', undefined],
  ])('%s in %j', (_name, pattern, text, captured) => {
    expect(text.match(pattern)?.[1]).toBe(captured);
  });
});

describe('replacing', () => {
  it.each([
    ['WRAPPED_LINE', WRAPPED_LINE, ' ', '- 3 tbsp\n paprika\n- salt', '- 3 tbsp paprika\n- salt'],
    ['WRAPPED_LINE', WRAPPED_LINE, ' ', '1. a\n2. b', '1. a\n2. b'],
    ['LINK', LINK, '$1', '[a](https://a.co) & [b](https://b.co)', 'a & b'],
    ['LINK', LINK, '$1', 'Salt (to taste)', 'Salt (to taste)'],
    ['EMPHASIS', EMPHASIS, '$2', '***in order***, *should*, **bold**', 'in order, should, bold'],
    ['EMPHASIS', EMPHASIS, '$2', '2 * 3 * 4', '2 * 3 * 4'],
    ['ESCAPED', ESCAPED, '$1', String.raw`\(a\) \* \n`, String.raw`(a) * \n`],
  ])('%s in %j', (_name, pattern, replacement, text, result) => {
    expect(text.replace(pattern, replacement)).toBe(result);
  });
});

describe('PLACEHOLDER', () => {
  it.each([
    ['Lorem ipsum', true],
    ['lorem ipsum dolor sit amet', true],
    ['A simple white bread', false],
    ['Not lorem ipsum', false],
  ])('%j: %s', (text, matches) => {
    expect(PLACEHOLDER.test(text)).toBe(matches);
  });
});
