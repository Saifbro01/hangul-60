import { expect, test } from '@playwright/test';

// Keep the run offline-friendly, like the other specs.
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1:4173')) return route.continue();
    return route.abort();
  });
});

test('Ctrl+K opens quick search and Enter opens the top result', async ({ page }) => {
  await page.goto('/#/dashboard', { waitUntil: 'domcontentloaded' });
  // Wait for the app shell to mount before sending the shortcut.
  await expect(page.getByText('Today’s plan', { exact: true })).toBeVisible();

  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Search lessons, words and pages' });
  await expect(dialog).toBeVisible();

  const input = page.getByRole('combobox');
  await input.fill('Day 12');
  await expect(page.getByRole('option').first()).toContainText('Day 12');
  await input.press('Enter');

  await expect(page).toHaveURL(/\/learn\/12$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('quick search finds a vocabulary word and closes with Escape', async ({ page }) => {
  await page.goto('/#/dashboard', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /^Search/ }).click();

  await page.getByRole('combobox').fill('water');
  const word = page.getByRole('option').filter({ hasText: '물' }).first();
  await expect(word).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('profile shows the week heatmap and revision forecast from saved progress', async ({ page }) => {
  await page.addInitScript(() => {
    const key = 'hangul60:progress:guest';
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    const day = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const current = JSON.parse(localStorage.getItem(key) ?? '{}');
    localStorage.setItem(
      key,
      JSON.stringify({
        ...current,
        loginDays: [day],
        daily: { [day]: { minutes: 25, xp: 40 } },
        reviews: {
          water: {
            korean: '물',
            due: day,
            interval: 1,
            ease: 2.5,
            reps: 1,
            lapses: 0,
            lastReviewed: now.toISOString(),
          },
        },
      }),
    );
  });

  await page.goto('/#/profile', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: 'Your week' })).toBeVisible();
  await expect(page.getByText('Last 12 weeks')).toBeVisible();
  await expect(page.getByText('Review forecast')).toBeVisible();
  await expect(page.getByText('Next 7 days')).toBeVisible();
  await expect(page.getByRole('img', { name: /Active on .* of the last 84 days/ })).toBeVisible();
});

test('listening lab runs a minimal-pair round without changing progress', async ({ page }) => {
  await page.goto('/#/listening', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: 'Listening lab' })).toBeVisible();
  await expect(page.getByText('Round 1 of 10')).toBeVisible();
  await expect(page.getByRole('button', { name: /Play sound/ })).toBeVisible();
  await expect(page.getByText('This drill does not change your progress.')).toBeVisible();

  const before = await page.evaluate(() => localStorage.getItem('hangul60:progress:guest'));

  const group = page.getByRole('group', { name: 'Choose what you heard' });
  await group.getByRole('button').first().click();
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Round 2 of 10')).toBeVisible();

  const after = await page.evaluate(() => localStorage.getItem('hangul60:progress:guest'));
  expect(after).toBe(before);
});
