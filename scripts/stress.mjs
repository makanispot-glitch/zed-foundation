/**
 * What happens when the foundation adds a lot? Builds the site from a copy of the content with many made-up entries,
 * long titles, long words, links and pictures, then opens every kind of page at five widths in both languages.
 * Nothing here touches src/content or dist/. `npm run stress`, or `npm run stress -- build` without the browser.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const content = join(root, 'test-results/stress/content');
rmSync(join(root, 'test-results/stress'), { recursive: true, force: true });
mkdirSync(content, { recursive: true });
cpSync(join(root, 'src/content'), content, { recursive: true });

const AR = ['ورشة', 'تدريب أصحاب المشاريع الصغيرة على حساب التكلفة والتسعير', 'عنوان طويل جدًا عشان نشوف الكارت بيتصرف إزاي لما الكلام يزيد عن سطرين أو تلاتة أو أربعة كمان', 'كلمة_طويلة_من_غير_أي_مسافات_عشان_نشوف_الكسر_شغال', 'خطوة جديدة في القاهرة 2026'];
const EN = ['Workshop', 'Training small business owners in costing and pricing', 'A very long title to see how the card behaves when the words run over two or three or even four lines', 'Oneverylongwordwithoutanyspacestoseewhetheritbreaks', 'A new step in Cairo 2026'];
const sums = {
  ar: ['سطر واحد قصير يكفي للاختبار هنا.', 'ملخص أطول شوية بيحكي عن اللي حصل، وإمتى، وفين، ومين حضر، وإيه الخطوة الجاية، عشان نشوف الكلام الكتير بيبقى شكله إيه على الشاشة الصغيرة.'],
  en: ['One short line is enough for this test.', 'A longer summary that tells what happened, when, where, who came and what the next step is, to see how a lot of words look on a small screen.'],
};
const url = (n) => `https://example.org/${n}`;
const links = [[], [{ kind: 'photos', url: url('album') }], ['file', 'photos', 'facebook', 'video', 'website', 'form', 'other', 'file'].map((kind) => ({ kind, url: url(kind), ...(kind === 'other' && { label: 'اسم_طويل_من_غير_مسافات_لرابط_واحد_فقط' }) }))];
const cover = { src: '/og/ar.png', alt: 'صورة للاختبار' };
const sets = {
  news: { many: 60, kinds: ['news', 'announcement', 'event', 'story'], more: (i) => ({ pinned: i === 7 }) },
  publications: { many: 41, kinds: ['guide', 'reading', 'research', 'policy', 'report', 'booklet'], more: (i) => ({ pinned: i === 5, ...(i % 4 === 1 && { coverArt: 'desk', coverPaint: 'orange' }), source: i % 3 ? undefined : url('a/very/long/address/of/a/report/that/goes/on/and/on') }) },
  programmes: { many: 31, kinds: ['project', 'support', 'training', 'campaign'], more: (i) => ({ state: ['running', 'done', undefined][i % 3], ...(i > 28 && { order: 0 }) }) },
};
for (const [name, set] of Object.entries(sets))
  for (let i = 0; i < set.many; i++)
    for (const locale of ['ar', 'en']) {
      const day = new Date(Date.UTC(2026, 0, 1 + Math.floor(i / 2) * 5)).toISOString().slice(0, 10);
      const words = locale === 'ar' ? AR : EN;
      const data = {
        translationKey: `stress-${i}`, slug: `stress-${i}`, locale, status: 'published',
        title: `${words[i % 5]} ${i}`, summary: sums[locale][i % 2], category: set.kinds[i % set.kinds.length], publishDate: day,
        links: links[i % 3], ...(i % 6 === 2 && { cover }), ...set.more(i),
        ...(name === 'programmes' && { highlights: i % 2 ? [words[2], words[3], words[0]] : [] }),
      };
      const front = Object.entries(data).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n');
      const text = locale === 'ar' ? `فقرة أولى.\n\n## عنوان جانبي\n\n- نقطة\n- نقطة تانية\n\n${url('a-long-address-in-the-text-without-any-spaces-at-all-to-break-the-line')}` : `First paragraph.\n\n## A heading\n\n- One\n- Two\n\n${url('a-long-address-in-the-text-without-any-spaces-at-all-to-break-the-line')}`;
      writeFileSync(join(content, name, locale, `stress-${i}.md`), `---\n${front}\n---\n\n${text}\n`);
    }

// The two real programmes draw their own page: give them a state and a date too.
for (const slug of ['education', 'khatwa-business'])
  for (const locale of ['ar', 'en']) {
    const file = join(content, 'programmes', locale, `${slug}.md`);
    writeFileSync(file, readFileSync(file, 'utf8').replace('---\n', '---\nstate: "running"\npublishDate: "2026-01-01"\n'));
  }

const env = { ...process.env, CONTENT_DIR: './test-results/stress/content', CACHE_DIR: './test-results/stress/cache', DIST: 'test-results/stress/dist', SAMPLES: '0' };
const run = (...args) => {
  const { status } = spawnSync(process.execPath, args, { cwd: root, stdio: ['ignore', 'pipe', 'inherit'], env });
  return status ?? 1;
};
if (run('node_modules/astro/bin/astro.mjs', 'build')) process.exit(1);
if (run('scripts/postbuild.mjs')) process.exit(1);
const checked = spawnSync(process.execPath, ['scripts/verify.mjs'], { cwd: root, env, encoding: 'utf8' });
console.log(checked.stderr + checked.stdout.split('\n').slice(0, 30).join('\n'));
let bad = checked.status ?? 1;
const t0 = performance.now();
console.log(`built and checked in ${Math.round(t0 / 1000)} s`);
if (process.argv[2] === 'build') process.exit(bad);

Object.assign(process.env, { DIST: env.DIST, PORT: process.env.PORT ?? '4329' });
await import('./serve.mjs');
const { chromium } = await import('playwright');
const browser = await chromium.launch({ channel: 'chrome' });
const dist = join(root, env.DIST);
const pages = ['ar', 'en'].flatMap((l) =>
  readdirSync(join(dist, l), { recursive: true })
    .map((f) => String(f).replaceAll('\\', '/'))
    .filter((f) => f === 'index.html' || /^(news|publications|programs)\/.*index\.html$/.test(f) || /^(news|publications|programs)\/index\.html$/.test(f))
    // Every list, the real entries, and the first fifteen made-up ones: every title meets every set of links, then they repeat.
    .filter((f) => Number(f.match(/stress-(\d+)\//)?.[1] ?? 0) < 15)
    .map((f) => `${l}/${f.replace(/index\.html$/, '')}`),
);
const widths = [320, 360, 768, 1024, 1200, 1440];
const queue = [...pages];
/** Things that stick out of the screen, although the page itself may hide it. */
const look = () => {
  const out = new Set();
  const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (wide > 0) out.add(`page is ${wide}px too wide`);
  const walk = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n; (n = walk.nextNode()); ) {
    const el = n.parentElement;
    if (!n.data.trim() || el.closest('[aria-hidden],.visually-hidden,.ticker,[inert],script,style')) continue;
    range.selectNodeContents(n);
    const own = el.closest('main :is(h1,h2,h3,p,a,li,time)') ?? el;
    for (const r of range.getClientRects())
      if (r.width > 2 && r.height > 2 && (r.left < -1 || r.right > innerWidth + 1)) out.add(`${own.tagName.toLowerCase()}.${own.classList[0] ?? ''} "${n.data.trim().slice(0, 24)}" leaves the screen`);
  }
  // Two signs, sheets or books of one list may not lie on each other.
  for (const list of document.querySelectorAll('.lines, .books, .corridor ul, .bills, .out')) {
    const boxes = [...list.children].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6) out.add(`items of .${list.classList[0] ?? 'list'} overlap`);
    }));
  }
  // No drawing may lie on a link and take its clicks.
  for (const a of document.querySelectorAll('.pager a, .out a, .corridor .floor a')) {
    a.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = a.getBoundingClientRect();
    for (const x of [0.2, 0.5, 0.8]) for (const y of [0.25, 0.5, 0.85]) if (!a.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y))) out.add(`"${a.textContent.trim().slice(0, 20)}" is covered`);
  }
  return [...out].slice(0, 4);
};
// One visit for all widths: loading is the slow part, and the layout is only CSS.
await Promise.all(
  Array.from({ length: 6 }, async () => {
    const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 320, height: 800 } })).newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (c) => c.type() === 'error' && errors.push(c.text()));
    for (let path; (path = queue.shift()); ) {
      errors.length = 0;
      await page.setViewportSize({ width: widths[0], height: 800 });
      await page.goto(`http://localhost:${process.env.PORT}/${path}`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      // One entry's page has fewer parts: the tightest width of each arrangement is enough.
      const sizes = /stress-\d/.test(path) ? [320, 768, 1024] : widths;
      for (const width of sizes) {
        await page.setViewportSize({ width, height: 800 });
        // The home page measures itself when it opens.
        if (path.length === 3) await page.reload({ waitUntil: 'load' });
        for (const p of await page.evaluate(look)) { bad = 1; console.log(`${width} ${path}: ${p}`); }
      }
      for (const e of errors) { bad = 1; console.log(`${path}: ${e}`); }
    }
  }),
);
await browser.close();
console.log(`stress: ${pages.length} pages at ${widths.length} widths in ${Math.round((performance.now() - t0) / 1000)} s, ${bad ? 'problems above' : 'no problems'}`);
process.exit(bad);
