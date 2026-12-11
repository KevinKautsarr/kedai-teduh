import { mkdtempSync, mkdirSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { PHOTO_SPECS, importPhotos, findRaw } from '../../scripts/photos.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'kedai-photos-'));
const solid = (width: number, height: number, background: string) =>
  sharp({ create: { width, height, channels: 3, background } });

test('PHOTO_SPECS berisi 19 foto dengan ukuran sesuai jenis', () => {
  expect(PHOTO_SPECS).toHaveLength(19);
  const by = (n: string) => PHOTO_SPECS.find((s) => s.name === n);
  expect(by('es-kopi-susu-teduh')).toEqual({
    name: 'es-kopi-susu-teduh',
    dest: 'src/assets/images/menu/es-kopi-susu-teduh.jpg',
    width: 1200,
    height: 900,
  });
  expect(by('hero')).toMatchObject({ dest: 'src/assets/images/hero.jpg', width: 1000, height: 1250 });
  expect(by('about-1')).toMatchObject({ dest: 'src/assets/images/about-1.jpg', width: 960, height: 1200 });
  expect(by('about-2')).toMatchObject({ width: 960, height: 1200 });
});

test('rasio salah tetap dipotong ke ukuran tepat', async () => {
  const raw = tmp();
  const root = tmp();
  await solid(2048, 2048, '#A8502E').png().toFile(join(raw, 'hero.png'));
  const spec = { name: 'hero', dest: 'out/hero.jpg', width: 1000, height: 1250 };
  const res = await importPhotos({ rawDir: raw, rootDir: root, specs: [spec] });
  expect(res).toEqual({ written: ['hero'], missing: [] });
  const meta = await sharp(join(root, 'out/hero.jpg')).metadata();
  expect([meta.width, meta.height, meta.format]).toEqual([1000, 1250, 'jpeg']);
});

test('menerima jpg, jpeg, png, webp, huruf besar', async () => {
  const raw = tmp();
  await solid(10, 10, '#000').jpeg().toFile(join(raw, 'a.JPG'));
  await solid(10, 10, '#000').jpeg().toFile(join(raw, 'b.jpeg'));
  await solid(10, 10, '#000').png().toFile(join(raw, 'c.png'));
  await solid(10, 10, '#000').webp().toFile(join(raw, 'd.webp'));
  for (const n of ['a', 'b', 'c', 'd']) expect(findRaw(raw, n)).not.toBeNull();
  expect(findRaw(raw, 'e')).toBeNull();
});

test('orientasi EXIF diterapkan', async () => {
  const raw = tmp();
  const root = tmp();
  // 900×1200 tersimpan: kiri merah, kanan biru. Orientasi 6 = putar 90° searah jarum jam → tampil 1200×900.
  const blue = await solid(450, 1200, '#0000FF').png().toBuffer();
  await solid(900, 1200, '#FF0000')
    .composite([{ input: blue, left: 450, top: 0 }])
    .jpeg()
    .withMetadata({ orientation: 6 })
    .toFile(join(raw, 'x.jpg'));
  await importPhotos({ rawDir: raw, rootDir: root, specs: [{ name: 'x', dest: 'x.jpg', width: 1200, height: 900 }] });
  const { data, info } = await sharp(join(root, 'x.jpg')).raw().toBuffer({ resolveWithObject: true });
  const px = (x: number, y: number) => {
    const i = (y * info.width + x) * info.channels;
    return [data[i], data[i + 1], data[i + 2]];
  };
  expect([info.width, info.height]).toEqual([1200, 900]);
  const [r1, , b1] = px(10, 10);
  expect(r1).toBeGreaterThan(200);
  expect(b1).toBeLessThan(80);
  const [r2, , b2] = px(10, 890);
  expect(b2).toBeGreaterThan(200);
  expect(r2).toBeLessThan(80);
});

test('foto hilang: tidak menulis apa pun', async () => {
  const raw = tmp();
  const root = tmp();
  await solid(100, 100, '#2F5D50').jpeg().toFile(join(raw, 'a.jpg'));
  const specs = [
    { name: 'a', dest: 'a.jpg', width: 40, height: 30 },
    { name: 'b', dest: 'b.jpg', width: 40, height: 30 },
  ];
  const res = await importPhotos({ rawDir: raw, rootDir: root, specs });
  expect(res).toEqual({ written: [], missing: ['b'] });
  expect(existsSync(join(root, 'a.jpg'))).toBe(false);
});

test('keluaran ≤ 250 KB', async () => {
  const raw = tmp();
  const root = tmp();
  mkdirSync(join(root, 'menu'));
  // Noise yang sedikit diburamkan: detail tinggi seperti foto makanan beresolusi besar.
  const noisy = await sharp({
    create: { width: 4000, height: 3000, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 40 } },
  })
    .blur(1.2)
    .png()
    .toBuffer();
  await sharp(noisy).jpeg({ quality: 95 }).toFile(join(raw, 'big.jpg'));
  await importPhotos({ rawDir: raw, rootDir: root, specs: [{ name: 'big', dest: 'menu/big.jpg', width: 1200, height: 900 }] });
  expect(statSync(join(root, 'menu/big.jpg')).size).toBeLessThanOrEqual(250 * 1024);
});

test('foto yang tetap > 250 KB: gagal, menyebut namanya, tidak menulis apa pun', async () => {
  const raw = tmp();
  const root = tmp();
  await solid(100, 100, '#2F5D50').jpeg().toFile(join(raw, 'ok.jpg'));
  await sharp({
    create: { width: 1200, height: 900, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 90 } },
  })
    .png()
    .toFile(join(raw, 'bising.png'));
  const specs = [
    { name: 'ok', dest: 'ok.jpg', width: 40, height: 30 },
    { name: 'bising', dest: 'bising.jpg', width: 1200, height: 900 },
  ];
  await expect(importPhotos({ rawDir: raw, rootDir: root, specs })).rejects.toThrow(/bising\.png.*250 KB/);
  expect(existsSync(join(root, 'ok.jpg'))).toBe(false);
  expect(existsSync(join(root, 'bising.jpg'))).toBe(false);
});

test('file mentah rusak: gagal dengan nama file, tidak menulis apa pun', async () => {
  const raw = tmp();
  const root = tmp();
  await solid(100, 100, '#2F5D50').jpeg().toFile(join(raw, 'ok.jpg'));
  writeFileSync(join(raw, 'rusak.jpg'), '<html>bukan gambar</html>');
  const specs = [
    { name: 'ok', dest: 'ok.jpg', width: 40, height: 30 },
    { name: 'rusak', dest: 'rusak.jpg', width: 40, height: 30 },
  ];
  await expect(importPhotos({ rawDir: raw, rootDir: root, specs })).rejects.toThrow(/Gagal membaca photos-raw\/rusak\.jpg/);
  expect(existsSync(join(root, 'ok.jpg'))).toBe(false);
});
