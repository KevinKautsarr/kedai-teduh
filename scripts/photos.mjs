// Spesifikasi foto situs dan impor foto mentah (mis. dari Gemini) ke src/assets/images.
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

/** @typedef {{ name: string; dest: string; width: number; height: number }} PhotoSpec */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MENU_DIR = join(ROOT, 'src/content/menu');
const MAX_BYTES = 250 * 1024;
const QUALITIES = [82, 76, 70, 64, 58, 52];
const EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

const menuIds = readdirSync(MENU_DIR)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(MENU_DIR, f), 'utf8')).id)
  .sort();

/** @type {PhotoSpec[]} */
export const PHOTO_SPECS = [
  { name: 'hero', dest: 'src/assets/images/hero.jpg', width: 1000, height: 1250 },
  { name: 'about-1', dest: 'src/assets/images/about-1.jpg', width: 960, height: 1200 },
  { name: 'about-2', dest: 'src/assets/images/about-2.jpg', width: 960, height: 1200 },
  ...menuIds.map((id) => ({ name: id, dest: `src/assets/images/menu/${id}.jpg`, width: 1200, height: 900 })),
];

/** Cari file mentah `name` dengan ekstensi gambar yang didukung (huruf besar/kecil diabaikan). */
export function findRaw(rawDir, name) {
  let files;
  try {
    files = readdirSync(rawDir);
  } catch {
    return null;
  }
  const hit = files.find((f) => {
    const lower = f.toLowerCase();
    return EXTENSIONS.some((ext) => lower === `${name.toLowerCase()}${ext}`);
  });
  return hit ? join(rawDir, hit) : null;
}

async function encode(rawPath, { width, height }) {
  const file = `photos-raw/${basename(rawPath)}`;
  const base = sharp(rawPath).rotate().resize(width, height, { fit: 'cover', position: 'centre' });
  for (const quality of QUALITIES) {
    let out;
    try {
      out = await base.clone().jpeg({ quality, mozjpeg: true }).toBuffer();
    } catch (err) {
      throw new Error(`Gagal membaca ${file}: ${err.message}`);
    }
    if (out.length <= MAX_BYTES) return out;
  }
  throw new Error(
    `${file} tetap di atas 250 KB walau kualitas diturunkan ke ${QUALITIES.at(-1)}. Buat ulang fotonya dengan detail lebih sedikit.`,
  );
}

/**
 * Impor semua foto. Jika ada yang hilang, tidak ada file yang ditulis.
 * Melempar Error (yang menyebut nama file) jika foto rusak atau tidak bisa di bawah 250 KB;
 * dalam kasus itu pun tidak ada file yang ditulis.
 * @param {{ rawDir: string; rootDir?: string; specs?: PhotoSpec[] }} opts
 * @returns {Promise<{ written: string[]; missing: string[] }>}
 */
export async function importPhotos({ rawDir, rootDir = ROOT, specs = PHOTO_SPECS }) {
  const found = specs.map((spec) => ({ spec, raw: findRaw(rawDir, spec.name) }));
  const missing = found.filter((f) => !f.raw).map((f) => f.spec.name);
  if (missing.length > 0) return { written: [], missing };

  // Encode semua dulu, baru tulis — supaya kegagalan di tengah tidak meninggalkan setengah set.
  const encoded = [];
  for (const { spec, raw } of found) encoded.push({ spec, buf: await encode(raw, spec) });
  for (const { spec, buf } of encoded) {
    const dest = join(rootDir, spec.dest);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, buf);
  }
  return { written: encoded.map((e) => e.spec.name), missing: [] };
}
