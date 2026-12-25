// @ts-check
import { defineConfig } from 'astro/config';

// The production domain is not final. Set SITE_URL at build time, nowhere else.
/** It may end in a folder, as on GitHub Pages: https://name.github.io/repository */
const address = new URL(process.env.SITE_URL || 'http://localhost:4321');
const base = address.pathname.replace(/\/$/, '');

export default defineConfig({
  site: address.origin,
  base: base || '/',
  output: 'static',
  // `npm run demo` builds next to the public site, never over it.
  outDir: process.env.DIST ?? './dist',
  // Tests with other content must not leave it in the cache of the real build.
  cacheDir: process.env.CACHE_DIR ?? './node_modules/.astro',
  trailingSlash: 'always',
  redirects: { '/': `${base}/ar/` },
  // Astro 7 strips spaces between inline elements by default ("jsx").
  // Arabic copy relies on those spaces, so keep HTML-aware handling.
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: {
    build: {
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
  },
});
