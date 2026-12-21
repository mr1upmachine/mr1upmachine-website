import { test as base, expect } from '@playwright/test';

/** Every page of the site, and the heading it should have. */
export const PAGES = [
  { path: '/', heading: 'Sean Hale' },
  { path: '/commands', heading: 'Chat commands' },
  { path: '/recipes', heading: 'Recipes' },
  { path: '/recipes/miso-soup', heading: 'Miso Soup' },
  { path: '/tts', heading: 'Text to speech' },
  { path: '/palette', heading: 'Palette editor' },
  { path: '/facecam', heading: 'Facecam overlay editor' },
  { path: '/quotes', heading: 'Quotes' },
  { path: '/treats', heading: 'You get a/an _____ from the local bakery!' },
  { path: '/polymorph', heading: '🧙‍♂️ You have been polymorphed into...' },
  { path: '/daily-currency', heading: 'Daily currency 🪙' },
  { path: '/totk-recipes', heading: 'All remaining TotK recipes to cook' },
  { path: '/totk-bounties', heading: 'Tears of the Kingdom Bounties' },
  { path: '/smut', heading: 'The library of smut' },
] as const;

interface Fixtures {
  /** What went wrong on the page: script errors, and requests to the site that failed. A test fails if any are left. */
  problems: string[];
}

export const test = base.extend<Fixtures>({
  problems: [
    async ({ page, baseURL }, use) => {
      const site = baseURL ?? '';
      const problems: string[] = [];
      // Nothing outside the site is loaded, so the tests don't depend on fonts or Twitch's badges
      await page.route(
        (url) => !url.href.startsWith(site),
        (route) => route.abort()
      );
      page.on('pageerror', (error) => problems.push(`script error: ${error.message}`));
      page.on('response', (response) => {
        if (response.status() >= 400 && response.url().startsWith(site)) {
          problems.push(`${response.status()} ${response.url()}`);
        }
      });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

const withoutSlash = (path: string) => path.replace(/\/$/, '');

/** Whether an address is a page of the site's, with or without the / that static pages get at the end. */
export const at =
  (path: string, query = '') =>
  (url: URL) =>
    withoutSlash(url.pathname) === withoutSlash(path) && url.search === query;

export { expect };
