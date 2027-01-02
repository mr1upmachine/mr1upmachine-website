import type { Page } from '@playwright/test';
import { at, expect, test } from './test';

const status = '#status';

const expectHexes = (page: Page, hexes: string[]) =>
  expect
    .poll(() =>
      page
        .getByRole('textbox', { name: /^Color \d+ hex$/ })
        .evaluateAll((inputs: HTMLInputElement[]) => inputs.map((input) => input.value))
    )
    .toEqual(hexes);

/** The color of the tile in a corner of the preview. */
const cornerColor = (page: Page, corner: 'top right' | 'bottom left') =>
  page.locator('#tiles').evaluate((canvas: HTMLCanvasElement, at) => {
    const [x, y] = at === 'top right' ? [canvas.width - 1, 0] : [0, canvas.height - 1];
    return [...(canvas.getContext('2d')?.getImageData(x, y, 1, 1).data ?? [])].slice(0, 3);
  }, corner);

test('starts with the default palette', async ({ page }) => {
  await page.goto('/palette');
  await expect(page.getByLabel('Tile size')).toHaveValue('52');
  await expect(page.getByLabel('Speed')).toHaveValue('1');
  await expectHexes(page, ['ff5e5b', 'ffb400', '3a0ca3']);
  await expect(page.locator(status)).toHaveText('50x28 tiles, 40px x, 16px y cropped');
  await expect(page).toHaveURL(at('/palette'));
});

test('opens a palette from a link, and draws it', async ({ page }) => {
  await page.goto('/palette?colors=f00,0000ff&size=80&speed=0');
  await expect(page.getByLabel('Tile size')).toHaveValue('80');
  await expect(page.getByLabel('Speed')).toHaveValue('0');
  await expectHexes(page, ['ff0000', '0000ff']);
  await expect(page.locator(status)).toHaveText('32x18 tiles, exact fit');
  // The cycle starts in the top right and has come round again by the bottom left
  expect(await cornerColor(page, 'top right')).toEqual([255, 0, 0]);
  expect(await cornerColor(page, 'bottom left')).toEqual([255, 0, 0]);
});

for (const [field, typed, kept, query] of [
  ['Tile size', '100', '100', 'size=100'],
  ['Tile size', '3', '16', 'size=16'],
  ['Tile size', '99999', '1440', 'size=1440'],
  ['Tile size', '', '52', 'size=52'],
  ['Speed', '-2.5', '-2.5', 'speed=-2.5'],
  ['Speed', '0', '0', 'speed=0'],
  ['Speed', '1000', '100', 'speed=100'],
  ['Speed', '0.001', '0.05', 'speed=0.05'],
] as const) {
  test(`${field} "${typed}" becomes ${kept}`, async ({ page }) => {
    await page.goto('/palette');
    await page.getByLabel(field).fill(typed);
    await page.getByLabel(field).press('Enter');
    await expect(page.getByLabel(field)).toHaveValue(kept);
    await expect(page).toHaveURL(new RegExp(`[?&]${query}(&|$)`));
  });
}

test('changes a color by its hex, and refuses what is not one', async ({ page }) => {
  await page.goto('/palette?colors=ff0000,0000ff&speed=0&size=80');
  const first = page.getByRole('textbox', { name: 'Color 1 hex' });

  await first.fill('#0F0');
  await first.press('Enter');
  await expect(first).toHaveValue('00ff00');
  await expect(page.getByLabel('Color 1', { exact: true })).toHaveValue('#00ff00');
  await expect(page).toHaveURL(/colors=00ff00,0000ff/);
  expect(await cornerColor(page, 'top right')).toEqual([0, 255, 0]);

  await first.fill('nope');
  await first.press('Enter');
  await expect(first).toHaveValue('00ff00');
  await expect(first).toHaveAttribute('aria-invalid', 'true');
  await expect(first).not.toHaveAttribute('aria-invalid');
});

test('adds and removes colors, but keeps at least two', async ({ page }) => {
  await page.goto('/palette?colors=ff0000,0000ff');
  const removes = page.getByRole('button', { name: /^Remove color/ });
  await expect(removes.first()).toBeDisabled();

  await page.getByRole('button', { name: '+ Color' }).click();
  await expectHexes(page, ['ff0000', '0000ff', '0000ff']);
  await expect(page).toHaveURL(/colors=ff0000,0000ff,0000ff/);

  await removes.first().click();
  await expectHexes(page, ['0000ff', '0000ff']);
  await expect(removes.last()).toBeDisabled();
});

test('reorders colors by dragging', async ({ page }) => {
  await page.goto('/palette?colors=ff0000,00ff00,0000ff&speed=0');
  await page.locator('#colors').scrollIntoViewIfNeeded();
  const from = await page.getByTitle('Drag to reorder').first().boundingBox();
  const onto = await page.getByRole('textbox', { name: 'Color 3 hex' }).boundingBox();
  if (!from || !onto) throw new Error('The colors are not on the page');

  // Onto the right half of the last color: it goes after it
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(onto.x + onto.width, onto.y + onto.height / 2, { steps: 5 });
  await page.mouse.up();

  await expectHexes(page, ['00ff00', '0000ff', 'ff0000']);
  await expect(page).toHaveURL(/colors=00ff00,0000ff,ff0000/);
});

test('copies the command and the redeem text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/palette?colors=ff0000,0000ff&size=80&speed=2');
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  const command = page
    .getByRole('region', { name: 'Palette settings' })
    .getByRole('button', { name: 'Copy !setpalette' });
  await command.click();
  await expect(page.getByRole('button', { name: 'Copied!' })).toBeVisible();
  expect(await clipboard()).toBe('!setpalette ff0000 0000ff size=80 speed=2');
  await expect(command).toBeVisible(); // its label comes back

  await page
    .getByRole('region', { name: 'Palette settings' })
    .getByRole('button', { name: 'Copy for redeem' })
    .click();
  await expect(page.getByRole('button', { name: 'Copied!' })).toBeVisible();
  expect(await clipboard()).toBe('ff0000 0000ff size=80 speed=2');
});

test('lists the manually set palettes that can be read, newest first', async ({ page }) => {
  await page.goto('/palette');
  const past = page.getByRole('region', { name: 'Manually set palettes' }).getByRole('listitem');
  await expect(past).toHaveCount(2);
  await expect(past.nth(0)).toContainText('#ff5e5b #ffb400 #3a0ca3');
  await expect(past.nth(0)).toContainText('@aardvark_andy');
  await expect(past.nth(1)).toContainText('#ff0000 #0000ff');
});

test('lists the game palettes by game, apart from the ones set by hand', async ({ page }) => {
  await page.goto('/palette');
  const games = page.getByRole('region', { name: 'Game palettes' }).getByRole('listitem');
  await expect(games).toHaveCount(2);
  await expect(games.nth(0)).toContainText('Celeste');
  await expect(games.nth(0)).toContainText('#5bcefa #f5a9b8 #ffffff');
  await expect(games.nth(1)).toContainText('TOEM');
});

test('opens a past palette in the editor', async ({ page }) => {
  await page.goto('/palette');
  await page.getByRole('link', { name: 'Open #ff0000, #0000ff in the palette editor' }).click();
  await expect(page.getByLabel('Tile size')).toHaveValue('80');
  await expect(page.getByLabel('Speed')).toHaveValue('0');
  await expectHexes(page, ['ff0000', '0000ff']);
});

test('draws a past palette as the editor does', async ({ page }) => {
  await page.goto('/palette');
  const corners = await page
    .locator('#past-palettes canvas[data-colors="ff0000,0000ff"]')
    .evaluate((canvas: HTMLCanvasElement) =>
      [
        [canvas.width - 1, 0],
        [0, canvas.height - 1],
      ].map(([x, y]) => [...(canvas.getContext('2d')?.getImageData(x, y, 1, 1).data ?? [])])
    );
  expect(corners).toEqual([
    [255, 0, 0, 255],
    [255, 0, 0, 255],
  ]);
});

for (const [name, copied] of [
  ['Copy !setpalette', '!setpalette ff0000 0000ff size=80 speed=0'],
  ['Copy for redeem', 'ff0000 0000ff size=80 speed=0'],
] as const) {
  test(`copies a past palette with "${name}"`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/palette');
    const past = page.locator('#set-palettes li').nth(1);
    await past.getByRole('button', { name }).click();
    await expect(past.getByRole('button', { name: 'Copied!' })).toHaveText('\u2713');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(copied);
    await expect(past.getByRole('button', { name })).toBeVisible(); // its icon comes back
  });
}
