import type { Page } from '@playwright/test';
import { expect, test } from './test';

// What's listed is in e2e/fixtures.

const shown = '[data-items] > li:visible';
const count = '[data-count]';

/** The ids of the entries that are shown, in order. */
const expectIds = (page: Page, ids: readonly string[]) =>
  expect(page.locator(shown).locator('span', { hasText: /^#\d+$/ })).toHaveText(
    ids.map((id) => `#${id}`)
  );

test.describe('quotes', () => {
  test.beforeEach(({ page }) => page.goto('/quotes'));

  test('lists every entry, newest first', async ({ page }) => {
    await expect(page.locator(count)).toHaveText('5 entries');
    await expectIds(page, ['11', '10', '3', '2', '1']);
  });

  test("shows who added an entry and when, in the viewer's time", async ({ page }) => {
    const entry = page.getByRole('listitem').filter({ hasText: 'I meant to do that' });
    await expect(entry.getByRole('link', { name: '@Mr1upMachine' })).toHaveAttribute(
      'href',
      'https://www.twitch.tv/mr1upmachine'
    );
    // 02:15 UTC on Jan 5 is the evening before in New York
    await expect(entry.locator('time')).toHaveText('Jan 4 2025 21:15');
  });

  test('links the users an entry mentions', async ({ page }) => {
    const entry = page.getByRole('listitem').filter({ hasText: 'banana for scale' });
    await expect(entry.getByRole('link', { name: '@Mr1upMachine' })).toHaveAttribute(
      'href',
      'https://www.twitch.tv/mr1upmachine'
    );
  });

  for (const [query, found] of [
    ['mistake', ['3']],
    ['MISTAKE', ['3']],
    ['aardvark', ['11', '3']],
    ['10', ['10']],
    ['  bed  ', ['10']],
  ] as const) {
    test(`searching for "${query}" finds ${found.join(' and ')}`, async ({ page }) => {
      await page.getByRole('searchbox', { name: 'Search' }).fill(query);
      await expect(page.locator(count)).toHaveText(`${found.length} of 5 entries`);
      await expectIds(page, found);
      await expect(page.getByText('No matches.')).toBeHidden();
    });
  }

  test('says so when a search finds nothing, and recovers', async ({ page }) => {
    const search = page.getByRole('searchbox', { name: 'Search' });
    await search.fill('nothing like this');
    await expect(page.getByText('No matches.')).toBeVisible();
    await expect(page.locator(count)).toHaveText('0 of 5 entries');
    await search.fill('');
    await expect(page.getByText('No matches.')).toBeHidden();
    await expect(page.locator(count)).toHaveText('5 entries');
  });

  for (const [sort, order] of [
    ['Oldest', ['1', '2', '3', '10', '11']],
    ['A-Z', ['10', '2', '3', '1', '11']],
    ['User A-Z', ['11', '3', '10', '1', '2']],
    ['Newest', ['11', '10', '3', '2', '1']],
  ] as const) {
    test(`sorts by ${sort}`, async ({ page }) => {
      await page.getByLabel('Sort').selectOption({ label: sort });
      await expectIds(page, order);
    });
  }

  test('keeps the sort while searching', async ({ page }) => {
    await page.getByLabel('Sort').selectOption({ label: 'Oldest' });
    await page.getByRole('searchbox', { name: 'Search' }).fill('aardvark');
    await expectIds(page, ['3', '11']);
  });
});

test('a list can start sorted another way', async ({ page }) => {
  await page.goto('/treats');
  await expect(page.getByLabel('Sort')).toHaveValue('text');
  await expect(page.locator(shown)).toContainText([
    'apple fritter',
    'cinnamon roll',
    'slice of key lime pie',
  ]);
});

test('entries without an id show none', async ({ page }) => {
  await page.goto('/totk-recipes');
  await expect(page.locator(shown)).toHaveCount(2);
  await expect(page.locator('[data-items]')).not.toContainText('#');
});

test('a list with nothing in it says so, without a search', async ({ page }) => {
  await page.goto('/daily-currency');
  await expect(page.getByText('Nothing here yet.')).toBeVisible();
  await expect(page.getByText('Must include reference to the %user%')).toBeVisible();
  await expect(page.getByRole('searchbox')).toHaveCount(0);
});
