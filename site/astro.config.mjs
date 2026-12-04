import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';

/**
 * Deploy padrão: Cloudflare Pages (projeto na raiz do domínio).
 * Para desenvolvimento local, defina SITE_URL e BASE_PATH via .env ou variáveis de ambiente.
 * Veja docs/DEPLOYMENT.md.
 */
const site = process.env.SITE_URL ?? 'https://codigofantasma.dev';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  integrations: [sitemap()],
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: {
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      cssCodeSplit: false,
    },
  },
});