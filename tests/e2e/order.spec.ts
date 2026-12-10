import { test, expect, type Page } from '@playwright/test';

declare global {
  interface Window { __opened: string[] }
}

const openBtn = (page: Page) => page.locator('header [data-cart-open]');
const card = (page: Page, id: string) => page.locator(`[data-menu-item][data-id=${id}]`);
const drawer = (page: Page) => page.locator('#cart-drawer');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__opened = [];
    window.open = ((url: string | URL) => {
      window.__opened.push(String(url));
      return null;
    }) as typeof window.open;
  });
});

test('alur lengkap', async ({ page }) => {
  await page.goto('/');
  await card(page, 'es-kopi-susu-teduh').locator('[data-add-to-cart]').click();
  await card(page, 'es-kopi-susu-teduh').locator('[data-qty-inc]').click();
  await card(page, 'croissant-cokelat').locator('[data-add-to-cart]').click();
  await expect(page.locator('header [data-cart-count]')).toHaveText('3');

  await openBtn(page).click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page).locator('[data-cart-subtotal]')).toHaveText('Rp 72.000');
  await drawer(page).locator('[name="customer-name"]').fill('Rina');
  await drawer(page).locator('[data-order-submit]').click();

  const opened = await page.evaluate(() => window.__opened);
  expect(opened).toHaveLength(1);
  expect(opened[0].startsWith('https://wa.me/6281200000000?text=')).toBe(true);
  const text = new URL(opened[0]).searchParams.get('text')!;
  expect(text).toContain('1. Es Kopi Susu Teduh x2 — Rp 44.000');
  expect(text).toContain('Subtotal: Rp 72.000');
  expect(text).toContain('Nama: Rina');
  // keranjang tidak dikosongkan
  await expect(page.locator('header [data-cart-count]')).toHaveText('3');
});

test('validasi nama dan alamat', async ({ page }) => {
  await page.goto('/');
  await card(page, 'americano').locator('[data-add-to-cart]').click();
  await openBtn(page).click();
  await drawer(page).getByText('Antar', { exact: true }).click();
  await expect(drawer(page).getByLabel('Antar', { exact: true })).toBeChecked();
  await drawer(page).locator('[data-order-submit]').click();
  await expect(drawer(page).locator('[data-error-for=name]')).toHaveText('Nama wajib diisi.');
  await expect(drawer(page).locator('[data-error-for=address]')).toHaveText('Alamat wajib diisi untuk pengantaran.');
  expect(await page.evaluate(() => window.__opened)).toHaveLength(0);
});

test('keranjang kosong', async ({ page }) => {
  await page.goto('/');
  await openBtn(page).click();
  await expect(drawer(page).locator('[data-cart-empty]')).toContainText('Keranjangmu masih kosong.');
  await expect(drawer(page).locator('[data-order-submit]')).toBeHidden();
  expect(await page.evaluate(() => window.__opened)).toHaveLength(0);
});

test('persisten setelah reload', async ({ page }) => {
  await page.goto('/');
  await card(page, 'americano').locator('[data-add-to-cart]').click();
  await page.reload();
  await expect(page.locator('header [data-cart-count]')).toHaveText('1');
  await expect(card(page, 'americano').locator('[data-qty]')).toHaveText('1');
});

test('localStorage rusak', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.addInitScript(() => localStorage.setItem('kedai-teduh:cart:v1', '{bukan json'));
  await page.goto('/');
  await expect(page.locator('header [data-cart-count]')).toHaveText('0');
  await card(page, 'americano').locator('[data-add-to-cart]').click();
  await expect(page.locator('header [data-cart-count]')).toHaveText('1');
  expect(errors).toEqual([]);
});

test('Esc menutup drawer dan fokus kembali', async ({ page }) => {
  await page.goto('/');
  await openBtn(page).click();
  await expect(drawer(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer(page)).toBeHidden();
  await expect(openBtn(page)).toBeFocused();
  await expect(openBtn(page)).toHaveAttribute('aria-expanded', 'false');
});

test('stepper di kartu', async ({ page }) => {
  await page.goto('/');
  const c = card(page, 'es-kopi-susu-teduh');
  await c.locator('[data-add-to-cart]').click();
  await expect(c.locator('[data-add-to-cart]')).toBeHidden();
  await expect(c.locator('[data-qty]')).toHaveText('1');
  await c.locator('[data-qty-inc]').click();
  await expect(c.locator('[data-qty]')).toHaveText('2');
  await c.locator('[data-qty-dec]').click();
  await c.locator('[data-qty-dec]').click();
  await expect(c.locator('[data-qty-stepper]')).toBeHidden();
  await expect(c.locator('[data-add-to-cart]')).toBeVisible();
});

test('bar keranjang mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const bar = page.locator('[data-cart-bar]');
  await expect(bar).toBeHidden();
  await card(page, 'es-kopi-susu-teduh').locator('[data-add-to-cart]').click();
  await expect(bar).toBeVisible();
  await expect(bar).toContainText('1 item · Rp 22.000');
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(bar).toBeHidden();
});

test('penghitung catatan', async ({ page }) => {
  await page.goto('/');
  await card(page, 'americano').locator('[data-add-to-cart]').click();
  await openBtn(page).click();
  await drawer(page).locator('[name="note"]').fill('halo!');
  await expect(drawer(page).locator('[data-note-count]')).toHaveText('5/200');
});

test('keyboard: fokus tetap di stepper drawer', async ({ page }) => {
  await page.goto('/');
  await card(page, 'americano').locator('[data-add-to-cart]').click();
  await openBtn(page).click();
  const inc = drawer(page).locator('li[data-id=americano] [data-line-inc]');
  await inc.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(drawer(page).locator('li[data-id=americano] [data-line-qty]')).toHaveText('3');
  await expect(inc).toBeFocused();
  // menghapus baris terakhir memindahkan fokus ke dalam drawer, bukan ke <body>
  await drawer(page).locator('li[data-id=americano] [data-line-remove]').focus();
  await page.keyboard.press('Enter');
  const inDialog = await page.evaluate(() => !!document.activeElement?.closest('#cart-drawer'));
  expect(inDialog).toBe(true);
});

test('state form yang dipulihkan browser tersinkron saat init', async ({ page }) => {
  // Meniru pemulihan form: radio "Antar" dan catatan sudah terisi sebelum skrip berjalan.
  await page.addInitScript(() => {
    const obs = new MutationObserver(() => {
      const r = document.querySelector<HTMLInputElement>('input[name=method][value=delivery]');
      const n = document.querySelector<HTMLTextAreaElement>('textarea[name=note]');
      if (r && n) {
        r.checked = true;
        n.value = 'abc';
        obs.disconnect();
      }
    });
    obs.observe(document, { subtree: true, childList: true });
  });
  await page.goto('/');
  await card(page, 'americano').locator('[data-add-to-cart]').click();
  await openBtn(page).click();
  await expect(drawer(page).locator('[data-address-field]')).toBeVisible();
  await expect(drawer(page).locator('[data-note-count]')).toHaveText('3/200');
});

test('nama aksesibel tombol keranjang memuat jumlah', async ({ page }) => {
  await page.goto('/');
  await card(page, 'americano').locator('[data-add-to-cart]').click();
  await card(page, 'americano').locator('[data-qty-inc]').click();
  await expect(openBtn(page)).toHaveAccessibleName(/2 item di keranjang/);
});

test('hapus item dari drawer', async ({ page }) => {
  await page.goto('/');
  await card(page, 'americano').locator('[data-add-to-cart]').click();
  await openBtn(page).click();
  await drawer(page).getByRole('button', { name: /Hapus Americano/ }).click();
  await expect(drawer(page).locator('[data-cart-empty]')).toBeVisible();
  await expect(page.locator('header [data-cart-count]')).toHaveText('0');
});
