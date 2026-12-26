import { describe, expect, it } from 'vitest';
import {
  recipeJsonLd,
  type RecipeInfo,
  scriptJson,
  sectionGroups,
  withoutPlaceholder,
} from './recipe';

const MARKDOWN = `## Equipment

- oven

## Ingredients

For one pie.

- 3 tbsp
 paprika
- [Miso](https://a.co/d/1) *paste*

(Makes one)

### Crust

Just buy one

### Topping (optional)

- cream

## Steps

1. Mix ***in order***
2. Bake

### Topping (optional)

3. Whip

## Notes

- Not a step
`;

const INFO: RecipeInfo = {
  title: 'Pie',
  authorType: 'Person',
  pubDate: new Date('2025-03-16T00:00:00Z'),
};
const URL = 'https://example.com/recipes/pie/';

/** As it's read back from the page. */
const jsonLd = (info: Partial<RecipeInfo> = {}, markdown = MARKDOWN) =>
  JSON.parse(scriptJson(recipeJsonLd({ ...INFO, ...info }, markdown, URL)));

describe('withoutPlaceholder', () => {
  it.each([
    ['Lorem ipsum dolor sit amet', undefined],
    ['A simple white bread', 'A simple white bread'],
  ])('%j', (description, result) => {
    expect(withoutPlaceholder(description)).toBe(result);
  });
});

describe('sectionGroups', () => {
  it.each([
    ['Equipment', [{ items: ['oven'] }]],
    [
      'Ingredients',
      [
        { items: ['3 tbsp paprika', 'Miso paste'] },
        { name: 'Topping (optional)', items: ['cream'] },
      ],
    ],
    [
      'Steps',
      [{ items: ['Mix in order', 'Bake'] }, { name: 'Topping (optional)', items: ['Whip'] }],
    ],
    ['Missing', []],
  ])('%s', (section, groups) => {
    expect(sectionGroups(MARKDOWN, section)).toEqual(groups);
  });
});

describe('recipeJsonLd', () => {
  it('has the ingredients and steps, with a section for each named group', () => {
    expect(jsonLd()).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Recipe',
      name: 'Pie',
      url: URL,
      datePublished: '2025-03-16T00:00:00.000Z',
      recipeIngredient: ['3 tbsp paprika', 'Miso paste', 'cream'],
      recipeInstructions: [
        { '@type': 'HowToStep', text: 'Mix in order' },
        { '@type': 'HowToStep', text: 'Bake' },
        {
          '@type': 'HowToSection',
          name: 'Topping (optional)',
          itemListElement: [{ '@type': 'HowToStep', text: 'Whip' }],
        },
      ],
    });
  });

  it.each<[Partial<RecipeInfo>, object]>([
    [{ description: 'Tasty' }, { description: 'Tasty' }],
    [{ author: 'Sean' }, { author: { '@type': 'Person', name: 'Sean' } }],
    [
      { author: 'Zojirushi', authorType: 'Organization' },
      { author: { '@type': 'Organization', name: 'Zojirushi' } },
    ],
    [
      { updatedDate: new Date('2025-04-06T00:00:00Z') },
      { dateModified: '2025-04-06T00:00:00.000Z' },
    ],
    [{ suitableForDiet: 'VeganDiet' }, { suitableForDiet: 'https://schema.org/VeganDiet' }],
  ])('with %j', (info, expected) => {
    expect(jsonLd(info)).toMatchObject(expected);
  });

  it.each(['recipeIngredient', 'recipeInstructions'])('leaves out %s if there are none', (key) => {
    expect(jsonLd({}, '1. Heat oven')).not.toHaveProperty(key);
  });
});

describe('scriptJson', () => {
  it('cannot close the script it is in, and reads back the same', () => {
    const value = { name: '</script><b>' };
    expect(scriptJson(value)).not.toContain('<');
    expect(JSON.parse(scriptJson(value))).toEqual(value);
  });
});
