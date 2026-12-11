import { resolveSiteUrl, FALLBACK_SITE_URL } from '../../src/config/site-url.mjs';

test('memakai domain produksi Vercel bila tersedia', () => {
  expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'kedai-teduh-abc.vercel.app' })).toBe(
    'https://kedai-teduh-abc.vercel.app',
  );
});

test('SITE_URL (mis. domain sendiri) mengalahkan domain Vercel', () => {
  expect(
    resolveSiteUrl({ SITE_URL: 'https://kedaiteduh.id/', VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' }),
  ).toBe('https://kedaiteduh.id');
});

test('tanpa variabel apa pun: fallback', () => {
  expect(resolveSiteUrl({})).toBe(FALLBACK_SITE_URL);
  expect(FALLBACK_SITE_URL).toBe('https://kedai-teduh.vercel.app');
});

test('nilai kosong diabaikan', () => {
  expect(resolveSiteUrl({ SITE_URL: '', VERCEL_PROJECT_PRODUCTION_URL: '' })).toBe(FALLBACK_SITE_URL);
});
