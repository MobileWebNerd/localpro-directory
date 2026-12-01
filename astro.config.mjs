import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

// Read the production URL from src/site.config.ts so it only lives in one place
const cfg = readFileSync(new URL('./src/site.config.ts', import.meta.url), 'utf8');
const site = (cfg.match(/url:\s*'([^']+)'/) || [])[1] || 'https://www.example.com';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/thanks/'),
      entryLimit: 5000,
    }),
  ],
});
