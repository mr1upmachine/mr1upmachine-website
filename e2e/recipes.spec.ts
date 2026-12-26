import type { Page } from '@playwright/test';
import { at, expect, test } from './test';

test('lists the recipes by name', async ({ page }) => {
  await page.goto('/recipes');
  const names = await page.getByRole('heading', { level: 2 }).allTextContents();
  expect(names.length).toBeGreaterThan(20);
  expect(names).toEqual(names.toSorted((a, b) => a.localeCompare(b)));
});

test('opens a recipe from the list', async ({ page }) => {
  await page.goto('/recipes');
  await page.getByRole('link', { name: 'Miso Soup' }).click();
  await expect(page).toHaveURL(at('/recipes/miso-soup'));
  await expect(page).toHaveTitle("Miso Soup | mr1upmachine's website");
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Miso Soup');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Equipment',
    'Ingredients',
    'Steps',
    'Notes',
  ]);
  await expect(page.locator('article')).toContainText('Mar 16, 2025');
  await expect(page.locator('article')).toContainText('Last updated on Apr 6, 2025');
});

const jsonLdOf = async (page: Page) =>
  JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '');

test('tells search engines what is in a recipe', async ({ page }) => {
  await page.goto('/recipes/miso-soup');
  const recipe = await jsonLdOf(page);
  expect(recipe).toMatchObject({ '@type': 'Recipe', name: 'Miso Soup' });
  expect(recipe.recipeIngredient).toEqual([
    '4 cups water',
    '2 tsp bonito soup stock',
    '2 tbsp miso paste',
  ]);
  expect(recipe.recipeInstructions).toHaveLength(4);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
});

test('has the description and author of a recipe', async ({ page }) => {
  await page.goto('/recipes/bread-machine-white-bread');
  await expect(page.locator('article header')).toContainText('By Zojirushi');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'A simple white bread'
  );
  expect(await jsonLdOf(page)).toMatchObject({
    description: 'A simple white bread',
    author: { '@type': 'Organization', name: 'Zojirushi' },
  });
});

test('never shows a placeholder description', async ({ request }) => {
  const pages = await Promise.all(
    ['/recipes/miso-soup', '/rss.xml'].map(async (path) => (await request.get(path)).text())
  );
  pages.forEach((text) => expect(text).not.toMatch(/lorem ipsum/i));
});
