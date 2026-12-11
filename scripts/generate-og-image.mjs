// Membuat gambar Open Graph 1200×630 (public/og-image.jpg) untuk pratinjau tautan.
// Foto situs dipasang lewat `npm run photos` (lihat docs/image-prompts.md).
// Jalankan: node scripts/generate-og-image.mjs
import sharp from 'sharp';

// Ikon daun Lucide (ISC).
const LEAF =
  '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>';

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="100%" height="100%" fill="#F6EFE4"/>
  <circle cx="1060" cy="120" r="260" fill="#2F5D50" opacity=".12"/>
  <circle cx="980" cy="560" r="180" fill="#A8502E" opacity=".12"/>
  <g transform="translate(96 150) scale(3.2)" fill="none" stroke="#2F5D50" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${LEAF}</g>
  <text x="96" y="330" font-family="Georgia, serif" font-weight="700" font-size="96" fill="#2B211C">Kedai Teduh</text>
  <text x="96" y="410" font-family="Segoe UI, Arial, sans-serif" font-size="40" fill="#6B5B50">Ruang teduh untuk kopi yang jujur.</text>
  <rect x="96" y="460" width="320" height="64" rx="32" fill="#2F5D50"/>
  <text x="256" y="502" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="26" fill="#FFFFFF">Lihat menu &amp; pesan</text>
</svg>`;

await sharp(Buffer.from(og)).jpeg({ quality: 85, mozjpeg: true }).toFile('public/og-image.jpg');
console.log('og-image dibuat');
