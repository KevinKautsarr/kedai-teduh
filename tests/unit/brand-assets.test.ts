import { readFileSync, statSync } from 'node:fs';
import sharp from 'sharp';

test('favicon.svg adalah daun Kedai Teduh, bukan logo Astro', () => {
  const svg = readFileSync('public/favicon.svg', 'utf8');
  expect(svg).not.toContain('M50.4 78.5');
  expect(svg).toContain('#2F5D50');
});

test('favicon.ico berisi PNG 32×32 yang valid', async () => {
  const ico = readFileSync('public/favicon.ico');
  expect([...ico.subarray(0, 4)]).toEqual([0, 0, 1, 0]);
  const size = ico.readUInt32LE(14);
  const offset = ico.readUInt32LE(18);
  const meta = await sharp(ico.subarray(offset, offset + size)).metadata();
  expect([meta.format, meta.width, meta.height]).toEqual(['png', 32, 32]);
});

test('apple-touch-icon 180×180 tanpa transparansi', async () => {
  const meta = await sharp('public/apple-touch-icon.png').metadata();
  expect([meta.width, meta.height, meta.hasAlpha]).toEqual([180, 180, false]);
});

test('og-image 1200×630, memakai foto, ≤ 300 KB', async () => {
  const meta = await sharp('public/og-image.jpg').metadata();
  expect([meta.width, meta.height, meta.format]).toEqual([1200, 630, 'jpeg']);
  // Kartu teks polos lama: entropi ~2,2; dengan foto hero di separuh kanan: ~4,9.
  const { entropy } = await sharp('public/og-image.jpg').extract({ left: 600, top: 0, width: 600, height: 630 }).stats();
  expect(entropy).toBeGreaterThan(4);
  expect(statSync('public/og-image.jpg').size).toBeLessThanOrEqual(300 * 1024);
});

test('_headers: aset ber-hash di-cache permanen, header keamanan dasar ada', () => {
  const h = readFileSync('public/_headers', 'utf8');
  expect(h).toMatch(/\/_astro\/\*\s+Cache-Control: public, max-age=31536000, immutable/);
  expect(h).toContain('X-Content-Type-Options: nosniff');
  expect(h).toContain('Referrer-Policy: strict-origin-when-cross-origin');
});

test('netlify.toml: build dan folder publish', () => {
  const t = readFileSync('netlify.toml', 'utf8');
  expect(t).toContain('command = "npm run build"');
  expect(t).toContain('publish = "dist"');
  expect(t).toMatch(/NODE_VERSION = "22"/);
});
