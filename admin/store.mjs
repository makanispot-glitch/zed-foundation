/**
 * Reads and writes the entries of the dashboard. An entry is two Markdown files, Arabic and English, in src/content/.
 * Everything is checked with the schemas of the site before a file is touched, so that a save cannot break a build.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseFrontmatter } from 'astro/markdown';
import { LIMITS, NEWS_KINDS, PROGRAMME_KINDS, PUBLICATION_KINDS, RESERVED_SLUGS, STOLEN } from '../src/lib/content/options.ts';
import { newsSchema, programmeSchema, publicationSchema } from '../src/lib/content/schemas.ts';

const root = resolve(import.meta.dirname, '..');
const base = resolve(root, process.env.CONTENT_DIR ?? 'src/content');
const media = resolve(root, process.env.MEDIA_DIR ?? 'public/media');
const trash = resolve(root, process.env.TRASH_DIR ?? '.trash');
const LOCALES = /** @type {const} */ (['ar', 'en']);
export const COLLECTIONS = {
  programmes: { schema: programmeSchema, kinds: PROGRAMME_KINDS, path: 'programs', one: 'programme' },
  publications: { schema: publicationSchema, kinds: PUBLICATION_KINDS, path: 'publications', one: 'publication' },
  news: { schema: newsSchema, kinds: NEWS_KINDS, path: 'news', one: 'news' },
};
const MAX_BODY = 60_000;
/** Parts of the page that have these ids already. A heading gets its id from its words. */
const TAKEN_IDS = new Set(['main', 'book-title', 'corridor-title', 'ladder-title', 'more-title', 'news-title', 'programme-title', 'programs-title', 'publications-title', 'same-title', 'story-title']);
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** A problem that the person at the form can fix. `field` is where: `ar.title`, `links.2`. */
export class Problem extends Error {
  /** @param {{ field: string, text: string }[]} list */
  constructor(list, status = 422) {
    super(list.map((p) => p.text).join('\n'));
    this.list = list;
    this.status = status;
  }
}
const stop = (field, text, status) => { throw new Problem([{ field, text }], status); };
const known = (name) => (Object.hasOwn(COLLECTIONS, name) ? COLLECTIONS[name] : stop('', 'القسم ده مش موجود', 404));
const fileOf = (name, locale, slug) => join(base, name, locale, `${slug}.md`);

/* ---- Text ---- */

// A phone number with spaces turns around inside Arabic. Invisible marks hold it, in titles too.
const LRI = '\u2066';
const PDI = '\u2069';
const hold = (s) => s.replace(/(?<![\w/=.\-#\u2066])\+?\d[\d ]*\d(?![\w/])/g, (n) => (n.includes(' ') && n.replace(/\D/g, '').length >= 7 ? LRI + n + PDI : n));
const release = (s) => s.replace(/[\u2066\u2069]/g, '');
const oneLine = (s) => release(String(s ?? '')).replace(/\s+/g, ' ').trim();

/** What people type or paste becomes tidy Markdown: no HTML, no heading above level 2 and no jump between levels. */
function tidyBody(text) {
  let level = 1;
  return release(String(text ?? ''))
    .replace(/\r\n?/g, '\n')
    // A line of --- at the very start opens a block of fields, and everything up to the next one would vanish.
    .replace(/^(?:\s*(?:-{3,}|\+{3,})[ \t]*(?:\n|$))+/, '')
    .replace(/</g, '&lt;')
    .split('\n')
    // A line of = or - under words would make them a heading.
    .map((l) => l.replace(/\s+$/, '').replace(/^ {4,}|^\t+/, ''))
    .map((l) => {
      if (/^ {0,3}(=+|#{1,6})$/.test(l)) return '';
      // Headings stand alone, never inside a list or a quote.
      const inside = l.match(/^((?:\s*(?:[-*+]|\d{1,9}[.)]|>)\s*)+)#{1,6}(?:\s+|$)(.*)$/);
      if (inside) return `${inside[1]}${inside[2]}`;
      const m = l.match(/^ {0,3}(#{1,6})\s+(.+)$/);
      if (!m) return l;
      level = Math.min(Math.max(m[1].length, 2), level + 1, 4);
      return `${'#'.repeat(level)} ${m[2]}`;
    })
    .join('\n')
    .replace(/([^\n])\n( {0,3}-{2,})(?=\n|$)/g, '$1\n\n$2')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
const plainBody = (text) => release(text).replace(/&lt;/g, '<').trim();

/** `Open day in Giza!` becomes `open-day-in-giza`. */
export const slugify = (s) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f’'`]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

/* ---- Reading ---- */

function readFile(name, locale, slug) {
  const file = fileOf(name, locale, slug);
  if (!existsSync(file)) return undefined;
  const { frontmatter, content } = parseFrontmatter(readFileSync(file, 'utf8'));
  return { data: frontmatter, body: content.trim() };
}
const slugs = (name) => [
  ...new Set(LOCALES.flatMap((l) => (existsSync(join(base, name, l)) ? readdirSync(join(base, name, l)) : []).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)))),
];
const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

/** One entry as the form knows it: what both languages share, and the words of each. */
export function get(name, slug) {
  known(name);
  if (!SLUG.test(slug)) stop('', 'العنصر ده مش موجود', 404);
  const files = Object.fromEntries(LOCALES.map((l) => [l, readFile(name, l, slug)]));
  const main = files.ar ?? files.en;
  if (!main) return stop('', 'العنصر ده مش موجود', 404);
  const d = main.data;
  const links = d.links ?? [];
  const titles = LOCALES.map((l) => files[l]?.data.title);
  const words = (l) => {
    const f = files[l];
    return {
      title: release(f?.data.title ?? ''),
      shortTitle: release(f?.data.shortTitle ?? ''),
      summary: release(f?.data.summary ?? ''),
      body: plainBody(f?.body ?? ''),
      highlights: (f?.data.highlights ?? []).map(release),
      // A title that stood in for the description is not a description.
      alt: titles.includes(f?.data.cover?.alt) ? '' : release(f?.data.cover?.alt ?? ''),
      labels: links.map((_, i) => release(f?.data.links?.[i]?.label ?? '')),
    };
  };
  return {
    collection: name,
    slug,
    // Both files have to say so, as the site needs both.
    status: LOCALES.every((l) => files[l]?.data.status === 'published') ? 'published' : 'draft',
    category: d.category,
    publishDate: day(d.publishDate),
    added: d.added ? new Date(d.added).toISOString() : '',
    pinned: d.pinned === true,
    sample: d.sample === true,
    order: d.order ?? 100,
    state: d.state ?? '',
    source: d.source ?? '',
    coverArt: d.coverArt ?? '',
    coverPaint: d.coverPaint ?? '',
    cover: d.cover?.src ?? '',
    links: links.map(({ kind, url }) => ({ kind, url })),
    ar: words('ar'),
    en: words('en'),
  };
}
/** Every entry of a section, in the order of the site. Samples stay out: they are not the foundation's. */
export function list(name) {
  known(name);
  const time = (v) => (v ? Date.parse(v) : 0);
  return slugs(name)
    .map((slug) => {
      try {
        return get(name, slug);
      } catch (e) {
        return { collection: name, slug, broken: String(e.message ?? e), ar: { title: slug }, en: { title: '' }, status: 'draft', publishDate: '', added: '', order: 100, pinned: false };
      }
    })
    .filter((e) => !e.sample)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (name === 'programmes' ? a.order - b.order : 0) || time(b.publishDate) - time(a.publishDate) || (name === 'publications' ? a.order - b.order : 0) || time(b.added) - time(a.added) || (a.slug < b.slug ? -1 : 1));
}

/* ---- Checking ---- */

/** The rules of a finished entry, in the words of the form. A draft only has to have a title. */
function check(name, form, slug) {
  const problems = [];
  const say = (field, text) => problems.push({ field, text });
  const live = form.status === 'published';
  const lang = { ar: 'العربي', en: 'الإنجليزي' };
  if (!form.ar.title && !form.en.title) say('ar.title', 'اكتب العنوان الأول.');
  if (!known(name).kinds.includes(form.category)) say('category', 'اختار النوع.');
  if (name === 'news' && !form.publishDate) say('publishDate', 'حط تاريخ الخبر.');
  if (name === 'publications' && live && !form.publishDate && !slug) say('publishDate', 'حط تاريخ الإصدار.');
  for (const l of LOCALES) {
    const w = form[l];
    if (w.title.length > LIMITS.title) say(`${l}.title`, `العنوان ${lang[l]} طويل: ${w.title.length} حرف، وأقصى حاجة ${LIMITS.title}.`);
    if (w.shortTitle.length > LIMITS.shortTitle) say(`${l}.shortTitle`, `عنوان الغلاف ${lang[l]} طويل: أقصى حاجة ${LIMITS.shortTitle} حرف.`);
    if (w.summary.length > LIMITS.summary) say(`${l}.summary`, `المختصر ${lang[l]} طويل: ${w.summary.length} حرف، وأقصى حاجة ${LIMITS.summary}.`);
    if (w.highlights.some((h) => h.length > LIMITS.highlight)) say(`${l}.highlights`, `نقطة من النقط ${lang[l]} طويلة: أقصى حاجة ${LIMITS.highlight} حرف.`);
    const all = [w.title, w.summary, w.body, w.shortTitle, w.alt, ...w.highlights, ...w.labels].join('\n');
    if (all.toLowerCase().includes(STOLEN)) say(`${l}.body`, 'الكلام فيه عنوان الموقع القديم المسروق. شيله.');
    if (w.body.length > MAX_BODY) say(`${l}.body`, `التفاصيل ${lang[l]} طويلة قوي: ${w.body.length} حرف، وأقصى حاجة ${MAX_BODY}. حط النص الكامل في ملف واربطه من الروابط.`);
    for (const h of tidyBody(w.body).matchAll(/^#{2,4} (.+)$/gm)) if (TAKEN_IDS.has(slugify(h[1]))) say(`${l}.body`, `العنوان الجانبي "${h[1]}" محجوز في الصفحة. زوّد عليه كلمة.`);
    if (/!\[[^\]]*\]\(/.test(w.body)) say(`${l}.body`, 'الصور مش بتتحط جوه النص. حطها في خانة الصورة، أو حط لينك الألبوم في الروابط.');
    for (const [, to] of w.body.matchAll(/\]\(\s*([^)\s]*)[^)]*\)/g)) if (!/^(https?:\/\/[^\s]+\.[^\s]+|mailto:.+@.+|tel:\+?\d+)$/.test(to)) say(`${l}.body`, `اللينك "${to}" جوه النص مش كامل. لازم يبدأ بـ https://`);
    if (/^\s{0,3}\[[^\]]+\]:/m.test(w.body)) say(`${l}.body`, 'فيه سطر بيبدأ بـ [كلمة]: وده بيختفي من الصفحة. غيّر شكله.');
    if (!live) continue;
    if (!w.title) say(`${l}.title`, `العنوان ${lang[l]} ناقص.`);
    if (!w.summary) say(`${l}.summary`, `المختصر ${lang[l]} ناقص.`);
    else if (w.summary.length < LIMITS.summaryMin) say(`${l}.summary`, `المختصر ${lang[l]} قصير قوي: اكتب ${LIMITS.summaryMin} حرف على الأقل.`);
    if (/\[[^\]\n]{1,60}\](?!\()/.test(`${w.title}\n${w.summary}\n${w.body}\n${w.highlights.join('\n')}`)) say(`${l}.body`, `لسه فيه مكان فاضي بين قوسين [ ] في الكلام ${lang[l]}. املاه أو امسحه.`);
    if (/\b(TODO|undefined|NaN)\b|lorem ipsum/i.test(all)) say(`${l}.body`, `فيه كلام مؤقت في النص ${lang[l]}.`);
  }
  if (live) {
    if (Boolean(form.ar.body) !== Boolean(form.en.body)) say(form.ar.body ? 'en.body' : 'ar.body', 'التفاصيل موجودة بلغة واحدة بس. كمّلها باللغة التانية.');
    if (form.ar.highlights.length !== form.en.highlights.length) say('en.highlights', `عدد النقط لازم يبقى واحد في اللغتين: ${form.ar.highlights.length} عربي و${form.en.highlights.length} إنجليزي.`);
    const heads = (t) => tidyBody(t).split('\n').filter((x) => /^#{2,4} /.test(x)).map((x) => x.indexOf(' ')).join();
    if (heads(form.ar.body) !== heads(form.en.body)) say('en.body', 'العناوين الجانبية لازم تبقى نفس العدد ونفس الترتيب في اللغتين.');
    const twins = list(name).filter((e) => e.slug !== slug && e.status === 'published');
    for (const l of LOCALES) if (form[l].title && twins.some((e) => e[l].title === form[l].title)) say(`${l}.title`, `فيه عنصر تاني منشور بنفس العنوان ${lang[l]}.`);
  }
  if (form.ar.highlights.length > LIMITS.highlights || form.en.highlights.length > LIMITS.highlights) say('ar.highlights', `أقصى عدد للنقط ${LIMITS.highlights}.`);
  if (form.source.toLowerCase().includes(STOLEN)) say('source', 'المصدر فيه عنوان الموقع القديم المسروق. شيله.');
  form.links.forEach((l, i) => {
    const row = l.row;
    let u;
    try { u = new URL(l.url); } catch { /* said below */ }
    for (const k of LOCALES) if (form[k].labels[i].length > LIMITS.label) say(`links.${row}`, `الاسم ${lang[k]} للرابط رقم ${row + 1} طويل: أقصى حاجة ${LIMITS.label} حرف.`);
    if (!u || !/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) say(`links.${row}`, `الرابط رقم ${row + 1} مش مظبوط. انسخه كامل من المتصفح.`);
    else if (l.url.toLowerCase().includes(STOLEN)) say(`links.${row}`, `الرابط رقم ${row + 1} بيودّي على الموقع القديم المسروق. شيله.`);
  });
  if (form.cover && !(/^\/media\/[a-z0-9-]+\.webp$/.test(form.cover) && existsSync(join(media, form.cover.slice(7))))) say('cover', 'ملف الصورة مش موجود. ارفعها تاني.');
  if (problems.length) throw new Problem(problems);
}

/** Only the fields we know, trimmed. */
function clean(input) {
  const words = (w = {}) => ({
    title: oneLine(w.title),
    shortTitle: oneLine(w.shortTitle),
    summary: oneLine(w.summary),
    body: String(w.body ?? '').trim(),
    highlights: (Array.isArray(w.highlights) ? w.highlights : []).map(oneLine).filter(Boolean),
    alt: oneLine(w.alt),
    labels: (Array.isArray(w.labels) ? w.labels : []).map(oneLine),
  });
  const ar = words(input.ar);
  const en = words(input.en);
  // An empty row of the form is not a link. Its label goes with it.
  const rows = (Array.isArray(input.links) ? input.links : []).map((l, i) => ({ row: i, kind: String(l.kind ?? ''), url: addHttps(oneLine(l.url)), ar: ar.labels[i] ?? '', en: en.labels[i] ?? '' })).filter((l) => l.url);
  ar.labels = rows.map((r) => r.ar);
  en.labels = rows.map((r) => r.en);
  return {
    status: input.status === 'published' ? 'published' : 'draft',
    category: oneLine(input.category),
    publishDate: /^\d{4}-\d{2}-\d{2}$/.test(input.publishDate) ? input.publishDate : '',
    pinned: input.pinned === true,
    state: oneLine(input.state),
    source: oneLine(input.source),
    coverArt: oneLine(input.coverArt),
    coverPaint: oneLine(input.coverPaint),
    cover: oneLine(input.cover),
    links: rows.map(({ row, kind, url }) => ({ row, kind, url })),
    ar,
    en,
  };
}
const addHttps = (u) => (u && !/^[a-z][a-z0-9+.-]*:/i.test(u) ? `https://${u}` : u);

/* ---- Writing ---- */

const line = (k, v) => `${k}: ${JSON.stringify(v)}`;
function compose(name, form, slug, locale, old) {
  const w = form[locale];
  const other = form[locale === 'ar' ? 'en' : 'ar'];
  const both = {
    // What the form does not show (seo, glossary, order) stays as it was.
    ...old?.data,
    translationKey: slug,
    slug,
    locale,
    status: form.status,
    title: hold(w.title),
    summary: hold(w.summary),
    category: form.category,
    publishDate: form.publishDate || undefined,
    added: old?.data.added ?? form.added,
    // Without a name in this language the page uses its own word for that kind of link.
    links: form.links.map(({ kind, url }, i) => ({ kind, url, ...(w.labels[i] ? { label: hold(w.labels[i]) } : {}) })),
    cover: form.cover ? { src: form.cover, alt: w.alt || w.title || other.title } : undefined,
    pinned: name === 'programmes' ? undefined : form.pinned,
  };
  if (name === 'programmes') Object.assign(both, { state: form.state || undefined, highlights: w.highlights.map(hold) });
  if (name === 'publications') Object.assign(both, { shortTitle: hold(w.shortTitle) || undefined, source: form.source || undefined, coverArt: form.coverArt || undefined, coverPaint: form.coverPaint || undefined });
  if (old && form.status === 'published') both.updatedDate = new Date().toISOString().slice(0, 10);
  const checked = known(name).schema.safeParse(both);
  if (!checked.success) throw new Problem(checked.error.issues.map((i) => ({ field: i.path.join('.'), text: `${i.path.join('.')}: ${i.message}` })));
  const front = Object.entries(both).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length)).map(([k, v]) => line(k, v instanceof Date ? v.toISOString() : v));
  return `---\n${front.join('\n')}\n---\n\n${hold(tidyBody(w.body))}\n`;
}
const HELD = new Set(['EPERM', 'EBUSY', 'EACCES']);
/** On Windows another program can hold a file for a moment. */
function patiently(work) {
  for (let i = 0; ; i++) {
    try {
      return work();
    } catch (e) {
      if (!HELD.has(e.code)) throw e;
      if (i === 8) stop('', 'فيه برنامج تاني ماسك الملف (زي وورد أو الأنتي فيروس). استنى شوية وجرّب تاني. مفيش حاجة اتغيرت.', 423);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60);
    }
  }
}
/** Every move or none: when one fails, those before it go back. */
function moveAll(moves) {
  const done = [];
  try {
    for (const [from, to] of moves) {
      mkdirSync(join(to, '..'), { recursive: true });
      patiently(() => renameSync(from, to));
      done.unshift([to, from]);
    }
  } catch (e) {
    for (const [from, to] of done) patiently(() => renameSync(from, to));
    throw e;
  }
}
/** The new texts take the place of the old ones, which wait beside them until both are in. */
function put(name, slug, texts, oldSlug) {
  const files = LOCALES.map((l) => fileOf(name, l, slug));
  const olds = LOCALES.map((l) => fileOf(name, l, oldSlug || slug)).filter((f) => existsSync(f));
  try {
    LOCALES.forEach((l, i) => {
      mkdirSync(join(files[i], '..'), { recursive: true });
      writeFileSync(`${files[i]}.tmp`, texts[l]);
    });
    moveAll([...olds.map((f) => [f, `${f}.old`]), ...files.map((f) => [`${f}.tmp`, f])]);
  } finally {
    for (const f of files) rmSync(`${f}.tmp`, { force: true });
  }
  for (const f of olds) try { patiently(() => rmSync(`${f}.old`, { force: true })); } catch { /* Not an entry: only .md files are read. */ }
}
const temporary = (name, slug) => new RegExp(`^${known(name).one}-\\d{14}$`).test(slug);
function newSlug(name, form) {
  const taken = new Set(slugs(name));
  const wish = slugify(form.en.title);
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const first = wish && !RESERVED_SLUGS.includes(wish) ? wish : `${known(name).one}-${stamp}`;
  for (let i = 1, s = first; ; s = `${first}-${++i}`) if (!taken.has(s)) return s;
}

/** Saves the form. Without `slug` it makes a new entry. Returns its slug. */
export function save(name, input, slug = '') {
  known(name);
  const old = slug ? get(name, slug) : undefined;
  const form = clean(input);
  // Only a new entry gets the time: a small correction must not move an old one up.
  form.added = old ? old.added || undefined : new Date().toISOString();
  check(name, form, slug);
  // The address is made once, from the English title, and then never changes: people may have shared it.
  const to = !slug || (temporary(name, slug) && old?.status === 'draft' && form.en.title) ? newSlug(name, form) : slug;
  const texts = Object.fromEntries(LOCALES.map((l) => [l, compose(name, form, to, l, slug ? readFile(name, l, slug) : undefined)]));
  put(name, to, texts, slug);
  if (old?.cover && old.cover !== form.cover) shelve(old.cover);
  return to;
}
/** Shows or hides an entry without opening the form. */
export const setStatus = (name, slug, status) => save(name, { ...get(name, slug), status }, slug);

/** Deleted entries go to .trash/ with their picture, and can come back. */
export function remove(name, slug) {
  const { cover } = get(name, slug);
  const id = `${new Date().toISOString().replace(/\D/g, '')}-${name}-${slug}`;
  moveAll(LOCALES.map((l) => [fileOf(name, l, slug), join(trash, id, l, `${slug}.md`)]).filter(([from]) => existsSync(from)));
  shelve(cover);
  return id;
}
export function restore(id) {
  const [, name, slug] = String(id).match(/^\d+-(programmes|publications|news)-([a-z0-9-]+)$/) ?? stop('', 'مفيش حاجة ترجع', 404);
  if (!existsSync(join(trash, id))) stop('', 'مفيش حاجة ترجع', 404);
  if (slugs(name).includes(slug)) stop('', 'فيه عنصر جديد بنفس العنوان في مكانه. امسحه الأول.', 409);
  const files = LOCALES.map((l) => [join(trash, id, l, `${slug}.md`), fileOf(name, l, slug)]).filter(([from]) => existsSync(from));
  const data = files.map(([from]) => parseFrontmatter(readFileSync(from, 'utf8')).frontmatter);
  const live = list(name).filter((e) => e.status === 'published');
  if (data.every((d) => d.status === 'published') && data.some((d) => live.some((e) => e[d.locale]?.title === release(d.title)))) stop('', 'فيه عنصر تاني منشور بنفس العنوان. اخفيه أو امسحه الأول، وبعدين رجّع ده.', 409);
  for (const d of data) {
    const file = /^\/media\/([a-z0-9-]+\.webp)$/.exec(d.cover?.src ?? '')?.[1];
    if (file && !existsSync(join(media, file)) && existsSync(join(trash, 'media', file))) moveAll([[join(trash, 'media', file), join(media, file)]]);
  }
  moveAll(files);
  rmSync(join(trash, id), { recursive: true, force: true });
  return { collection: name, slug };
}
/** Every picture that some entry of the content still shows. */
const shown = () => {
  const text = readdirSync(base, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && /\.(md|json)$/.test(f.name)).map((f) => readFileSync(join(f.parentPath, f.name), 'utf8')).join('\n');
  return new Set([...text.matchAll(/\/media\/([a-z0-9-]+\.webp)/g)].map((m) => m[1]));
};
/** What stands in public/ is on the public site even when no page shows it. A picture taken off goes to .trash/media/. */
function shelve(src) {
  const file = /^\/media\/([a-z0-9-]+\.webp)$/.exec(src ?? '')?.[1];
  if (!file || !existsSync(join(media, file)) || shown().has(file)) return;
  try {
    moveAll([[join(media, file), join(trash, 'media', file)]]);
  } catch { /* tidy() takes it the next time. */ }
}
/** When the dashboard starts: pictures it uploaded for an entry that was never saved. Nobody else's files. */
export function tidy() {
  if (existsSync(media)) for (const f of readdirSync(media)) if (/^\d{17}-[a-z0-9]{1,5}\.webp$/.test(f)) shelve(`/media/${f}`);
}
/** The browser sends a WebP that it has already made small. */
export function addPicture(bytes) {
  const ok = bytes.length > 100 && bytes.subarray(0, 4).toString('latin1') === 'RIFF' && bytes.subarray(8, 12).toString('latin1') === 'WEBP';
  if (!ok) stop('cover', 'الملف ده مش صورة نعرف نقراها. جرّب JPG أو PNG.');
  mkdirSync(media, { recursive: true });
  const name = `${new Date().toISOString().replace(/\D/g, '')}-${Math.random().toString(36).slice(2, 7)}.webp`;
  writeFileSync(join(media, name), bytes);
  return `/media/${name}`;
}
export const pictureFile = (path) => (/^[a-z0-9-]+\.webp$/.test(path) && existsSync(join(media, path)) ? join(media, path) : undefined);
