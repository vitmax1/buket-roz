import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Домен и остальные SEO-настройки правятся в админке → src/data/site.json
const siteData = JSON.parse(
  readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf8'),
);

export default defineConfig({
  site: siteData.siteUrl,
  output: 'static',
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin/') && !page.includes('/thanks'),
    }),
  ],
});
