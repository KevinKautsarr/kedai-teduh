// Membuat gambar placeholder bernuansa hangat (tanpa unduhan).
// Ganti file di src/assets/images/ dengan foto asli kapan saja.
// Jalankan: node scripts/generate-placeholders.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const ICONS = {
  kopi: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  'non-kopi': '<path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"/><path d="M5 8h14"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/><path d="m12 8 1-6h2"/>',
  makanan: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  camilan: '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01"/><path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
};

const PALETTES = {
  kopi: ['#6B4430', '#A8502E'],
  'non-kopi': ['#2F5D50', '#7FA88F'],
  makanan: ['#A8502E', '#E9C46A'],
  camilan: ['#C98B4B', '#F1D9A8'],
  leaf: ['#2F5D50', '#A8502E'],
};

function svg({ w, h, icon, seed }) {
  const [a, b] = PALETTES[icon];
  const r = (n) => ((Math.sin(seed * 9301 + n * 49297) + 1) / 2);
  const blobs = [0, 1, 2]
    .map((i) => `<circle cx="${(r(i) * w).toFixed(0)}" cy="${(r(i + 5) * h).toFixed(0)}" r="${(0.25 + r(i + 9) * 0.3) * Math.min(w, h)}" fill="#FFFBF5" opacity="${0.06 + r(i + 3) * 0.08}"/>`)
    .join('');
  const size = Math.min(w, h) * 0.42;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>${blobs}
  <g transform="translate(${(w - size) / 2} ${(h - size) / 2}) scale(${size / 24})"
     fill="none" stroke="#FFFBF5" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" opacity=".9">${ICONS[icon]}</g>
</svg>`;
}

async function make(file, opts) {
  await sharp(Buffer.from(svg(opts))).jpeg({ quality: 82, mozjpeg: true }).toFile(file);
}

const MENU = {
  kopi: ['es-kopi-susu-teduh', 'kopi-tubruk-gayo', 'americano', 'v60-manual-brew'],
  'non-kopi': ['matcha-latte', 'cokelat-rempah', 'teh-sereh-madu', 'es-jeruk-kelapa'],
  makanan: ['nasi-goreng-kampung', 'roti-bakar-srikaya', 'croissant-cokelat', 'mie-nyemek'],
  camilan: ['pisang-goreng-madu', 'tahu-cabai-garam', 'kue-cubit-pandan', 'singkong-keju'],
};

mkdirSync('src/assets/images/menu', { recursive: true });
let seed = 1;
for (const [cat, ids] of Object.entries(MENU)) {
  for (const id of ids) await make(`src/assets/images/menu/${id}.jpg`, { w: 1200, h: 900, icon: cat, seed: seed++ });
}
await make('src/assets/images/hero.jpg', { w: 1000, h: 1250, icon: 'kopi', seed: 101 });
await make('src/assets/images/about-1.jpg', { w: 900, h: 1100, icon: 'leaf', seed: 102 });
await make('src/assets/images/about-2.jpg', { w: 900, h: 1100, icon: 'makanan', seed: 103 });
// Gambar Open Graph 1200×630 untuk pratinjau tautan.
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="100%" height="100%" fill="#F6EFE4"/>
  <circle cx="1060" cy="120" r="260" fill="#2F5D50" opacity=".12"/>
  <circle cx="980" cy="560" r="180" fill="#A8502E" opacity=".12"/>
  <g transform="translate(96 150) scale(3.2)" fill="none" stroke="#2F5D50" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICONS.leaf}</g>
  <text x="96" y="330" font-family="Georgia, serif" font-weight="700" font-size="96" fill="#2B211C">Kedai Teduh</text>
  <text x="96" y="410" font-family="Segoe UI, Arial, sans-serif" font-size="40" fill="#6B5B50">Ruang teduh untuk kopi yang jujur.</text>
  <rect x="96" y="460" width="320" height="64" rx="32" fill="#2F5D50"/>
  <text x="256" y="502" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="700" font-size="26" fill="#FFFFFF">Lihat menu &amp; pesan</text>
</svg>`;
await sharp(Buffer.from(og)).jpeg({ quality: 85, mozjpeg: true }).toFile('public/og-image.jpg');

console.log('placeholder dibuat');
