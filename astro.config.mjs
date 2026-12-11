// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { resolveSiteUrl } from './src/config/site-url.mjs';

// https://astro.build/config
export default defineConfig({
  site: resolveSiteUrl(process.env),
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
