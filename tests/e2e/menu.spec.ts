import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('menampilkan 16 item', async ({ page }) => {
  await expect(page.locator('[data-menu-item]')).toHaveCount(16);
});

test('filter kopi', async ({ page }) => {
  const chip = page.locator('[data-filter=kopi]');
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-filter=semua]')).toHaveAttribute('aria-pressed', 'false');
  const visible = page.locator('[data-menu-item]:visible');
  await expect(visible).toHaveCount(4);
  for (const cat of await visible.evaluateAll((els) => els.map((e) => e.getAttribute('data-category')))) {
    expect(cat).toBe('kopi');
  }
});

test('item habis tidak bisa ditambah', async ({ page }) => {
  const sold = page.locator('[data-add-to-cart][disabled]');
  await expect(sold.first()).toHaveText(/Habis/);
});

test('harga terformat', async ({ page }) => {
  await expect(page.locator('[data-menu-item][data-id=es-kopi-susu-teduh]')).toContainText('Rp 22.000');
});

test('grid responsif 4 kolom di 1280', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const cards = page.locator('[data-menu-item]');
  const [a, b, e] = await Promise.all([0, 1, 4].map((i) => cards.nth(i).boundingBox()));
  expect(a!.y).toBe(b!.y);
  expect(e!.y).toBeGreaterThan(a!.y);
  const d = await cards.nth(3).boundingBox();
  expect(d!.y).toBe(a!.y);
});

test('grid 1 kolom di 375', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const xs = await page.locator('[data-menu-item]').evaluateAll((els) =>
    els.slice(0, 4).map((e) => Math.round(e.getBoundingClientRect().x)),
  );
  expect(new Set(xs).size).toBe(1);
});
