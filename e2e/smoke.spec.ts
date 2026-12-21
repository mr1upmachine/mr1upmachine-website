import { expect, PAGES, test } from './test';

for (const { path, heading } of PAGES) {
  test.describe(path, () => {
    test.beforeEach(({ page }) => page.goto(path));

    test('has one main heading, and a title', async ({ page }) => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      await expect(page).toHaveTitle(/mr1upmachine's website$/);
    });

    test('has the header and footer around it', async ({ page }) => {
      await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
      await expect(page.getByRole('contentinfo')).toContainText(
        'mr1upmachine. All rights reserved.'
      );
    });

    test('fits the width of the window', async ({ page }) => {
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBe(0);
    });

    test('keeps the footer under what is on the page, and at the bottom', async ({ page }) => {
      const edges = await page.evaluate(() => {
        const rectOf = (selector: string) =>
          document.querySelector(selector)?.getBoundingClientRect() ?? new DOMRect();
        return {
          contentBottom: rectOf('main > div > :last-child').bottom + scrollY,
          footerTop: rectOf('footer').top + scrollY,
          footerBottom: rectOf('footer').bottom + scrollY,
          pageBottom: document.documentElement.scrollHeight,
        };
      });
      expect(edges.footerTop).toBeGreaterThanOrEqual(edges.contentBottom);
      expect(Math.abs(edges.footerBottom - edges.pageBottom)).toBeLessThan(1);
    });
  });
}
