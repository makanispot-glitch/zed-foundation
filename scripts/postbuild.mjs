/**
 * Runs after `astro build`. Writes the files that depend on the finished pages:
 *   dist/sitemap.xml  every indexable page with its other language
 *   dist/_headers     security and cache headers for Cloudflare, with hashes of the inline scripts
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL(`../${process.env.DIST ?? 'dist'}/`, import.meta.url);
const root = decodeURIComponent(dist.pathname).replace(/^\/([A-Za-z]:)/, '$1');
const pages = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name.endsWith('.html'))
  .map((f) => join(f.parentPath, f.name));

const hashes = new Set();
const urls = [];
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=|application\/ld\+json/.test(attrs) || !code) continue;
    hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  }
  if (/name="robots" content="noindex|http-equiv="refresh"/.test(html)) continue;
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical) throw new Error(`No canonical link in ${relative(root, file)}`);
  const alternates = [...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  urls.push(
    `  <url>\n    <loc>${canonical}</loc>\n${alternates
      .map(([, l, h]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`)
      .join('\n')}\n  </url>`,
  );
}
writeFileSync(
  join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.sort().join('\n')}\n</urlset>\n`,
);

const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].join(' ')}`,
  // Drawings set custom properties in style attributes.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  // Only when a visitor asks to see the form inside the page.
  'frame-src https://docs.google.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');
const line = `  Content-Security-Policy: ${csp}`;
// Cloudflare ignores header lines longer than 2,000 characters.
if (line.length > 2000) throw new Error(`The CSP header is ${line.length} characters long; the limit is 2000`);

writeFileSync(
  join(root, '_headers'),
  `/*
${line}
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
`,
);
console.log(`postbuild: ${urls.length} pages in the sitemap, ${hashes.size} inline script hashes`);
