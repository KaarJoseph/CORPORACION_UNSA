import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // En Netlify, URL es el dominio principal del sitio.
  site: process.env.URL || 'http://localhost:4330',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (p) => !/\/(acceso|panel|comprobante|receipt|404)\//.test(p) })],
  vite: { build: { assetsInlineLimit: 0 } },
});
