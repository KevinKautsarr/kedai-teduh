import { existsSync, statSync } from 'node:fs';
import sharp from 'sharp';
import { PHOTO_SPECS } from '../../scripts/photos.mjs';

describe.each(PHOTO_SPECS)('$name', ({ dest, width, height }) => {
  test(`ada, ${width}×${height}, ≤ 250 KB`, async () => {
    expect(existsSync(dest)).toBe(true);
    const meta = await sharp(dest).metadata();
    expect([meta.width, meta.height]).toEqual([width, height]);
    expect(statSync(dest).size).toBeLessThanOrEqual(250 * 1024);
  });
});
