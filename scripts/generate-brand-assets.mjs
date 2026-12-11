// Membuat aset merek di public/: favicon.svg, favicon.ico, apple-touch-icon.png, og-image.jpg.
// og-image dirender dengan Chromium (Playwright) agar memakai font situs dan foto hero.
// Jalankan: npm run brand
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const C = { cream: '#F6EFE4', surface: '#FFFBF5', ink: '#2B211C', muted: '#6B5B50', daun: '#2F5D50', bata: '#A8502E' };

// Ikon daun Lucide (ISC), sama dengan logo di header.
const LEAF =
  '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>';

/** Daun krem di atas kotak hijau daun. `inset` = jarak ikon dari tepi (px pada kanvas `size`). */
function iconSvg({ size, radius, inset }) {
  const scale = (size - inset * 2) / 24;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="${C.daun}"/>
  <g transform="translate(${inset} ${inset}) scale(${scale})" fill="none" stroke="${C.cream}" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${LEAF}</g>
</svg>
`;
}

/** ICO berisi satu PNG (didukung semua browser modern). */
function pngToIco(png, size) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // tipe: ikon
  header.writeUInt16LE(1, 4); // jumlah gambar
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt8(0, 8); // tanpa palet
  header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10); // color planes
  header.writeUInt16LE(32, 12); // bit per piksel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18); // offset data
  return Buffer.concat([header, png]);
}

const faviconSvg = iconSvg({ size: 32, radius: 8, inset: 5 });
writeFileSync('public/favicon.svg', faviconSvg);
const png32 = await sharp(Buffer.from(faviconSvg)).png().toBuffer();
writeFileSync('public/favicon.ico', pngToIco(png32, 32));
// iOS membulatkan sudut sendiri dan tidak mendukung transparansi.
await sharp(Buffer.from(iconSvg({ size: 180, radius: 0, inset: 42 })))
  .flatten({ background: C.daun })
  .png()
  .toFile('public/apple-touch-icon.png');

const dataUri = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const font = (pkg, file) => dataUri(`node_modules/@fontsource-variable/${pkg}/files/${file}`, 'font/woff2');

const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><style>
@font-face { font-family: Fraunces; src: url(${font('fraunces', 'fraunces-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
@font-face { font-family: Jakarta; src: url(${font('plus-jakarta-sans', 'plus-jakarta-sans-latin-wght-normal.woff2')}) format('woff2'); font-weight: 200 800; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: ${C.cream}; color: ${C.ink}; font-family: Jakarta, sans-serif;
  display: grid; grid-template-columns: 1fr 470px; gap: 56px; padding: 40px 40px 40px 80px; }
.copy { display: flex; flex-direction: column; justify-content: center; }
.brand { display: flex; align-items: center; gap: 12px; color: ${C.daun}; }
.brand span { font-family: Fraunces, serif; font-weight: 600; font-size: 30px; color: ${C.ink}; }
h1 { font-family: Fraunces, serif; font-weight: 600; font-size: 70px; line-height: 1.04; letter-spacing: -0.02em; margin-top: 36px; text-wrap: balance; }
p { margin-top: 28px; font-size: 26px; line-height: 1.4; color: ${C.muted}; max-width: 24ch; }
.cta { margin-top: 36px; align-self: flex-start; background: ${C.daun}; color: #fff; font-weight: 700; font-size: 22px;
  padding: 16px 30px; border-radius: 999px; }
img { width: 470px; height: 550px; object-fit: cover; object-position: 50% 72%;
  border-radius: 36px 96px 36px 36px; box-shadow: 0 18px 40px -18px rgb(43 33 28 / .45); }
</style></head><body>
<div class="copy">
  <div class="brand"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${LEAF}</svg><span>Kedai Teduh</span></div>
  <h1>Ruang teduh untuk kopi yang jujur.</h1>
  <p>Kopi, camilan hangat, dan pesan langsung lewat WhatsApp.</p>
  <div class="cta">Lihat menu &amp; pesan</div>
</div>
<img src="${dataUri('src/assets/images/hero.jpg', 'image/jpeg')}" alt="">
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const shot = await page.screenshot({ type: 'png' });
await browser.close();
await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile('public/og-image.jpg');

console.log('favicon.svg, favicon.ico, apple-touch-icon.png, og-image.jpg dibuat');
