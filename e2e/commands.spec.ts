import { expect, test } from './test';

test.beforeEach(({ page }) => page.goto('/commands'));

test('lists the commands by who can use them', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Commands',
    'Sub Commands',
    'VIP Commands',
    'Moderator Commands',
  ]);
  const quote = page.getByRole('listitem').filter({ hasText: '!quote' }).first();
  await expect(quote).toContainText('Fetch a quote!');
  await expect(quote.getByRole('link', { name: '(see more)' })).toHaveAttribute('href', '/quotes');
});

test('shows both names of a command with two', async ({ page }) => {
  const hug = page.getByRole('listitem').filter({ hasText: 'Give someone a hug!' });
  await expect(hug.locator('code')).toHaveText(['!hug', '!unhug']);
});

test('every "see more" leads to a page', async ({ page, request }) => {
  const links = await page.getByRole('link', { name: '(see more)' }).all();
  const paths = new Set(await Promise.all(links.map((link) => link.getAttribute('href'))));
  expect(paths.size).toBeGreaterThan(5);
  for (const path of paths) {
    expect((await request.get(path ?? '')).status(), path ?? '').toBe(200);
  }
});
