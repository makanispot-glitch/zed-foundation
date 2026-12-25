/** The dashboard in the browser: three lists and one form. All the rules are on the server (admin/store.mjs). */
import { templates } from './templates.js';

const NAMES = { programmes: 'البرامج والمشاريع', publications: 'الإصدارات', news: 'الأخبار والإعلانات' };
const ADD = { programmes: 'ضيف برنامج أو مشروع', publications: 'ضيف إصدار', news: 'ضيف خبر أو إعلان' };
const PAINTS = { mint: ['نعناعي', '#d9f0e6'], teal: ['بترولي', '#17707a'], yellow: ['أصفر', '#ffc533'], red: ['أحمر', '#c8371f'], orange: ['برتقالي', '#ff7a1a'] };
const ARTS = { book: 'كتاب مفتوح', shutter: 'محل', crates: 'أقفاص', signpost: 'يفط الطريق', desk: 'مكتب', chairs: 'قعدة شاي' };
const main = document.getElementById('main');
const says = document.getElementById('says');
let facts;
let lists = {};
let tab = 'programmes';
let dirty = false;

/** Makes an element. Words go in as text, never as HTML. */
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && !['list', 'form'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x !== undefined && x !== false && x !== null));
  return el;
}
async function api(path, data, raw) {
  let res;
  try {
    res = await fetch(`/api/${path}`, data === undefined ? {} : { method: 'POST', headers: { 'X-Zed': '1', 'Content-Type': raw ? 'image/webp' : 'application/json' }, body: raw ? data : JSON.stringify(data) });
  } catch {
    throw { problems: [{ field: '', text: 'لوحة التحكم مش بترد. اتأكد إن الشباك الأسود لسه مفتوح.' }] };
  }
  const out = await res.json();
  if (!res.ok) throw out;
  return out;
}
function tell(text, { bad = false, extra = [], stay = 9000 } = {}) {
  const box = h('div', { className: bad ? 'bad' : '' }, h('span', {}, text), extra);
  says.replaceChildren(box);
  if (stay) setTimeout(() => box.remove(), stay);
}
const oops = (e) => tell(e.problems?.map((p) => p.text).join(' ') ?? `حصلت مشكلة: ${e.message ?? e}`, { bad: true });
const pageOf = (c, slug, l = 'ar') => `${facts.site}/${l}/${facts.paths[c]}/${slug}/`;
const nice = (d) => (d ? new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(d)) : 'من غير تاريخ');
const today = (back = 0) => {
  const d = new Date(Date.now() - back * 864e5);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const leave = () => !dirty || confirm('فيه كلام لسه متحفظش. تسيبه وتمشي؟');
addEventListener('beforeunload', (e) => dirty && e.preventDefault());

/* ---- The lists ---- */

function drawTabs() {
  document.getElementById('tabs').replaceChildren(
    ...Object.keys(NAMES).map((c) =>
      h('button', { type: 'button', 'aria-current': c === tab ? 'page' : undefined, onclick: () => { if (leave()) { tab = c; showList(); } } }, `${NAMES[c]} (${lists[c]?.length ?? 0})`)),
  );
}
async function showList(find = '') {
  dirty = false;
  lists = await api('list');
  facts.site = (await api('site')).site;
  document.getElementById('site').href = `${facts.site}/ar/`;
  drawTabs();
  void drawOnline();
  const rows = h('ul', { className: 'rows' });
  const fill = (q) => {
    const words = q.trim().toLowerCase();
    const found = lists[tab].filter((e) => !words || `${e.ar.title} ${e.en.title} ${e.slug}`.toLowerCase().includes(words));
    rows.replaceChildren(...(found.length ? found.map(row) : [h('p', { className: 'empty' }, words ? 'مفيش حاجة بالاسم ده.' : `لسه مفيش حاجة هنا. دوس "${ADD[tab]}".`)]));
  };
  const search = h('input', { type: 'search', placeholder: 'دوّر بالاسم', value: find, 'aria-label': 'دوّر بالاسم', oninput: () => fill(search.value) });
  main.replaceChildren(
    h('div', { className: 'head' }, h('h1', {}, NAMES[tab]), h('button', { type: 'button', className: 'main', onclick: () => showForm(tab) }, ADD[tab]), lists[tab].length > 6 && search),
    rows,
  );
  fill(find);
  scrollTo(0, 0);
}
function row(e) {
  const live = e.status === 'published';
  const act = (text, fn, cls = '') => h('button', { type: 'button', className: `ghost small ${cls}`, 'aria-label': `${text}: ${e.ar.title || e.en.title}`, onclick: () => Promise.resolve(fn()).catch(oops) }, text);
  if (e.broken) return h('li', { className: 'draft' }, h('div', {}, h('div', { className: 'name' }, e.slug), h('div', { className: 'info' }, `الملف ده فيه غلط: ${e.broken}`)));
  return h('li', { className: live ? '' : 'draft' },
    h('div', {},
      h('div', { className: 'name' }, e.ar.title || e.en.title),
      h('div', { className: 'info' },
        h('span', { className: 'tag st' }, live ? 'منشور' : 'مسودة'),
        h('span', { className: 'tag' }, facts.words.categories[e.category] ?? e.category),
        e.pinned && h('span', { className: 'tag' }, 'مثبّت في الأول'),
        h('span', {}, nice(e.publishDate)),
        !live && !e.en.title && h('span', {}, 'ناقصه الإنجليزي'))),
    h('div', { className: 'acts' },
      act('عدّل', () => showForm(e.collection, e)),
      live && h('a', { className: 'ghost small', href: pageOf(e.collection, e.slug), target: '_blank', rel: 'noopener', 'aria-label': `شوف: ${e.ar.title}` }, 'شوف'),
      act(live ? 'اخفي' : 'انشر', async () => {
        try {
          await api('status', { collection: e.collection, slug: e.slug, status: live ? 'draft' : 'published' });
        } catch (x) {
          if (!x.problems || live) throw x;
          await showForm(e.collection, e);
          return showProblems(x.problems);
        }
        await showList();
        tell(live ? 'اتخفى من الموقع، ولسه عندك هنا كمسودة.' : 'اتنشر.');
      }),
      act('انسخ', () => showForm(e.collection, { ...structuredClone(e), slug: '', status: 'draft', publishDate: today(), pinned: false, cover: '' })),
      act('امسح', async () => {
        if (!confirm(`تمسح "${e.ar.title || e.en.title}"؟`)) return;
        const { undo } = await api('remove', { collection: e.collection, slug: e.slug });
        await showList();
        tell('اتمسح.', { stay: 20000, extra: [h('button', { type: 'button', onclick: () => api('restore', { id: undo }).then(() => showList()).then(() => tell('رجع زي ما كان.')).catch(oops) }, 'رجّعه')] });
      }, 'danger')));
}

/* ---- The form ---- */

const blankWords = () => ({ title: '', shortTitle: '', summary: '', body: '', highlights: [], alt: '', labels: [] });
const blank = (c) => ({ collection: c, slug: '', status: 'draft', category: facts.kinds[c][0], publishDate: today(), pinned: false, state: c === 'programmes' ? 'done' : '', source: '', coverArt: '', coverPaint: '', cover: '', links: [], ar: blankWords(), en: blankWords() });
/** What a pasted address most likely is, so that nobody has to choose. */
function guess(url, c) {
  const u = url.toLowerCase();
  if (/forms\.gle|docs\.google\.com\/forms/.test(u)) return 'form';
  if (/youtu|vimeo|fb\.watch|facebook\.com\/(watch|reel)|\/videos\//.test(u)) return 'video';
  if (/photos\.(google|app\.goo)|facebook\.com\/(media|.*\/photos)|\/album/.test(u)) return 'photos';
  if (/facebook\.com|fb\.(com|me)/.test(u)) return 'facebook';
  if (/drive\.google\.com\/drive\/|\/folders\//.test(u)) return c === 'publications' ? 'file' : 'photos';
  if (/drive\.google\.com|docs\.google\.com|dropbox\.com|\.pdf/.test(u)) return 'file';
  return 'website';
}

let current;
async function showForm(c, from) {
  tab = c;
  drawTabs();
  dirty = false;
  says.replaceChildren();
  const e = from ? structuredClone(from) : blank(c);
  current = e;
  const L = facts.limits;
  const touch = () => { dirty = true; };
  const id = (f) => `f-${f.replaceAll('.', '-')}`;
  /** A labelled field with a counter and a place for its error. */
  const field = (name, label, control, { hint, max, min } = {}) => {
    control.id = id(name);
    control.dataset.field = name;
    const count = max && h('span', { className: 'count' });
    const tick = () => { if (count) { const n = control.value.trim().length; count.textContent = `${n} من ${max}`; count.classList.toggle('over', n > max || (n > 0 && n < (min ?? 0))); } };
    control.addEventListener('input', tick);
    tick();
    return h('div', { className: 'field' }, count, h('label', { htmlFor: control.id }, label), hint && h('div', { className: 'hint' }, hint), control);
  };
  const bind = (get, set, tag = 'input', props = {}) => {
    const el = h(tag, { value: get(), ...props });
    el.addEventListener('input', () => { set(el.value); touch(); });
    return el;
  };
  const chips = (name, choices, value, set) =>
    h('div', { className: 'chips', id: id(name), 'data-field': name, role: 'radiogroup' }, choices.map(([v, text, extra]) => h('label', { className: extra ? 'paint' : '' }, h('input', { type: 'radio', name, value: v, checked: v === value, onchange: () => { set(v); touch(); } }), h('span', {}, extra, text))));

  /* 1. What and when */
  const date = bind(() => e.publishDate, (v) => (e.publishDate = v), 'input', { type: 'date' });
  const setDate = (v) => { date.value = v; e.publishDate = v; touch(); };
  const basics = h('fieldset', {}, h('legend', {}, 'النوع والتاريخ'),
    chips('category', facts.kinds[c].map((k) => [k, facts.words.categories[k]]), e.category, (v) => { e.category = v; drawPreview(); }),
    c === 'programmes' && h('div', { className: 'field' }, h('span', { className: 'label' }, 'حالته'), chips('state', [...facts.states.map((s) => [s, facts.words.states[s]]), ['', 'من غير']], e.state, (v) => (e.state = v))),
    h('div', { className: 'line' }, field('publishDate', c === 'news' ? 'تاريخ الخبر' : c === 'publications' ? 'تاريخ الإصدار' : 'تاريخ البرنامج أو المشروع', date),
      h('button', { type: 'button', className: 'ghost', onclick: () => setDate(today()) }, 'النهارده'),
      h('button', { type: 'button', className: 'ghost', onclick: () => setDate(today(1)) }, 'امبارح')),
    c !== 'programmes' && h('label', { className: 'tick' }, h('input', { type: 'checkbox', checked: e.pinned, onchange: (x) => { e.pinned = x.target.checked; touch(); } }), c === 'news' ? 'ثبّته أول خبر في الصفحة' : 'ثبّته أول إصدار على الرف'));

  /* 2. The words, twice */
  const boxes = {};
  const wordsOf = (l) => {
    const w = e[l];
    const ar = l === 'ar';
    const dir = ar ? 'rtl' : 'ltr';
    const p = { dir, lang: l };
    const title = bind(() => w.title, (v) => { w.title = v; drawPreview(); }, 'input', p);
    const summary = bind(() => w.summary, (v) => (w.summary = v), 'textarea', { ...p, rows: 3 });
    const body = bind(() => w.body, (v) => (w.body = v), 'textarea', { ...p, rows: 9 });
    const points = bind(() => w.highlights.join('\n'), (v) => (w.highlights = v.split('\n').map((x) => x.trim()).filter(Boolean)), 'textarea', { ...p, rows: 3 });
    const short = bind(() => w.shortTitle, (v) => { w.shortTitle = v; drawPreview(); }, 'input', p);
    boxes[l] = { title, summary, body, points, short };
    const insert = (before, sample) => {
      const { selectionStart: a, selectionEnd: b, value } = body;
      const start = value.lastIndexOf('\n', a - 1) + 1;
      const chosen = value.slice(start, b) || sample;
      const gap = start > 0 && !value.slice(0, start).endsWith('\n\n') ? '\n' : '';
      body.setRangeText(gap + chosen.split('\n').map((x) => before + x).join('\n'), start, b, 'end');
      body.dispatchEvent(new Event('input'));
      body.focus();
    };
    const tools = h('div', { className: 'tools' },
      h('button', { type: 'button', className: 'ghost small', onclick: () => insert('## ', ar ? 'عنوان جانبي' : 'Heading') }, 'عنوان جانبي'),
      h('button', { type: 'button', className: 'ghost small', onclick: () => insert('- ', ar ? 'نقطة' : 'Point') }, 'قايمة نقط'),
      ar && Object.entries(templates[c]).map(([name, t]) => h('button', { type: 'button', className: 'ghost small', onclick: () => {
        if ((e.ar.body || e.en.body) && !confirm('القالب هياخد مكان التفاصيل المكتوبة. تكمّل؟')) return;
        for (const k of ['ar', 'en']) { boxes[k].body.value = t[k]; boxes[k].body.dispatchEvent(new Event('input')); }
      } }, `قالب: ${name}`)));
    return h('fieldset', {}, h('legend', {}, ar ? 'الكلام بالعربي' : 'الكلام بالإنجليزي'),
      !ar && translate(),
      field(`${l}.title`, ar ? 'العنوان' : 'العنوان بالإنجليزي', title, { max: L.title }),
      field(`${l}.summary`, ar ? 'مختصر' : 'المختصر بالإنجليزي', summary, { max: L.summary, min: L.summaryMin, hint: ar && 'سطر أو اتنين. دول اللي بيظهروا على الكارت وفي جوجل.' }),
      c === 'programmes' && field(`${l}.highlights`, ar ? 'نقط سريعة (اختياري)' : 'النقط بالإنجليزي', points, { hint: ar && `كل نقطة في سطر، لحد ${L.highlights}.` }),
      field(`${l}.body`, ar ? 'التفاصيل (اختياري)' : 'التفاصيل بالإنجليزي', body, { hint: ar && 'اكتب عادي. سيب سطر فاضي بين كل فقرة والتانية.' }),
      tools,
      c === 'publications' && field(`${l}.shortTitle`, ar ? 'عنوان قصير للغلاف (اختياري)' : 'عنوان الغلاف بالإنجليزي (اختياري)', short, { max: L.shortTitle, hint: ar && 'لو العنوان طويل على الغلاف المرسوم.' }));
  };

  /* The English half: a ready request for any AI tool, and a box that takes its answer apart. */
  function translate() {
    const answer = h('textarea', { rows: 4, 'aria-label': 'الصق الترجمة هنا', placeholder: 'الصق الرد كله هنا' });
    const copy = async () => {
      const a = e.ar;
      if (!a.title || !a.summary) return tell('اكتب العنوان والمختصر بالعربي الأول.', { bad: true });
      const text = `Translate this text of an Egyptian nonprofit (Zed Foundation, "مؤسسة زد") from Arabic into plain, warm British English for its website. Sentence case. Do not add, drop or guess any fact. Keep the same number of paragraphs, headings (##) and list items in the same order. Summary: at most ${L.summary} characters. Title: at most ${L.title}.
Answer with the text only, keeping these exact markers, each on its own line:

[TITLE]
${a.title}
[SUMMARY]
${a.summary}
${a.shortTitle ? `[COVER]\n${a.shortTitle}\n` : ''}${a.highlights.length ? `[POINTS]\n${a.highlights.join('\n')}\n` : ''}${a.body ? `[BODY]\n${a.body}\n` : ''}[END]`;
      try {
        await navigator.clipboard.writeText(text);
        tell('اتنسخ. الصقه في Claude أو ChatGPT، وهات الرد هنا.');
      } catch {
        answer.value = text; answer.select(); tell('انسخ النص من الخانة دي بنفسك.');
      }
    };
    const take = () => {
      const parts = {};
      const s = `${answer.value.replace(/\r/g, '').replace(/^\s*\**(\[(?:TITLE|SUMMARY|COVER|POINTS|BODY|END)\])\**[ \t]*/gm, '\n$1\n')}\n[END]`;
      for (const [, k, v] of s.matchAll(/\[(TITLE|SUMMARY|COVER|POINTS|BODY)\]\n([\s\S]*?)(?=\n\[(?:TITLE|SUMMARY|COVER|POINTS|BODY|END)\])/g)) parts[k] = v.trim();
      if (!parts.TITLE) return tell('مش لاقي الترجمة. الصق الرد كله زي ما هو، بالعلامات اللي زي [TITLE].', { bad: true });
      const b = boxes.en;
      for (const [k, box] of [['TITLE', b.title], ['SUMMARY', b.summary], ['COVER', b.short], ['POINTS', b.points], ['BODY', b.body]]) if (parts[k] !== undefined) { box.value = parts[k]; box.dispatchEvent(new Event('input')); }
      answer.value = '';
      tell('الترجمة اتحطت في أماكنها. راجعها قبل ما تنشر.');
    };
    return h('details', { open: !e.en.title }, h('summary', {}, 'مش عايز تترجم بنفسك؟'),
      h('p', { className: 'hint' }, 'الموقع بلغتين، فكل حاجة بتتنشر محتاجة إنجليزي. انسخ الطلب، والصقه في أي ذكاء اصطناعي، وبعدين الصق الرد هنا.'),
      h('div', { className: 'tools' }, h('button', { type: 'button', className: 'ghost', onclick: copy }, '1. انسخ طلب الترجمة'), h('button', { type: 'button', className: 'ghost', onclick: take }, '2. وزّع الرد على الخانات')), answer);
  }

  /* 3. Links */
  const linkList = h('div', {});
  const drawLinks = () => linkList.replaceChildren(...e.links.map((l, i) => {
    const kind = h('select', { value: l.kind, onchange: () => { l.kind = kind.value; l.chosen = true; touch(); } }, facts.linkKinds.map((k) => h('option', { value: k, selected: k === l.kind }, facts.words.links[k])));
    const url = bind(() => l.url, (v) => { l.url = v; if (!l.chosen && v.trim()) kind.value = l.kind = guess(v, c); }, 'input', { type: 'text', inputMode: 'url', dir: 'ltr', placeholder: 'https://' });
    const label = (k, text) => { const el = bind(() => e[k].labels[i] ?? '', (v) => (e[k].labels[i] = v), 'input', { maxLength: facts.limits.label, dir: k === 'ar' ? 'rtl' : 'ltr' }); return h('label', {}, text, el); };
    url.dataset.field = `links.${i}`;
    return h('div', { className: 'linkrow' }, h('label', {}, 'بيودّي على', kind), h('label', {}, 'الرابط', url),
      h('button', { type: 'button', className: 'ghost danger', 'aria-label': `شيل الرابط ${i + 1}`, onclick: () => { e.links.splice(i, 1); for (const k of ['ar', 'en']) { e[k].labels.length = Math.max(e[k].labels.length, i + 1); e[k].labels.splice(i, 1); } touch(); drawLinks(); } }, 'شيله'),
      h('details', { className: 'names' , open: Boolean(e.ar.labels[i]) }, h('summary', {}, 'اسم مختلف على الزرار (اختياري)'), h('div', { className: 'names' }, label('ar', 'بالعربي'), label('en', 'بالإنجليزي'))));
  }), h('button', { type: 'button', className: 'ghost', disabled: e.links.length >= facts.maxLinks, style: 'margin-top:.7rem', onclick: () => { e.links.push({ kind: c === 'publications' ? 'file' : 'photos', url: '' }); drawLinks(); linkList.querySelector('.linkrow:last-of-type input')?.focus(); } }, 'ضيف رابط'));
  if (e.slug) e.links.forEach((l) => (l.chosen = true));
  const links = h('fieldset', {}, h('legend', {}, 'الروابط'),
    h('p', { className: 'hint' }, c === 'publications' ? 'رابط الإصدار على جوجل درايف، والبوست، وأي رابط تاني. من غير رابط "افتح الملف" الموقع بيعرض "اطلب نسخة" بالإيميل.' : 'ألبوم الصور على جوجل درايف أو فيسبوك، والبوست، والفيديو. الصق الرابط والنوع هيتحدد لوحده.'),
    h('p', { className: 'hint' }, 'لو من جوجل درايف: من "مشاركة" اختار "أي شخص معه الرابط"، عشان الناس تقدر تفتحه.'), linkList);

  /* 4. The look */
  const preview = h('div', { className: 'cover' });
  const paintOf = () => e.coverPaint || facts.usual[e.category]?.paint || 'mint';
  const draw = (box, art, paint, title) => {
    const d = facts.covers[art][paint];
    box.innerHTML = `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${d.svg}</svg>`;
    box.append(h('b', { style: `color:${d.text}` }, title));
  };
  const small = {};
  function drawPreview() {
    if (c !== 'publications') return;
    const title = e.ar.shortTitle || e.ar.title || 'العنوان';
    if (e.cover) preview.replaceChildren(h('img', { src: e.cover, alt: '' }));
    else draw(preview, e.coverArt || facts.usual[e.category].art, paintOf(), title);
    for (const [art, box] of Object.entries(small)) draw(box, art, paintOf(), '');
  }
  const photo = h('div', { className: 'photo' });
  const drawPhoto = () => {
    const file = h('input', { type: 'file', accept: 'image/*', 'aria-label': 'اختار صورة', onchange: () => {
      if (!file.files[0]) return;
      if (consent.checked) tell('بنجهّز الصورة...', { stay: 0 });
      uploading = upload(file.files[0]).catch(oops);
    } });
    const consent = h('input', { type: 'checkbox', id: 'consent' });
    photo.replaceChildren(...(e.cover
      ? [h('img', { src: e.cover, alt: '' }), h('button', { type: 'button', className: 'ghost danger', onclick: () => { e.cover = ''; touch(); drawPhoto(); drawPreview(); } }, 'شيل الصورة'),
         field('ar.alt', 'الصورة فيها إيه؟ (بالعربي، للي مش بيشوف)', bind(() => e.ar.alt, (v) => (e.ar.alt = v))), field('en.alt', 'وبالإنجليزي', bind(() => e.en.alt, (v) => (e.en.alt = v), 'input', { dir: 'ltr' }))]
      : [h('label', { className: 'tick' }, consent, 'الصورة بتاعتنا، ولو فيها ناس معانا موافقتهم المكتوبة'), file]));
  };
  /** Saving waits for it. */
  let uploading;
  /** Made small here, so that one picture never makes the site heavy. */
  async function upload(file) {
    const input = photo.querySelector('input[type=file]');
    if (!photo.querySelector('#consent').checked) { input.value = ''; return tell('علّم على سطر الموافقة الأول.', { bad: true }); }
    let bmp;
    try { bmp = await createImageBitmap(file); } catch { input.value = ''; return tell('الملف ده مش صورة نعرف نقراها. جرّب JPG أو PNG.', { bad: true }); }
    const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    const canvas = h('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((done) => canvas.toBlob(done, 'image/webp', 0.8));
    const { src } = await api('picture', blob, true);
    // The form was left while the picture was on its way.
    if (current !== e || !photo.isConnected) return;
    e.cover = src;
    touch(); drawPhoto(); drawPreview();
    tell('الصورة جاهزة.');
  }
  drawPhoto();
  const look = c === 'publications'
    ? h('fieldset', {}, h('legend', {}, 'شكل الغلاف'), h('div', { className: 'coverbox' }, preview, h('div', {},
        h('p', { className: 'hint' }, 'لو مفيش صورة للإصدار، اختار رسمة ولون، أو سيبها على "الموقع يختار".'),
        h('div', { className: 'covers', role: 'radiogroup', 'aria-label': 'رسمة الغلاف' },
          Object.keys(facts.covers).map((art) => h('label', {}, h('input', { type: 'radio', name: 'art', value: art, checked: e.coverArt === art, onchange: () => { e.coverArt = art; e.coverPaint ||= paintOf(); syncPaint(); touch(); drawPreview(); } }), (small[art] = h('span', { className: 'cover' })), ARTS[art] ?? art))),
        h('div', { className: 'field' }, h('span', { className: 'label' }, 'اللون'), chips('paint', facts.paints.map((p) => [p, PAINTS[p][0], h('i', { style: `background:${PAINTS[p][1]}` })]), e.coverPaint, (v) => { e.coverPaint = v; e.coverArt ||= facts.usual[e.category].art; syncPaint(); drawPreview(); })),
        h('button', { type: 'button', className: 'ghost', style: 'margin-top:.8rem', onclick: () => { e.coverArt = e.coverPaint = ''; syncPaint(); touch(); drawPreview(); } }, 'الموقع يختار'),
        h('details', { open: Boolean(e.cover), style: 'margin-top:.8rem' }, h('summary', {}, 'عندي صورة للغلاف'), photo))),
        field('source', 'المصدر الأصلي (اختياري)', bind(() => e.source, (v) => (e.source = v)), { hint: 'اسم التقرير أو رابطه، لو الإصدار قراءة في تقرير.' }))
    : h('fieldset', {}, h('legend', {}, 'صورة (اختياري)'), h('p', { className: 'hint' }, c === 'news' ? 'من غير صورة الموقع بيرسم صورة تناسب نوع الخبر. الألبوم الكامل حطه في الروابط.' : 'صورة واحدة بس. الألبوم الكامل حطه في الروابط.'), photo);
  const syncPaint = () => {
    look.querySelectorAll('input[name=paint]').forEach((r) => (r.checked = r.value === e.coverPaint));
    look.querySelectorAll('input[name=art]').forEach((r) => (r.checked = r.value === e.coverArt));
  };

  /* 5. Save */
  let busy = false;
  const save = async (status) => {
    if (busy) return;
    busy = true;
    foot.querySelectorAll('button').forEach((b) => (b.disabled = true));
    try {
      await uploading;
      const { slug } = await api('save', { collection: c, slug: e.slug, entry: { ...e, status } });
      dirty = false;
      await showList();
      if (status === 'published') tell(online?.ready ? 'اتنشر على الموقع. عشان الناس تشوفه، دوس "ارفع على الإنترنت" فوق.' : 'اتنشر على الموقع.', { stay: 20000, extra: [h('a', { href: pageOf(c, slug), target: '_blank', rel: 'noopener' }, 'شوفه بالعربي'), h('a', { href: pageOf(c, slug, 'en'), target: '_blank', rel: 'noopener' }, 'وبالإنجليزي')] });
      else tell('اتحفظ كمسودة. مش ظاهر على الموقع.');
    } catch (x) {
      if (x.problems) showProblems(x.problems); else oops(x);
    } finally {
      busy = false;
      foot.querySelectorAll('button').forEach((b) => (b.disabled = false));
    }
  };
  const foot = h('div', { className: 'foot' },
    h('button', { type: 'button', className: 'main', onclick: () => save('published') }, e.slug && e.status === 'published' ? 'احفظ التعديل' : 'انشر على الموقع'),
    h('button', { type: 'button', className: 'ghost', onclick: () => save('draft') }, e.slug && e.status === 'published' ? 'اخفيه واحفظه مسودة' : 'احفظ مسودة'),
    h('span', { className: 'grow' }),
    h('button', { type: 'button', className: 'ghost', onclick: () => leave() && showList().catch(oops) }, 'رجوع'));
  const form = h('form', { noValidate: true, onsubmit: (x) => x.preventDefault() }, basics, h('div', { className: 'two' }, wordsOf('ar'), wordsOf('en')), links, look, foot);
  drawLinks();
  drawPreview();
  main.replaceChildren(h('div', { className: 'head' }, h('h1', {}, e.slug ? 'تعديل' : ADD[c])), form);
  dirty = Boolean(from && !from.slug);
  scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
/** Every problem is written under its own field, and the first one gets the cursor. */
function showProblems(problems) {
  main.querySelectorAll('.error').forEach((x) => x.remove());
  main.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
  let first;
  const loose = [];
  problems.forEach((p, i) => {
    const el = [...main.querySelectorAll('[data-field]')].find((x) => x.dataset.field === p.field);
    if (!el) return loose.push(p.text);
    const note = h('p', { className: 'error', id: `error-${i}` }, p.text);
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', note.id);
    el.after(note);
    first ??= el;
  });
  tell(loose.length ? loose.join(' ') : `فيه ${problems.length === 1 ? 'حاجة' : `${problems.length} حاجات`} محتاجة تتظبط قبل الحفظ. مكتوبة بالأحمر تحت كل خانة.`, { bad: true });
  first?.scrollIntoView({ block: 'center' });
  (first?.matches('input,textarea,select') ? first : first?.querySelector('input'))?.focus({ preventScroll: true });
}

/* ---- Online ---- */

let online;
const onlineButton = document.getElementById('online');
/** The button is there when a repository is, and can be pressed when something here is newer. */
async function drawOnline() {
  if (onlineButton.dataset.busy) return;
  online = await api('online').catch(() => undefined);
  onlineButton.hidden = !online?.ready;
  if (online?.sending.running) return followOnline();
  onlineButton.disabled = !online?.waiting;
  onlineButton.textContent = online?.waiting ? 'ارفع على الإنترنت' : 'كله مرفوع';
}
const STEPS = { check: 'بنفحص...', send: 'بنرفع...', build: 'الموقع بيتحدّث... (دقيقتين)' };
async function followOnline() {
  onlineButton.dataset.busy = '1';
  onlineButton.disabled = true;
  try {
    let s;
    do {
      onlineButton.textContent = STEPS[s?.step] ?? 'ثانية...';
      await new Promise((d) => setTimeout(d, 1500));
      s = await api('sending');
    } while (s.running);
    const link = h('a', { href: `${online.site}/ar/`, target: '_blank', rel: 'noopener' }, 'افتح الموقع على الإنترنت');
    if (s.ok) tell(s.text === 'done' ? 'التعديلات بقت على الإنترنت. لو شايف القديم، اعمل تحديث للصفحة.' : 'اترفع. هيظهر للناس خلال دقايق.', { stay: 30000, extra: [link] });
    else tell('الرفع وقف، والموقع اللي على الإنترنت زي ما هو:', { bad: true, stay: 0, extra: [h('pre', { dir: 'auto' }, s.text), h('button', { type: 'button', onclick: () => says.replaceChildren() }, 'اقفل')] });
  } catch (e) { oops(e); }
  delete onlineButton.dataset.busy;
  await drawOnline();
}
onlineButton.addEventListener('click', async () => {
  if (!leave() || !confirm('كل المنشور هنا هيبقى ظاهر للناس على الإنترنت. المسودات مش هتترفع. تكمّل؟')) return;
  await api('online', {}).then(followOnline).catch(oops);
});

/* ---- The check ---- */

document.getElementById('check').addEventListener('click', async (ev) => {
  const button = ev.currentTarget;
  button.disabled = true;
  button.textContent = 'بنفحص...';
  try {
    await api('check', {});
    let r;
    do { await new Promise((d) => setTimeout(d, 1200)); r = await api('check'); } while (r.running);
    if (r.ok) tell('الموقع سليم: الصفحات والروابط واللغتين تمام، ونسخة النشر جاهزة في فولدر dist.');
    else tell('الفحص لقى مشكلة. ابعت الكلام ده للي بيساعدك في الموقع:', { bad: true, stay: 0, extra: [h('pre', {}, r.text), h('button', { type: 'button', onclick: () => says.replaceChildren() }, 'اقفل')] });
  } catch (e) { oops(e); }
  button.disabled = false;
  button.textContent = 'افحص الموقع';
});

try {
  facts = await api('facts');
  document.getElementById('site').href = `${facts.site}/ar/`;
  await showList();
} catch (e) { oops(e); }
