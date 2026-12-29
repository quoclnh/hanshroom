import { expect, test } from '@playwright/test';

test.describe('hanshroom Phase 1 PWA smoke & core flows', () => {
  test('renders Home, switches EN <-> VI, navigates Discover -> Study -> Practice', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Today's Learning Plan/i })).toBeVisible();

    // Verify DueBadge indicator
    await expect(page.locator('a[href="/practice"]')).toBeVisible();

    // Navigate to Settings and switch to Vietnamese
    await page.goto('/settings');
    await page.getByRole('button', { name: 'Tiếng Việt' }).click();
    await page.waitForTimeout(300);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Kế hoạch học hôm nay/i })).toBeVisible();

    // Switch back to English
    await page.goto('/settings');
    await page.getByRole('button', { name: 'English' }).click();
    await page.waitForTimeout(300);

    // Discover excludes draft collection (INV-1)
    await page.goto('/discover');
    await expect(page.getByText('Everyday Greetings')).toBeVisible();
    await expect(page.getByText('Draft Collection')).toHaveCount(0);

    // Study Mode
    await page.getByRole('link', { name: /Start Studying/i }).first().click();
    await expect(page.getByText('你好')).toBeVisible();

    // Practice Runner
    await page.goto('/practice/session');
    await expect(page.getByText(/Recognition/i)).toBeVisible();
  });

  test('exposes valid PWA manifest and health endpoint', async ({ request }) => {
    const health = await request.get('/api/health');
    expect(health.ok()).toBe(true);
    const body = await health.json();
    expect(body.contentMode).toBe('private');

    const manifest = await request.get('/manifest.webmanifest');
    expect(manifest.ok()).toBe(true);
    const manifestJson = await manifest.json();
    expect(manifestJson.display).toBe('standalone');
  });
});
