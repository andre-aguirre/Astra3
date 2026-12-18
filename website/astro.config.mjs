// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site is served from https://andre-aguirre.github.io/Astra3 unless SITE_URL and BASE_PATH name another address.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://andre-aguirre.github.io',
  base: process.env.BASE_PATH ?? '/Astra3',
  integrations: [sitemap()],
  build: { format: 'directory' },
});
