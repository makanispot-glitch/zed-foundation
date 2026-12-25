/**
 * Uses the dashboard as a person does, on a copy of the content, and looks at the site after each step.
 * `npm run admin:test`. Close the dashboard and `npm run dev` first: Astro runs one site at a time.
 */
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

const root = join(import.meta.dirname, '..');
// Not in test-results/: Vite never watches a folder of that name.
const dir = join(root, '.admin-test');
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
cpSync(join(root, 'src/content'), join(dir, 'content'), { recursive: true });
const env = { ...process.env, CONTENT_DIR: './.admin-test/content', MEDIA_DIR: './.admin-test/media', TRASH_DIR: './.admin-test/trash', CACHE_DIR: './.admin-test/cache', DIST: '.admin-test/dist', ADMIN_PORT: '4336', SITE_PORT: '4350' };
const server = spawn(process.execPath, ['admin/server.mjs'], { cwd: root, env, stdio: ['ignore', 'pipe', 'inherit'] });
let said = '';
server.stdout.setEncoding('utf8').on('data', (d) => (said += d));
const base = 'http://localhost:4336';
const until = async (what, test, ms = 9_000) => {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 200))) if (await Promise.resolve(test()).catch(() => false)) return;
  throw new Error(`Waited too long: ${what}`);
};
let site;
const seen = (path) => fetch(site + path).then(async (r) => ({ status: r.status, html: await r.text() }));
const post = (path, data, headers = { 'X-Zed': '1', Origin: base }) => fetch(`${base}/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data) }).then(async (r) => ({ status: r.status, ...(await r.json()) }));
const lists = () => fetch(`${base}/api/list`).then((r) => r.json());
const step = (t) => console.log(`ok  ${t}`);
let browser;
let failed = 0;
try {
  await until('the dashboard', async () => (await fetch(`${base}/api/facts`)).ok);
  site = (await (await fetch(`${base}/api/facts`)).json()).site;
  assert.match(site, /4350/, 'another copy of the site is running: close it first');
  await until('the site', async () => (await fetch(`${site}/ar/news/`)).ok);
  assert.ok(!(await seen('/ar/news/')).html.includes('data-sample'));
  step('the site runs beside the dashboard, without the samples');

  /* Doors that stay shut */
  assert.equal((await post('save', { collection: 'news', entry: {} }, { 'X-Zed': '1', Origin: 'http://evil.example' })).status, 403);
  assert.equal((await post('save', { collection: 'news', entry: {} }, { Origin: base })).status, 403);
  assert.equal((await post('remove', { collection: 'news', slug: '../../settings/site' })).status, 404);
  assert.equal((await post('save', { collection: '__proto__', entry: {} })).status, 404);
  assert.equal((await fetch(`${base}/media/..%2f..%2fpackage.json`)).status, 404);
  step('other pages and odd names get nothing');

  /* The real entries open and close without losing anything */
  const before = await lists();
  for (const [c, all] of Object.entries(before)) for (const e of all) assert.equal((await post('save', { collection: c, slug: e.slug, entry: e })).slug, e.slug);
  assert.deepEqual(await lists(), before);
  assert.match(readFileSync(join(dir, 'content/programmes/ar/khatwa-business.md'), 'utf8'), /glossary: \[\{"term":"نموذج العمل"/);
  step('saving the entries that exist changes nothing');

  browser = await chromium.launch({ channel: 'chrome' });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !/422/.test(m.text()) && errors.push(m.text()));
  page.on('dialog', (d) => d.accept());
  await page.goto(base);

  /* News, with the translation box */
  await page.getByRole('button', { name: /الأخبار/ }).click();
  await page.getByRole('button', { name: 'ضيف خبر أو إعلان' }).click();
  await page.getByRole('button', { name: 'انشر على الموقع' }).click();
  await page.locator('#f-ar-title[aria-invalid]').waitFor();
  step('an empty form is refused, with the reason under the field');
  await page.locator('.chips label', { hasText: 'فعالية' }).click();
  await page.locator('#f-ar-title').fill('يوم مفتوح "للاختبار" <b>');
  await page.locator('#f-ar-summary').fill('تعالى اسأل عن مشروعك، ومعاك +20 155 889 5945 لو تهت.');
  await page.locator('#f-ar-body').fill('# عنوان كبير\nسطر <script>alert(1)</script>\n\n#### عنوان صغير\n- نقطة\n\nكلّم 0155 889 5945 & اسأل');
  await page.getByRole('button', { name: 'انسخ طلب الترجمة' }).click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /\[TITLE\]\r?\nيوم مفتوح/);
  await page.getByLabel('الصق الترجمة هنا').fill('[TITLE]\nOpen day "for testing"\n[SUMMARY]\nCome and ask about your business at our office.\n[BODY]\n# Big heading\nA line\n\n#### Small heading\n- Point\n\nCall us & ask\n[END]');
  await page.getByRole('button', { name: 'وزّع الرد' }).click();
  assert.equal(await page.locator('#f-en-title').inputValue(), 'Open day "for testing"');
  await page.getByRole('button', { name: 'ضيف رابط' }).click();
  await page.locator('[data-field="links.0"]').fill('drive.google.com/drive/folders/abc?usp=sharing&x=1');
  assert.equal(await page.locator('.linkrow select').inputValue(), 'photos');
  await page.getByRole('button', { name: 'انشر على الموقع' }).click();
  await page.getByText('اتنشر على الموقع.').waitFor();
  await until('the story on the site', async () => (await seen('/ar/news/open-day-for-testing/')).html.includes('ألبوم الصور'));
  const story = (await seen('/ar/news/open-day-for-testing/')).html;
  assert.ok(!story.includes('<script>alert(1)'), 'HTML from the form reached the page');
  assert.match(story, /<h2[^>]*>عنوان كبير<\/h2>[\s\S]*<h3[^>]*>عنوان صغير<\/h3>/);
  assert.match(story, /href="https:\/\/drive\.google\.com\/drive\/folders\/abc\?usp=sharing&(amp;|#38;)?x=1" target="_blank" rel="noopener"/);
  assert.equal((await seen('/en/news/open-day-for-testing/')).status, 200);
  await until('the story in the list and on the home page', async () => (await seen('/ar/news/')).html.includes('open-day-for-testing') && (await seen('/ar/')).html.includes('open-day-for-testing'));
  step('a story written in the form is on the site in both languages');

  /* A publication: chosen cover, then a picture */
  await page.getByRole('button', { name: /الإصدارات/ }).click();
  await page.getByRole('button', { name: 'ضيف إصدار' }).click();
  await page.locator('.chips label', { hasText: 'كتيّب' }).click();
  await page.locator('#f-ar-title').fill('كتيّب للاختبار');
  await page.locator('#f-ar-summary').fill('كتيّب صغير لاختبار لوحة التحكم.');
  await page.getByRole('button', { name: 'احفظ مسودة' }).click();
  await page.getByText('اتحفظ كمسودة').waitFor();
  assert.ok(!(await seen('/ar/publications/')).html.includes('كتيّب للاختبار'));
  step('a draft in Arabic only is kept, and is not on the site');
  await page.getByRole('button', { name: 'عدّل: كتيّب للاختبار' }).click();
  await page.locator('#f-en-title').fill('Booklet for testing');
  await page.locator('#f-en-summary').fill('A small booklet to test the dashboard.');
  await page.locator('.covers label').nth(3).click();
  await page.locator('.paint', { hasText: 'أحمر' }).click();
  await page.getByRole('button', { name: 'ضيف رابط' }).click();
  await page.locator('[data-field="links.0"]').fill('https://drive.google.com/file/d/123/view');
  await page.getByRole('button', { name: 'انشر على الموقع' }).click();
  await page.getByText('اتنشر على الموقع.').waitFor();
  const file = readFileSync(join(dir, 'content/publications/ar/booklet-for-testing.md'), 'utf8');
  assert.match(file, /coverArt: "signpost"\ncoverPaint: "red"/);
  assert.match(file, /"kind":"file"/);
  await until('the booklet', async () => (await seen('/ar/publications/')).html.includes('booklet-for-testing'));
  assert.ok(!(await seen('/ar/publications/booklet-for-testing/')).html.includes('class="envelope"'));
  step('a publication with a chosen cover and a Drive link is on the shelf');
  await page.getByRole('button', { name: 'عدّل: كتيّب للاختبار' }).click();
  await page.getByText('عندي صورة للغلاف').click();
  await page.locator('input[type=file]').setInputFiles(join(root, 'public/og/ar.png'));
  await page.getByText('علّم على سطر الموافقة الأول.').waitFor();
  await page.locator('#consent').check();
  // A slow picture and a quick hand: publishing has to wait for it.
  await page.route('**/api/picture', async (r) => { await new Promise((d) => setTimeout(d, 1200)); await r.continue(); });
  await page.locator('input[type=file]').setInputFiles(join(root, 'public/og/ar.png'));
  await page.getByRole('button', { name: 'احفظ التعديل' }).click();
  await page.getByText('اتنشر على الموقع.').waitFor();
  const src = readFileSync(join(dir, 'content/publications/ar/booklet-for-testing.md'), 'utf8').match(/\/media\/[\w-]+\.webp/)?.[0] ?? '';
  assert.ok(existsSync(join(dir, src)));
  step('a picture needs the consent line, is made small and is saved');

  /* Many programmes, one after the other and twice at once */
  const programme = (i) => ({ status: 'published', category: 'project', state: 'done', publishDate: '2026-05-01', links: [], ar: { title: `مشروع رقم ${i}`, summary: 'مشروع للاختبار في لوحة التحكم.', highlights: ['نقطة'] }, en: { title: `Project number ${i}`, summary: 'A project to test the dashboard.', highlights: ['Point'] } });
  for (let i = 1; i <= 11; i++) assert.equal((await post('save', { collection: 'programmes', entry: programme(i) })).status, 200);
  const twice = await Promise.all([post('save', { collection: 'programmes', entry: programme(12) }), post('save', { collection: 'programmes', entry: programme(12) })]);
  assert.deepEqual(twice.map((t) => t.status).sort(), [200, 422]);
  await until('page 2 of the programmes', async () => { const r = await seen('/ar/programs/page/2/'); return r.status === 200 && r.html.includes('project-number-1/'); });
  assert.ok((await seen('/ar/programs/')).html.indexOf('project-number-12/') < (await seen('/ar/programs/')).html.indexOf('project-number-11/'));
  step('twelve programmes open page 2 by themselves, the last one first, and a double press makes one');

  /* Hide, delete, bring back */
  await page.getByRole('button', { name: /الأخبار/ }).click();
  await page.getByRole('button', { name: /^اخفي: يوم/ }).click();
  await page.getByText('اتخفى من الموقع').waitFor();
  await until('the story to go', async () => (await seen('/ar/news/open-day-for-testing/')).status === 404);
  await page.getByRole('button', { name: /^انشر: يوم/ }).click();
  await page.getByText('اتنشر.', { exact: true }).waitFor();
  await page.getByRole('button', { name: /^امسح: يوم/ }).click();
  await page.getByText('اتمسح.').waitFor();
  assert.ok(!existsSync(join(dir, 'content/news/ar/open-day-for-testing.md')));
  await page.getByRole('button', { name: 'رجّعه' }).click();
  await page.getByText('رجع زي ما كان.').waitFor();
  assert.ok(existsSync(join(dir, 'content/news/en/open-day-for-testing.md')));
  step('hide, publish, delete and undo');

  /* What must not be published */
  const bad = async (change, field) => {
    const e = programme(99);
    change(e);
    const r = await post('save', { collection: 'programmes', entry: e });
    assert.equal(r.status, 422, field);
    assert.ok(r.problems.some((p) => p.field === field), `${field}: ${JSON.stringify(r.problems)}`);
  };
  await bad((e) => (e.en.title = ''), 'en.title');
  await bad((e) => (e.ar.summary = 'قصير'), 'ar.summary');
  await bad((e) => (e.ar.title = 'ط'.repeat(111)), 'ar.title');
  await bad((e) => (e.ar.body = 'يوم [التاريخ]'), 'ar.body');
  await bad((e) => (e.ar.body = 'نص'), 'en.body');
  await bad((e) => ((e.ar.body = '## أ\n\nنص'), (e.en.body = 'text')), 'en.body');
  await bad((e) => (e.links = [{ kind: 'file', url: 'javascript:alert(1)' }]), 'links.0');
  await bad((e) => (e.links = [{ kind: 'file', url: `https://${['zedfoundation', 'eg'].join('-')}.com/x` }]), 'links.0');
  await bad((e) => (e.ar.title = 'مشروع رقم 3'), 'ar.title');
  await bad((e) => (e.cover = '/media/no.webp'), 'cover');
  await bad((e) => ((e.ar.body = '![x](https://a.com/b.png)'), (e.en.body = 'x')), 'ar.body');
  await bad((e) => (e.links = [{ kind: 'file', url: '' }, { kind: 'file', url: 'nonsense' }]), 'links.1');
  await bad((e) => ((e.links = [{ kind: 'file', url: 'https://a.com' }]), (e.ar.labels = ['ط'.repeat(41)])), 'links.0');
  await bad((e) => (e.ar.body = 'ط'.repeat(60_001)), 'ar.body');
  await bad((e) => ((e.ar.body = '## أ'), (e.en.body = '## Main')), 'en.body');
  await bad((e) => (e.source = `https://${['zedfoundation', 'eg'].join('-')}.com/x`), 'source');
  step('unfinished, unsafe and repeated entries are refused');

  /* Text that Markdown would swallow, names in one language, files held by another program */
  const odd = programme(50);
  Object.assign(odd, { links: [{ kind: 'photos', url: 'https://example.org/a' }] });
  Object.assign(odd.ar, { body: '---\n\nالفقرة الأولى\n\n---\n\n1. # عنوان في قايمة\n#\n> # اقتباس', labels: ['صور اليوم'] });
  Object.assign(odd.en, { body: '---\n\nFirst paragraph\n\n---\n\n1. # Heading in a list\n#\n> # Quote' });
  assert.equal((await post('save', { collection: 'programmes', entry: odd })).status, 200);
  await until('the odd one', async () => (await seen('/en/programs/project-number-50/')).status === 200);
  const oddPage = (await seen('/en/programs/project-number-50/')).html;
  assert.ok(oddPage.includes('First paragraph') && oddPage.includes('Heading in a list'));
  assert.equal(oddPage.match(/<h1/g).length, 1);
  assert.ok(!oddPage.includes('صور اليوم') && (await seen('/ar/programs/project-number-50/')).html.includes('صور اليوم'));
  if (process.platform === 'win32') {
    const held = join(dir, 'content/programmes/en/project-number-50.md');
    const holder = spawn('powershell', ['-NoProfile', '-Command', `$f=[IO.File]::Open('${held}','Open','Read','ReadWrite'); 'held'; Start-Sleep 30`]);
    await new Promise((r) => holder.stdout.once('data', r));
    const now = (await lists()).programmes.find((e) => e.slug === 'project-number-50');
    assert.equal((await post('remove', { collection: 'programmes', slug: now.slug })).status, 423);
    assert.equal((await post('save', { collection: 'programmes', slug: now.slug, entry: { ...now, ar: { ...now.ar, title: 'عنوان جديد' } } })).status, 423);
    assert.deepEqual((await lists()).programmes.find((e) => e.slug === now.slug), now);
    holder.kill();
    await new Promise((r) => holder.once('exit', r));
  }
  const gone = await post('remove', { collection: 'programmes', slug: 'project-number-50' });
  assert.equal((await post('save', { collection: 'programmes', entry: { ...odd, en: { ...odd.en, title: 'Another fifty' } } })).status, 200);
  assert.equal((await post('restore', { id: gone.undo })).status, 409);
  const booklet = (await lists()).publications.find((e) => e.slug === 'booklet-for-testing');
  const { undo } = await post('remove', { collection: 'publications', slug: booklet.slug });
  assert.ok(!existsSync(join(dir, src)), 'the picture of a deleted entry stayed public');
  await post('restore', { id: undo });
  assert.ok(existsSync(join(dir, src)));
  await post('save', { collection: 'publications', slug: booklet.slug, entry: { ...booklet, cover: '' } });
  assert.ok(!existsSync(join(dir, src)), 'the picture taken off stayed public');
  step('nothing is swallowed, split or left behind');

  await page.setViewportSize({ width: 360, height: 740 });
  for (const name of [/البرامج/, /الإصدارات/, /الأخبار/]) {
    await page.getByRole('button', { name }).first().click();
    await page.waitForTimeout(150);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the list is too wide on a phone');
    await page.locator('.head .main').click();
    await page.getByRole('button', { name: 'ضيف رابط' }).click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the form is too wide on a phone');
    await page.waitForTimeout(100);
  }
  await page.screenshot({ path: join(dir, 'phone.png') });
  assert.deepEqual(errors, []);
  step('the dashboard fits a phone, without errors');

  /* The public copy: tried on an empty repository in this folder */
  const { spawnSync: sh } = await import('node:child_process');
  const list = sh(process.execPath, ['scripts/publish.mjs', '--list'], { cwd: root, encoding: 'utf8' }).stdout;
  assert.ok(list.includes('src/content/programmes/ar/education.md') && list.includes('admin/server.mjs'));
  assert.ok(!/source-content|missing-content|content-audit|\.trash|\.claude|(^|\n)\.env\n/.test(list), 'a private file is in the public copy');
  step('private notes and photos stay out of the public copy');

  /* The check button, while the site is running */
  await post('check', {});
  let check;
  await until('the check', async () => !(check = await (await fetch(`${base}/api/check`)).json()).running, 60_000);
  assert.ok(check.ok, check.text);
  step('the whole site builds and passes its check');
} catch (e) {
  failed = 1;
  console.error(e, '\n', said);
} finally {
  await browser?.close();
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  else server.kill();
}
process.exit(failed);
