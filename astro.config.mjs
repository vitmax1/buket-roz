import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// ЗАМЕНИТЕ на реальный домен перед деплоем
export const SITE_URL = 'https://cvetyomsk.ru';

export default defineConfig({
  site: SITE_URL,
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
