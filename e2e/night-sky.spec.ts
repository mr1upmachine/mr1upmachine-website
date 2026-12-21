import type { Page } from '@playwright/test';
import { expect, test } from './test';

/** Whether the left and right side of the moon are in the shade. */
const shadedSides = (page: Page) =>
  page
    .locator('.moon .shade')
    .evaluate((shade: SVGPathElement) =>
      [-25, 25].map((x) => shade.isPointInFill(new DOMPoint(x, 0)))
    );

for (const [phase, date, shaded] of [
  ['new', '2024-04-08T18:21Z', [true, true]],
  ['in its first quarter', '2025-01-06T23:56Z', [true, false]],
  ['full', '2025-03-14T06:55Z', [false, false]],
  ['in its last quarter', '2025-01-21T20:31Z', [false, true]],
] as const) {
  test(`the moon is ${phase} on ${date}`, async ({ page }) => {
    await page.clock.setFixedTime(date);
    await page.goto('/');
    await expect(page.locator('.moon')).toBeVisible();
    expect(await shadedSides(page)).toEqual(shaded);
  });
}

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('the moon is full', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.moon')).toBeVisible();
    await expect(page.locator('.moon .shade')).not.toHaveAttribute('d');
  });
});
