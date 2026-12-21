import { at, expect, test } from './test';

const status = '#status';

test('starts with an example meme', async ({ page }) => {
  await page.goto('/facecam');
  await expect(page.getByLabel('Meme text')).toBeChecked();
  await expect(page.getByLabel('Top text (optional)')).toHaveValue('One more try');
  await expect(page.locator(status)).toHaveText(
    '!setfacecam meme One more try | Three hours later'
  );
  const preview = page.getByRole('group', { name: 'Facecam overlay preview' });
  await expect(preview.locator('.meme .top')).toHaveText('One more try');
  await expect(preview.locator('.wanted')).toBeHidden();
  await expect(page).toHaveURL(at('/facecam'));
});

test('draws what is typed, and keeps it in the address', async ({ page }) => {
  await page.goto('/facecam');
  await page.getByLabel('Top text (optional)').fill('Hello | there');
  await page.getByLabel('Bottom text (optional)').fill('');

  // A | would end the text, so it's left out
  await expect(page.locator(status)).toHaveText('!setfacecam meme Hello there');
  await expect(page.locator('.meme .top')).toHaveText('Hello there');
  await expect(page.locator('.meme .bottom')).toHaveText('');
  await expect(page).toHaveURL(at('/facecam', '?style=meme&top=Hello+there'));
});

test('breaks a long text into lines', async ({ page }) => {
  await page.goto('/facecam');
  await page.getByLabel('Top text (optional)').fill('aaaa bbbb cccc dddd eeee ffff gggg hhhh');
  const top = page.locator('.meme .top');
  expect(await top.evaluate((el) => el.textContent)).toBe(
    'aaaa bbbb cccc dddd\neeee ffff gggg hhhh'
  );
  expect(await top.evaluate((el: HTMLElement) => el.style.getPropertyValue('--lines'))).toBe('2');
});

test('switches to the wanted poster, which needs a crime', async ({ page }) => {
  await page.goto('/facecam');
  await page.getByText('Wanted poster', { exact: true }).click();

  await expect(page.getByLabel('Top text (optional)')).toBeHidden();
  await expect(page.locator('.wanted .crime')).toHaveText('Crimes against Koroks');
  await expect(page.locator('.meme')).toBeHidden();
  await expect(page.locator(status)).toHaveText(
    '!setfacecam wanted Crimes against Koroks | $5,000 reward'
  );

  await page.getByLabel('Crime').fill('');
  await expect(page.locator(status)).toHaveText('Crime is missing');
  await expect(page.getByRole('button', { name: 'Copy !setfacecam' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Copy for redeem' })).toBeDisabled();

  await page.getByLabel('Crime').fill('tax fraud');
  await page.getByLabel('Reward (optional)').fill('');
  await expect(page.locator(status)).toHaveText('!setfacecam wanted tax fraud');
  await expect(page.getByRole('button', { name: 'Copy !setfacecam' })).toBeEnabled();
});

test('opens an overlay from a link', async ({ page }) => {
  await page.goto('/facecam?style=wanted&crime=tax+fraud&reward=%245');
  await expect(page.getByLabel('Wanted poster')).toBeChecked();
  await expect(page.getByLabel('Crime')).toHaveValue('tax fraud');
  await expect(page.locator('.wanted .reward')).toHaveText('$5');
  await expect(page.locator(status)).toHaveText('!setfacecam wanted tax fraud | $5');
});

test('says when there is nothing to copy', async ({ page }) => {
  await page.goto('/facecam?style=meme');
  await expect(page.locator(status)).toHaveText('Type some text first');
  await expect(page.getByRole('button', { name: 'Copy for redeem' })).toBeDisabled();
});

test('copies the command and the redeem text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/facecam?style=wanted&crime=tax+fraud&reward=%245');
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  await page.getByRole('button', { name: 'Copy !setfacecam' }).click();
  await expect(page.getByRole('button', { name: 'Copied!' })).toBeVisible();
  expect(await clipboard()).toBe('!setfacecam wanted tax fraud | $5');

  await page.getByRole('button', { name: 'Copy for redeem' }).click();
  await expect(page.getByRole('button', { name: 'Copied!' })).toHaveCount(2);
  expect(await clipboard()).toBe('wanted tax fraud | $5');
});
