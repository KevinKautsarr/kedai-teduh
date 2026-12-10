import { test, expect } from '@playwright/test';

test.describe('tanpa JS', () => {
  test.use({ javaScriptEnabled: false });

  test('menu, harga, dan lokasi tetap terbaca', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-menu-item]')).toHaveCount(16);
    await expect(page.locator('[data-menu-item]').first()).toBeVisible();
    await expect(page.locator('#lokasi')).toContainText('Jl. Teduh Raya No. 12');
    await expect(page.locator('#lokasi a[href^="https://www.google.com/maps"]')).toBeVisible();
  });
});

test('320px tanpa scroll horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(320);
});

test('navigasi mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const toggle = page.locator('[data-nav-toggle]');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('[data-nav-panel]').getByRole('link', { name: 'Lokasi' }).click();
  await expect(page.locator('#lokasi h2')).toBeInViewport();
  await expect(page.locator('[data-nav-panel]')).toBeHidden();
});

test('status buka', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-14T10:00:00+07:00'));
  await page.goto('/');
  await expect(page.locator('[data-open-status]')).toHaveText('Buka · tutup pukul 22.00');
  await expect(page.locator('#lokasi [aria-current="date"]')).toContainText('Senin');
});

test('status tutup', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-18T22:30:00+07:00'));
  await page.goto('/');
  await expect(page.locator('[data-open-status]')).toHaveText('Tutup · buka Sabtu pukul 07.00');
});

test('disclaimer', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer')).toContainText(
    'Kedai Teduh adalah bisnis fiktif untuk keperluan portofolio.',
  );
});

test('header saat scroll', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('header');
  await expect(header).not.toHaveAttribute('data-scrolled');
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(header).toHaveAttribute('data-scrolled', '');
});

test('peta dimuat saat diklik', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#lokasi iframe')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tampilkan peta' }).click();
  await expect(page.locator('#lokasi iframe[title="Peta lokasi Kedai Teduh"]')).toHaveCount(1);
});

test('target sentuh ≥ 44px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await page.locator('[data-menu-item][data-id=americano] [data-add-to-cart]').click();
  await page.locator('header [data-cart-open]').click();
  const small = await page.evaluate(() => {
    const els = document.querySelectorAll<HTMLElement>(
      'header a, header button, [data-filter-bar] a, [data-filter-bar] button, #cart-drawer a, #cart-drawer button, #cart-drawer label:has(input[type=radio])',
    );
    return [...els]
      .filter((el) => el.offsetParent !== null || el.getClientRects().length > 0)
      .map((el) => ({ el: el.outerHTML.slice(0, 80), h: el.getBoundingClientRect().height }))
      .filter((x) => x.h > 0 && x.h < 44);
  });
  expect(small).toEqual([]);
});

test('reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const d = await page
    .locator('[data-menu-item]')
    .first()
    .evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
  expect(d).toBeLessThanOrEqual(0.001);
});
