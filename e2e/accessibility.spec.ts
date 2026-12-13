import { test, expect } from '@playwright/test';

async function injectProgress(page: import('@playwright/test').Page, patch: Record<string, unknown>) {
  await page.addInitScript((patched) => {
    const key = 'hangul60:progress:guest';
    const raw = localStorage.getItem(key);
    const current = raw ? JSON.parse(raw) : {};
    localStorage.setItem(key, JSON.stringify({ ...current, ...patched }));
  }, patch);
}

test('dashboard Today’s plan includes recommended, revision, challenge, saved, time and preview', async ({ page }) => {
  await page.goto('/#/dashboard', { waitUntil: 'domcontentloaded' });

  await expect(page.getByText('Today’s plan', { exact: true })).toBeVisible();
  await expect(page.getByText('Recommended next', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Smart revision/ }).first()).toBeVisible();
  await expect(page.getByText('Daily challenge', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Saved-word practice/ })).toBeVisible();
  await expect(page.getByText('Estimated time')).toBeVisible();
  await expect(page.getByText('Progress preview')).toBeVisible();
  await expect(page.getByText('Current progress')).toBeVisible();
  await expect(page.getByText('If recommended lesson is complete')).toBeVisible();
});

test('saved-word practice builds a mixed session from bookmarks', async ({ page }) => {
  await injectProgress(page, {
    bookmarks: [
      { korean: '안녕하세요', romanization: 'annyeonghaseyo', bangla: 'হ্যালো', english: 'hello' },
      { korean: '감사합니다', romanization: 'gamsahamnida', bangla: 'ধন্যবাদ', english: 'thank you' },
      { korean: '사과', romanization: 'sagwa', bangla: 'আপেল', english: 'apple' },
      { korean: '물', romanization: 'mul', bangla: 'পানি', english: 'water' },
    ],
  });
  await page.goto('/#/saved-practice', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: /Turn saved words into/i })).toBeVisible();
  await page.getByRole('button', { name: /Start saved-word practice/i }).click();
  await expect(page.getByText(/Question 1 of/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /Check answer/i })).toBeVisible();
});

test('mistake review keeps targeted practice and exports CSV + Anki without changing missed words', async ({ page }) => {
  await injectProgress(page, {
    attempts: [{ id: 'm1', day: 1, score: 0, total: 1, wrong: ['안녕하세요'], createdAt: '2026-12-10T00:00:00.000Z' }],
  });
  await page.goto('/#/mistakes', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: /Fix what you/i })).toBeVisible();
  await expect(page.getByText('1× missed')).toBeVisible();

  const [csv] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'CSV', exact: true }).click()]);
  expect(csv.suggestedFilename()).toMatch(/^hangul60-mistakes-.*\.csv$/);

  const [anki] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Anki', exact: true }).click()]);
  expect(anki.suggestedFilename()).toMatch(/^hangul60-mistakes-anki-.*\.txt$/);

  await page.getByRole('button', { name: /Practice 8 weakest/i }).click();
  await expect(page.getByText(/Question 1 of/i)).toBeVisible();
});

test('keyboard skip link, named controls, responsive widths and reduced motion', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });

  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: width === 1366 ? 900 : 844 });
    for (const route of ['/', '/dashboard', '/lessons', '/mistakes', '/saved', '/saved-practice', '/settings', '/listening', '/profile']) {
      await page.goto(`/#${route}`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main')).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/dashboard', { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main').first()).toBeFocused();

  const unnamed = await page.locator('button:visible, a:visible, input:visible').evaluateAll((nodes) =>
    nodes.filter((node) => {
      const el = node as HTMLElement & { labels?: HTMLCollectionOf<HTMLLabelElement>; value?: string };
      return !(
        el.getAttribute('aria-label') ||
        el.getAttribute('title') ||
        el.getAttribute('aria-labelledby') ||
        el.textContent?.trim() ||
        el.getAttribute('placeholder') ||
        el.labels?.[0]?.textContent?.trim() ||
        el.value ||
        el.querySelector?.('img[alt]')
      );
    }).length,
  );
  expect(unnamed).toBe(0);

  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  expect(reduced).toBe(true);
});

test('PWA manifest has install screenshots and shortcuts', async ({ request }) => {
  const response = await request.get('/manifest.webmanifest');
  expect(response.ok()).toBeTruthy();
  const manifest = await response.json();
  expect(manifest.screenshots).toHaveLength(2);
  expect(manifest.screenshots.map((shot: { form_factor: string }) => shot.form_factor)).toEqual(['narrow', 'wide']);
  expect(manifest.shortcuts.length).toBeGreaterThanOrEqual(3);
});
