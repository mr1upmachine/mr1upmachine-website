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
