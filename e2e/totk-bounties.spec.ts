import { expect, test } from './test';

// What's listed is in e2e/fixtures/stream_totk_bounties.json.

const shown = '[data-items] > li:visible';
const count = '[data-count]';

test.beforeEach(({ page }) => page.goto('/totk-bounties'));

test('shows how far along each type is', async ({ page }) => {
  await expect(page.getByText('2/8 (25%)')).toBeVisible();
  const shrines = page.getByRole('progressbar', { name: 'Shrines completed' });
  await expect(shrines).toHaveAttribute('aria-valuenow', '1');
  await expect(shrines).toHaveAttribute('aria-valuemax', '3');
  await expect(page.getByRole('progressbar')).toHaveCount(5);
});

test("says when it was last updated, in the viewer's time", async ({ page }) => {
  await expect(page.getByText('Updated Sep 19 2025 23:30')).toBeVisible();
});

test('shows the board, then what is queued', async ({ page }) => {
  const board = page.locator('section', {
    has: page.getByRole('heading', { name: 'On the board' }),
  });
  const tickets = board.getByRole('listitem');
  await expect(tickets).toHaveCount(3);
  await expect(tickets.nth(0)).toContainText('Ukouh Shrine');
  await expect(tickets.nth(0).getByRole('link', { name: '@zeldaFan42' })).toBeVisible();
  await expect(tickets.nth(1)).toContainText('Random');
  await expect(tickets.nth(2)).toContainText('queued');
});

test('links each bounty to the map and the wiki', async ({ page }) => {
  const lightroot = page.locator(shown, { hasText: 'Gadohsi Lightroot' });
  await expect(lightroot.getByRole('link', { name: /object map/ })).toHaveAttribute(
    'href',
    'https://objmap-totk.zeldamods.org/#/map/z3,0,0,Depths?q=Gadohsi'
  );
  // Armor isn't on the map
  const sword = page.locator(shown, { hasText: "Traveler's Sword" });
  await expect(sword.getByRole('link', { name: /object map/ })).toHaveCount(0);
  await expect(sword.getByRole('link', { name: /wiki/ })).toHaveAttribute(
    'href',
    "https://www.zeldadungeon.net/wiki/Special:Search?search=Traveler's%20Sword&go=Go"
  );
});

test('lists what remains to start with', async ({ page }) => {
  await expect(page.locator(count)).toHaveText('6 remaining');
  await expect(page.locator(shown)).toHaveCount(6);
  await expect(page.getByText('Pondo Shrine', { exact: true })).toBeHidden();
});

interface Filtering {
  status?: string;
  type?: string;
  search?: string;
  count: string;
  found: string[];
}

const FILTERINGS: Filtering[] = [
  { status: 'Completed', count: '2 completed', found: ['Pondo Shrine', 'Nisoij Lightroot'] },
  { status: 'All', type: 'Shrines', count: '3 total', found: ['Pondo', 'Ukouh', 'In-isa'] },
  { type: 'Lightroots', count: '1 remaining', found: ['Gadohsi Lightroot'] },
  { search: 'cave', count: '1 remaining', found: ['Pondside Cave'] },
  { search: '#7', count: '1 remaining', found: ["Traveler's Sword (Pristine)"] },
  // The type's name is searched too
  { search: 'mystery', count: '1 remaining', found: ['Something Nobody Has A Style For'] },
  { status: 'Completed', type: 'Caves', count: '0 completed', found: [] },
];

for (const { status, type, search, count: counted, found } of FILTERINGS) {
  const name = [status, type, search && `"${search}"`].filter(Boolean).join(', ');

  test(`filtered to ${name}: ${counted}`, async ({ page }) => {
    if (status) await page.getByLabel('Status').selectOption({ label: status });
    if (type) await page.getByLabel('Type').selectOption({ label: type });
    if (search) await page.getByRole('searchbox', { name: 'Search' }).fill(search);

    await expect(page.locator(count)).toHaveText(counted);
    await expect(page.locator(shown)).toHaveCount(found.length);
    if (found.length > 0) await expect(page.locator(shown)).toContainText(found);
    await expect(page.getByText('No matches.')).toBeVisible({ visible: found.length === 0 });
  });
}
