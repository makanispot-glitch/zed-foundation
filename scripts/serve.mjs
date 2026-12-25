/**
 * Serves dist/ the way Cloudflare will: same headers, compression, trailing slashes and 404 page.
 * `npm run preview`, or PORT=5000 npm run preview
 */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { constants, createBrotliCompress, createGzip } from 'node:zlib';

const root = fileURLToPath(new URL(`../${process.env.DIST ?? 'dist'}/`, import.meta.url));
if (!existsSync(join(root, '_headers'))) throw new Error('Nothing to serve. Run "npm run build" first.');
const port = Number(process.env.PORT ?? 4322);
/** The folder in SITE_URL, as on GitHub Pages. */
const base = new URL(process.env.SITE_URL || 'http://localhost').pathname.replace(/\/$/, '');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2',
};
const rules = [];
for (const line of readFileSync(join(root, '_headers'), 'utf8').split('\n')) {
  if (/^\S/.test(line)) rules.push({ prefix: line.trim().replace(/\*$/, ''), headers: [] });
  else if (line.trim()) {
    const [, name, value] = line.trim().match(/^([^:]+):\s*(.*)$/);
    // Both only make sense over HTTPS.
    if (name !== 'Strict-Transport-Security') rules.at(-1).headers.push([name, value.replace('; upgrade-insecure-requests', '')]);
  }
}
createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { path = '/404.html'; }
  if (base) path = path.startsWith(`${base}/`) ? path.slice(base.length) : '/missing';
  let file = normalize(join(root, path));
  if (!file.startsWith(root.replace(/[\\/]$/, '')) || file.endsWith(`${sep}_headers`)) file = join(root, 'missing');
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith('/')) return res.writeHead(307, { Location: `${url.pathname}/${url.search}` }).end();
    file = join(file, 'index.html');
  }
  const found = existsSync(file);
  if (!found) file = join(root, '404.html');
  for (const r of rules) if (path.startsWith(r.prefix)) r.headers.forEach(([k, v]) => res.setHeader(k, v));
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  res.setHeader('Content-Type', type);
  const accepts = req.headers['accept-encoding'] ?? '';
  // Browsers ask for Brotli over HTTPS only, so gzip matters on localhost.
  const [name, squeeze] = !/text|javascript|json|xml/.test(type) ? [] :
    /\bbr\b/.test(accepts) ? ['br', createBrotliCompress({ params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })] :
    /\bgzip\b/.test(accepts) ? ['gzip', createGzip()] : [];
  if (name) res.setHeader('Content-Encoding', name);
  res.writeHead(found ? 200 : 404);
  const body = createReadStream(file);
  if (squeeze) body.pipe(squeeze).pipe(res);
  else body.pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}${base}/ar/`));
