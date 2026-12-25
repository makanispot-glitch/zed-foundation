/**
 * Checks the finished site in dist/: links and anchors, language pairs, titles, headings,
 * forbidden content. Prints every problem and exits with 1 if there are any.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = decodeURIComponent(new URL(`../${process.env.DIST ?? 'dist'}/`, import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');
const src = join(import.meta.dirname, '../src');
const walk = (d) =>
  readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
const problems = [];
const bad = (file, what) => problems.push(`${relative(root, file).replaceAll('\\', '/')}: ${what}`);

// The hijacked domain, assembled so that this file does not contain it.
const hijacked = ['zedfoundation', 'eg'].join('-');
const text = /\.(html|js|css|json|xml|txt|svg|astro|ts|md|mjs)$/;
for (const f of [...walk(root), ...walk(src)]) {
  if (text.test(f) && readFileSync(f, 'utf8').toLowerCase().includes(hijacked)) bad(f, 'mentions the old domain');
}

const pages = new Map();
for (const f of walk(root).filter((x) => x.endsWith('.html'))) {
  const url = '/' + relative(root, f).replaceAll('\\', '/').replace(/index\.html$/, '');
  pages.set(url, { file: f, html: readFileSync(f, 'utf8') });
}
/** On GitHub Pages every address starts with the name of the repository. */
const base = new URL(process.env.SITE_URL || 'http://localhost').pathname.replace(/\/$/, '');
const home = (address) => (!address.startsWith('/') || !base ? address : address.startsWith(`${base}/`) ? address.slice(base.length) : `(no ${base}) ${address}`);
const demo = process.env.SAMPLES === '1';
const titles = new Map();
for (const [url, { file, html }] of pages) {
  if (/http-equiv="refresh"/.test(html)) continue;
  const visible = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '');
  const lang = html.match(/<html lang="(\w+)" dir="(\w+)"/);
  const is404 = url.includes('404');
  const locale = url.match(/^\/(ar|en)\//)?.[1] ?? 'ar';
  if (lang?.[1] !== locale || lang?.[2] !== (locale === 'ar' ? 'rtl' : 'ltr')) bad(file, 'wrong lang or dir');
  const h1 = visible.match(/<h1\b/g)?.length ?? 0;
  if (h1 !== 1) bad(file, `${h1} h1 elements`);
  const levels = [...visible.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  levels.forEach((l, i) => i && l > levels[i - 1] + 1 && bad(file, `heading jumps from h${levels[i - 1]} to h${l}`));
  const title = html.match(/<title>([^<]*)</)?.[1];
  // A story and a programme may share a name. Two stories may not.
  const same = `${url.split('/')[2]}: ${title}`;
  if (!title) bad(file, 'no title');
  else if (titles.has(same)) bad(file, `same title as ${titles.get(same)}`);
  titles.set(same, url);
  // A quote mark is one character, not the five of its code.
  const desc = (html.match(/name="description" content="([^"]*)"/)?.[1] ?? '').replace(/&#?\w+;/g, '.');
  if (desc.length < 20 || desc.length > 175) bad(file, `description has ${desc.length} characters`);
  const ids = [...visible.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  ids.forEach((id, i) => ids.indexOf(id) !== i && bad(file, `duplicate id "${id}"`));
  for (const [, list] of visible.matchAll(/aria-(?:describedby|labelledby|controls)="([^"]+)"/g))
    for (const id of list.split(' ')) if (!ids.includes(id)) bad(file, `points to a missing id "${id}"`);
  if (!is404) {
    const twin = url.replace(/^\/(ar|en)/, locale === 'ar' ? '/en' : '/ar');
    if (!pages.has(twin)) bad(file, 'has no page in the other language');
    if (!html.includes(`hreflang="${locale === 'ar' ? 'en' : 'ar'}" href=`)) bad(file, 'no hreflang');
  }
  for (const [, tag] of visible.matchAll(/<(img\b[^>]*)>/g)) {
    if (!/\salt(=|\s|$)/.test(tag)) bad(file, 'image without alt');
    const from = home(tag.match(/src="([^"]*)"/)?.[1] ?? '');
    // Pictures live on the site: the security header blocks any other place.
    if (/^(https?:)?\/\//.test(from)) bad(file, `picture from another site: ${from}`);
    else if (from.startsWith('(') || (from.startsWith('/') && !existsSync(join(root, decodeURIComponent(from))))) bad(file, `missing picture ${from}`);
  }
  for (const [, attrs] of visible.matchAll(/<a\b([^>]*)>/g)) {
    const href = attrs.match(/href="([^"]*)"/)?.[1]?.replaceAll('&amp;', '&');
    if (!href) { bad(file, 'link without href'); continue; }
    if (/target="_blank"/.test(attrs) && !/rel="[^"]*noopener/.test(attrs)) bad(file, `no rel=noopener on ${href}`);
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    const [path, hash] = home(href).split('#');
    const target = path ? pages.get(path) : pages.get(url);
    if (!target) { if (!existsSync(join(root, path))) bad(file, `broken link ${href}`); continue; }
    if (hash && !target.html.includes(`id="${hash}"`)) bad(file, `missing anchor ${href}`);
  }
  if (/\[التاريخ\]|[Ll]orem ipsum|\b(TODO|undefined|NaN)\b|\[object Object\]/.test(visible.replace(/<[^>]*>/g, ' '))) bad(file, 'placeholder text');
  if (!demo && html.includes('data-sample')) bad(file, 'shows sample content');
  if (/tawk\.to|google-analytics|googletagmanager|fonts\.googleapis/i.test(html)) bad(file, 'forbidden service');
  // The old files carry the old address. New ones stay on Google Drive and are linked from the dashboard.
  if (/href="\/[^"]*\.pdf\b/i.test(html)) bad(file, 'offers a file that is kept on the site');
}
const n = [...pages.keys()].filter((u) => /^\/(ar|en)\//.test(u)).length;
console.log(problems.length ? problems.join('\n') : `verify: ${n} pages, no problems`);
process.exit(problems.length ? 1 : 0);
