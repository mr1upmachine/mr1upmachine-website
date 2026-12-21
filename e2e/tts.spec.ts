import { expect, test } from './test';

test.beforeEach(({ page }) => page.goto('/tts'));

test('lists the voices by name', async ({ page }) => {
  const voices = page.getByRole('button', { name: /^Play the \w+ voice$/ });
  await expect(voices).toHaveCount(13);
  await expect(voices.first()).toContainText('amy');
  await expect(voices.last()).toContainText('witch');
  await expect(page.getByRole('button', { name: 'Play the david voice' })).toContainText('default');
});

test('plays a voice when it is clicked', async ({ page }) => {
  const sample = page.waitForResponse('**/tts-demo-glados.wav');
  await page.getByRole('button', { name: 'Play the glados voice' }).click();
  expect((await sample).status()).toBeLessThan(400);
});

test('has a sample for every voice', async ({ page, request }) => {
  const samples = await page
    .locator('[data-voice]')
    .evaluateAll((buttons: HTMLElement[]) => buttons.map((button) => button.dataset.voice ?? ''));
  for (const sample of samples) {
    expect((await request.head(sample)).status(), sample).toBe(200);
  }
});
