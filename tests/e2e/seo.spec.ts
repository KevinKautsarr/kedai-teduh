import { test, expect } from '@playwright/test';

test.describe('SEO', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('meta dasar', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/Kedai Teduh/);
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(desc!.length).toBeGreaterThanOrEqual(120);
    expect(desc!.length).toBeLessThanOrEqual(160);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://kedai-teduh.netlify.app/');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Kedai Teduh/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://kedai-teduh.netlify.app/og-image.jpg',
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  });

  test('JSON-LD CafeOrCoffeeShop', async ({ page }) => {
    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(raw!);
    expect(data['@type']).toBe('CafeOrCoffeeShop');
    expect(data.telephone).toBe('+6281200000000');
    expect(data.priceRange).toBeTruthy();
    expect(data.hasMenu).toMatch(/#menu$/);
    expect(data.address.addressLocality).toBe('Bandung');
    const days = data.openingHoursSpecification.flatMap((s: { dayOfWeek: string[] }) => s.dayOfWeek);
    expect(new Set(days).size).toBe(7);
  });

  test('setiap gambar punya alt, width, height', async ({ page }) => {
    const bad = await page.locator('img').evaluateAll((imgs) =>
      imgs
        .filter((i) => !i.getAttribute('alt') || !i.getAttribute('width') || !i.getAttribute('height'))
        .map((i) => i.outerHTML.slice(0, 80)),
    );
    expect(bad).toEqual([]);
  });
});

test('sitemap dan robots', async ({ request }) => {
  const sitemap = await request.get('/sitemap-index.xml');
  expect(sitemap.status()).toBe(200);
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Sitemap: https://kedai-teduh.netlify.app/sitemap-index.xml');
  const og = await request.get('/og-image.jpg');
  expect(og.status()).toBe(200);
});

test('ikon situs ditautkan di head', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', '/favicon.svg');
  await expect(page.locator('link[rel="icon"][sizes="32x32"]')).toHaveAttribute('href', '/favicon.ico');
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');
});

test('halaman 404', async ({ page }) => {
  const res = await page.goto('/halaman-yang-tidak-ada');
  expect(res!.status()).toBe(404);
  await expect(page).toHaveTitle(/Halaman tidak ditemukan/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Kembali ke beranda' })).toHaveAttribute('href', '/');
  await expect(page.getByRole('link', { name: 'Lihat menu' })).toHaveAttribute('href', '/#menu');
});

test('sitemap tidak memuat halaman 404', async ({ request }) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  expect(xml).toContain('<loc>https://kedai-teduh.netlify.app/</loc>');
  expect(xml).not.toContain('404');
});
