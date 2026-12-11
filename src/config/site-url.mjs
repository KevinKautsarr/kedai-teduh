// URL publik situs, dipakai untuk canonical, sitemap, robots.txt, dan Open Graph.
// Urutan: SITE_URL (mis. domain sendiri) → domain produksi Vercel → fallback.

export const FALLBACK_SITE_URL = 'https://kedai-teduh.vercel.app';

/**
 * @param {Record<string, string | undefined>} env
 * @returns {string} URL tanpa garis miring di akhir
 */
export function resolveSiteUrl(env) {
  if (env.SITE_URL) return env.SITE_URL.replace(/\/+$/, '');
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return FALLBACK_SITE_URL;
}
