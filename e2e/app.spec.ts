import { expect, test } from '@playwright/test';

// The dev machine may have no external network: block fonts and other third
// parties so navigation does not wait on them. The app itself is local.
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1:4173')) return route.continue();
    return route.abort();
  });
});

test('landing page renders', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/conversation/i);
  await expect(page.getByRole('link', { name: /start|begin|dashboard|sign/i }).first()).toBeVisible();
});

test('guest can open the dashboard and settings load', async ({ page }) => {
  await page.goto('/#/dashboard', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('link', { name: 'Dashboard', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Achievements', exact: true })).toBeVisible();

  await page.goto('/#/settings', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Audio', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Language', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Notifications', exact: true })).toBeVisible();
});

test('language switch changes the UI and survives a reload', async ({ page }) => {
  await page.goto('/#/settings', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /বাংলা/ }).click();
  await expect(page.getByRole('heading', { name: 'সেটিংস' })).toBeVisible();

  const stored = await page.evaluate(() => localStorage.getItem('hangul60:settings'));
  expect(stored).toContain('"bn"');

  await page.reload();
  await expect(page.getByRole('heading', { name: 'সেটিংস' })).toBeVisible();

  await page.goto('/#/dashboard', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('link', { name: 'ড্যাশবোর্ড' })).toBeVisible();

  await page.goto('/#/settings', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
});

test('audio and reminder controls are usable', async ({ page }) => {
  await page.goto('/#/settings', { waitUntil: 'domcontentloaded' });

  await expect(page.getByLabel('Speaking speed')).toBeVisible();
  await expect(page.getByLabel('Volume')).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /Auto-play on lessons/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Play a short sample|Stop/i })).toBeVisible();

  const volume = page.getByLabel('Volume');
  await volume.fill('0.4');
  await expect(volume).toHaveValue('0.4');

  const autoPlay = page.getByRole('checkbox', { name: /Auto-play on lessons/i });
  await autoPlay.check();
  await expect(autoPlay).toBeChecked();

  await expect(page.getByRole('switch', { name: 'Enable reminder' })).toBeVisible();
  await expect(page.getByLabel('Remind me at')).toBeVisible();

  const stored = await page.evaluate(() => localStorage.getItem('hangul60:settings'));
  expect(stored).toContain('"autoPlay":true');
  expect(stored).toContain('"volume":0.4');
});

test('dashboard motivational quote rotates automatically', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/dashboard', { waitUntil: 'domcontentloaded' });
  const quote = page.getByTestId('motivation-quote');
  await expect(quote).toBeVisible();
  const first = await quote.innerText();

  await page.clock.fastForward(12_500);
  await expect(quote).not.toHaveText(first);
  await expect(quote).toHaveText(/\S/);
});

test('achievements page lists locked and unlockable milestones', async ({ page }) => {
  await page.goto('/#/achievements', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Achievements', exact: true })).toBeVisible();
  await expect(page.getByText('First step')).toBeVisible();
  await expect(page.getByText('Course complete', { exact: true })).toBeVisible();

  const count = await page.locator('main ul > li').count();
  expect(count).toBeGreaterThanOrEqual(14);
});

test('saved words, privacy and terms pages render for guests', async ({ page }) => {
  await page.goto('/#/saved', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Saved words', exact: true })).toBeVisible();
  await expect(page.getByText('No saved words yet')).toBeVisible();

  await page.goto('/#/privacy', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Privacy Policy', exact: true })).toBeVisible();

  await page.goto('/#/terms', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Terms of Use', exact: true })).toBeVisible();
});

test('the installable app manifest and service worker are served', async ({ request }) => {
  const manifest = await request.get('/manifest.webmanifest');
  expect(manifest.ok()).toBeTruthy();
  const json = await manifest.json();
  expect(json.name).toContain('HANGUL 60');
  expect(json.icons.length).toBeGreaterThanOrEqual(3);

  const sw = await request.get('/sw.js');
  expect(sw.ok()).toBeTruthy();
  expect(await sw.text()).toContain('hangul60-v1');
});
