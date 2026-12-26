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

export interface ItemGroup {
  /** Its "###" heading, if it has one. */
  name?: string;
  items: string[];
}

export interface RecipeInfo {
  title: string;
  description?: string;
  author?: string;
  authorType: 'Person' | 'Organization';
  pubDate: Date;
  updatedDate?: Date;
  suitableForDiet?: string;
}

/** The description, or nothing if it's only filler. */
export const withoutPlaceholder = (description: string): string | undefined =>
  PLACEHOLDER.test(description) ? undefined : description;

const plainText = (markdown: string): string =>
  markdown.replace(LINK, '$1').replace(EMPHASIS, '$2').replace(ESCAPED, '$1').trim();

const headingOf = (markdown: string): string | undefined =>
  markdown.match(LEADING_HEADING)?.[1].trim();

const listItems = (markdown: string): string[] =>
  markdown
    .split(BLANK_LINES)
    .flatMap((block) => block.replace(WRAPPED_LINE, ' ').split('\n'))
    .flatMap((line) => line.match(LIST_ITEM)?.[1] ?? [])
    .map(plainText);

/** The lists under a "##" heading of a recipe, a group for each "###" heading that has one. */
export const sectionGroups = (markdown: string, section: string): ItemGroup[] =>
  markdown
    .split(SECTION_START)
    .filter((part) => headingOf(part) === section)
    .flatMap((part) => part.split(GROUP_START))
    .map((group) => ({
      name: group.startsWith('###') ? headingOf(group) : undefined,
      items: listItems(group),
    }))
    .filter(({ items }) => items.length > 0);

interface Step {
  '@type': 'HowToStep';
  text: string;
}

interface StepSection {
  '@type': 'HowToSection';
  name: string;
  itemListElement: Step[];
}

const toStep = (text: string): Step => ({ '@type': 'HowToStep', text });

const toInstructions = ({ name, items }: ItemGroup): (Step | StepSection)[] =>
  name
    ? [{ '@type': 'HowToSection', name, itemListElement: items.map(toStep) }]
    : items.map(toStep);

const unlessEmpty = <T>(list: T[]): T[] | undefined => (list.length > 0 ? list : undefined);

/** What search engines read about a recipe (schema.org/Recipe). What isn't known is undefined, so JSON leaves it out. */
export const recipeJsonLd = (info: RecipeInfo, markdown: string, url: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Recipe',
  name: info.title,
  description: info.description,
  url,
  author: info.author && { '@type': info.authorType, name: info.author },
  datePublished: info.pubDate.toISOString(),
  dateModified: info.updatedDate?.toISOString(),
  suitableForDiet: info.suitableForDiet && `https://schema.org/${info.suitableForDiet}`,
  recipeIngredient: unlessEmpty(
    sectionGroups(markdown, 'Ingredients').flatMap(({ items }) => items)
  ),
  recipeInstructions: unlessEmpty(sectionGroups(markdown, 'Steps').flatMap(toInstructions)),
});

/** JSON that can go in a <script>: no text in it can close the tag. */
export const scriptJson = (value: unknown): string =>
  JSON.stringify(value).replaceAll('<', String.raw`\u003c`);
