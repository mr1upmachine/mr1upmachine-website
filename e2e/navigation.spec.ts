import { at, expect, test } from './test';

const current = '[aria-current="page"]';

test('the header links go to their pages and show which is open', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.locator(current)).toHaveText('Home');

  for (const [label, path] of [
    ['Recipes', '/recipes'],
    ['Commands', '/commands'],
    ['Home', '/'],
  ]) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(at(path));
    await expect(nav.locator(current)).toHaveText(label);
  }
});

test('the logo goes home', async ({ page }) => {
  await page.goto('/commands');
  await page.getByRole('link', { name: "mr1upmachine's website" }).click();
  await expect(page).toHaveURL(at('/'));
});

test('a recipe counts as being in Recipes', async ({ page }) => {
  await page.goto('/recipes/miso-soup');
  await expect(page.locator(current)).toHaveText('Recipes');
});

test('pages outside the header links show none as open', async ({ page }) => {
  await page.goto('/tts');
  await expect(page.locator(current)).toHaveCount(0);
});

test('the socials open in a new tab', async ({ page }) => {
  await page.goto('/');
  const socials = page.getByRole('contentinfo').getByRole('link');
  await expect(socials).toHaveCount(6);
  for (const social of await socials.all()) {
    await expect(social).toHaveAttribute('target', '_blank');
    await expect(social).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(social).toHaveAccessibleName(/.+/);
  }
});

test('an address that leads nowhere gets the 404 page', async ({ page, problems }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  problems.length = 0; // the 404 is what's being tested
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('404');
  await page.getByRole('link', { name: 'Back to the start' }).click();
  await expect(page).toHaveURL(at('/'));
});

test('the feed lists the recipes', async ({ request }) => {
  const response = await request.get('/rss.xml');
  expect(response.ok()).toBe(true);
  const feed = await response.text();
  expect(feed).toContain('<title>mr1upmachine&apos;s website</title>');
  expect(feed).toContain('<link>https://mr1upmachine.com/recipes/miso-soup/</link>');
});
