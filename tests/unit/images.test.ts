import { existsSync, statSync } from 'node:fs';
import sharp from 'sharp';
import { PHOTO_SPECS } from '../../scripts/photos.mjs';

// lulus setelah Task 2 (foto Gemini): placeholder about-* masih 900×1100.
const PENDING = new Set(['about-1', 'about-2']);

describe.each(PHOTO_SPECS)('$name', ({ name, dest, width, height }) => {
  const t = PENDING.has(name) ? test.fails : test;
  t(`ada, ${width}×${height}, ≤ 250 KB`, async () => {
    expect(existsSync(dest)).toBe(true);
    const meta = await sharp(dest).metadata();
    expect([meta.width, meta.height]).toEqual([width, height]);
    expect(statSync(dest).size).toBeLessThanOrEqual(250 * 1024);
  });
});
