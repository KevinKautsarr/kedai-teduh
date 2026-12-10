import { readFileSync } from 'node:fs';
import { contrastRatio } from '../../src/lib/contrast';

const css = readFileSync('src/styles/global.css', 'utf8');
const t = (n: string) => {
  const m = css.match(new RegExp(`--color-${n}:\\s*(#[0-9A-Fa-f]{6})`));
  if (!m) throw new Error(`token --color-${n} tidak ditemukan`);
  return m[1];
};

test('rumus kontras', () => {
  expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  expect(contrastRatio('#2B211C', '#F6EFE4')).toBeCloseTo(13.75, 1);
});

test.each([
  ['ink', 'cream'], ['muted', 'cream'], ['muted', 'surface'], ['daun', 'cream'],
  ['bata', 'cream'], ['daun', 'daun-50'], ['ink', 'senja'], ['ok', 'surface'], ['err', 'surface'],
])('teks %s di %s ≥ 4.5', (fg, bg) => expect(contrastRatio(t(fg), t(bg))).toBeGreaterThanOrEqual(4.5));

test('teks putih di daun & bata ≥ 4.5', () => {
  expect(contrastRatio('#FFFFFF', t('daun'))).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio('#FFFFFF', t('bata'))).toBeGreaterThanOrEqual(4.5);
});

test('border kontrol ≥ 3', () => expect(contrastRatio(t('line'), t('surface'))).toBeGreaterThanOrEqual(3));
