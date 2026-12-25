/**
 * The dashboard: `npm run admin`, or a double click on admin.cmd.
 * It opens the form at http://localhost:4330 and runs the site beside it, so that a saved entry can be seen at once.
 * It listens to this computer only, and it writes files of this project only. Nothing here is part of the public site.
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createServer as probe } from 'node:net';
import { join, resolve } from 'node:path';
import { drawCover, usualCover } from '../src/components/art/covers/standard.ts';
import { ui } from '../src/i18n/ui.ts';
import * as options from '../src/lib/content/options.ts';
import { state as onlineState } from '../scripts/publish.mjs';
import * as store from './store.mjs';

const root = resolve(import.meta.dirname, '..');
const port = Number(process.env.ADMIN_PORT ?? 4330);
const freeOn = (p, host) =>
  new Promise((done) => {
    const s = probe().once('error', (e) => done(e.code !== 'EADDRINUSE' && e.code !== 'EACCES')).once('listening', () => s.close(() => done(true)));
    s.listen(p, host);
  });
/** `localhost` is two addresses. */
const free = async (p) => (await freeOn(p, '127.0.0.1')) && (await freeOn(p, '::1'));
if (!(await free(port))) {
  console.log(`لوحة التحكم شغّالة بالفعل: http://localhost:${port}`);
  if (process.argv.includes('--open')) open(`http://localhost:${port}`);
  setTimeout(() => process.exit(0), 500);
  await new Promise(() => {});
}
let sitePort = Number(process.env.SITE_PORT ?? 4340);
while (!(await free(sitePort))) sitePort++;
const env = { ...process.env, SAMPLES: '0' };
const astro = join(root, 'node_modules/astro/bin/astro.mjs');

store.tidy();

/* The site beside the form. */
let siteUrl = `http://localhost:${sitePort}`;
const site = spawn(process.execPath, [astro, 'dev', '--port', String(sitePort)], { cwd: root, env, stdio: ['ignore', 'ignore', 'pipe'] });
let siteSays = '';
site.stderr.setEncoding('utf8').on('data', (d) => (siteSays = (siteSays + d).slice(-4000)));
site.on('exit', (code) => {
  // Astro runs one site for each project. When `npm run dev` is open already, that one will do.
  const other = siteSays.match(/already running[\s\S]*?(http:\/\/[\w.:[\]]+)/)?.[1];
  if (other) {
    siteUrl = other;
    console.log(`  الموقع شغّال من قبل كده على ${other}/ar/`);
  } else if (code) console.log(`${siteSays}\nالموقع وقف. اقفل الشباك ده وافتح لوحة التحكم تاني.`);
});
const quit = () => {
  site.kill();
  process.exit(0);
};
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(s, quit);
process.on('exit', () => site.kill());

/* The whole check of the site: the same steps as `npm run build` after the types. */
let check = { running: false, ok: undefined, at: '', text: '' };
async function runCheck() {
  if (check.running) return;
  check = { running: true, ok: undefined, at: '', text: '' };
  let text = '';
  let ok = true;
  for (const args of [[astro, 'build'], ['scripts/postbuild.mjs'], ['scripts/verify.mjs']]) {
    const code = await new Promise((done) => {
      const p = spawn(process.execPath, args, { cwd: root, env });
      for (const out of [p.stdout, p.stderr]) out.setEncoding('utf8').on('data', (d) => (text += d));
      p.on('close', done).on('error', () => done(1));
    });
    if (code) { ok = false; break; }
  }
  check = { running: false, ok, at: new Date().toISOString(), text: text.replace(/\u001b\[[0-9;]*m/g, '').slice(-3000) };
}

/* Sending it online: the check first, then the copy to GitHub, then waiting until the site there is new. */
let sending = { running: false, step: '', ok: undefined, text: '' };
const run = (args) =>
  new Promise((done) => {
    let text = '';
    const p = spawn(process.execPath, args, { cwd: root, env });
    for (const out of [p.stdout, p.stderr]) out.setEncoding('utf8').on('data', (d) => (text += d));
    p.on('close', (code) => done({ code, text })).on('error', (e) => done({ code: 1, text: e.message }));
  });
async function send() {
  if (sending.running || check.running) return;
  const say = (step) => (sending = { running: true, step, ok: undefined, text: '' });
  const end = (ok, text) => (sending = { running: false, step: '', ok, text });
  try {
    say('check');
    await runCheck();
    if (!check.ok) return end(false, check.text);
    say('send');
    const sent = await run(['scripts/publish.mjs']);
    if (sent.code) return end(false, sent.text.slice(-1500));
    say('build');
    const { owner, repo, last } = onlineState();
    // GitHub tells anyone how the work on a public repository is going, up to 60 times an hour.
    for (const until = Date.now() + 8 * 60_000; Date.now() < until; ) {
      await new Promise((r) => setTimeout(r, 12_000));
      const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/actions/runs?head_sha=${last}&per_page=1`, { headers: { 'User-Agent': 'site-dashboard' } }).catch(() => undefined);
      if (res && !res.ok) break;
      // An answer can come empty: ask again the next time.
      const job = (await res?.json().catch(() => undefined))?.workflow_runs?.[0];
      if (job?.status === 'completed') return end(job.conclusion === 'success', job.conclusion === 'success' ? 'done' : `GitHub: ${job.conclusion}\n${job.html_url}`);
    }
    end(true, 'sent');
  } catch (e) {
    end(false, String(e.message ?? e));
  }
}

/* What the form needs to know once. */
const covers = Object.fromEntries(options.COVER_ARTS.map((art) => [art, Object.fromEntries(options.COVER_PAINTS.map((paint) => [paint, drawCover({ art, paint }, true)]))]));
const usual = Object.fromEntries(options.PUBLICATION_KINDS.map((k) => [k, usualCover(k, 0)]));
const { categories, states, links } = ui.ar;
const facts = { covers, usual, words: { categories, states, links }, kinds: Object.fromEntries(Object.entries(store.COLLECTIONS).map(([k, c]) => [k, c.kinds])), linkKinds: options.LINK_KINDS, states: options.STATES, paints: options.COVER_PAINTS, limits: options.LIMITS, maxLinks: options.MAX_LINKS, paths: Object.fromEntries(Object.entries(store.COLLECTIONS).map(([k, c]) => [k, c.path])) };

const FILES = {
  '/': ['ui/index.html', 'text/html; charset=utf-8'],
  '/app.js': ['ui/app.js', 'text/javascript; charset=utf-8'],
  '/templates.js': ['ui/templates.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['ui/style.css', 'text/css; charset=utf-8'],
  '/favicon.svg': ['../public/favicon.svg', 'image/svg+xml'],
  '/sign.woff2': ['../node_modules/@fontsource/lalezar/files/lalezar-arabic-400-normal.woff2', 'font/woff2'],
  '/text.woff2': ['../node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2', 'font/woff2'],
};
const HOSTS = new Set([`localhost:${port}`, `127.0.0.1:${port}`]);
const LIMIT = 6 * 1024 * 1024;
async function read(req) {
  const parts = [];
  let size = 0;
  for await (const p of req) {
    size += p.length;
    if (size > LIMIT) throw new store.Problem([{ field: '', text: 'الملف كبير قوي.' }], 413);
    parts.push(p);
  }
  return Buffer.concat(parts);
}
const json = async (req) => {
  try { return JSON.parse((await read(req)).toString('utf8')); } catch (e) {
    if (e instanceof store.Problem) throw e;
    throw new store.Problem([{ field: '', text: 'الطلب مش مفهوم' }], 400);
  }
};
/** One write at a time: a double click must not make two entries. */
let last = Promise.resolve();
const inTurn = (work) => (last = last.then(work, work));

const routes = {
  'GET /api/facts': () => ({ ...facts, site: siteUrl }),
  'GET /api/list': () => Object.fromEntries(Object.keys(store.COLLECTIONS).map((c) => [c, store.list(c)])),
  'GET /api/site': () => ({ site: siteUrl }),
  'GET /api/online': () => ({ ...onlineState(), sending }),
  'GET /api/sending': () => sending,
  'POST /api/online': () => (void send(), { running: true }),
  'GET /api/check': () => check,
  'POST /api/check': () => (void runCheck(), { running: true }),
  'POST /api/save': async (req) => { const { collection, slug, entry } = await json(req); return inTurn(() => ({ slug: store.save(collection, entry ?? {}, slug) })); },
  'POST /api/status': async (req) => { const { collection, slug, status } = await json(req); return inTurn(() => ({ slug: store.setStatus(collection, slug, status) })); },
  'POST /api/remove': async (req) => { const { collection, slug } = await json(req); return inTurn(() => ({ undo: store.remove(collection, slug) })); },
  'POST /api/restore': async (req) => { const { id } = await json(req); return inTurn(() => store.restore(id)); },
  'POST /api/picture': async (req) => ({ src: store.addPicture(await read(req)) }),
};

createServer(async (req, res) => {
  const send = (status, type, body) => {
    res.writeHead(status, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    });
    res.end(body);
  };
  const answer = (status, data) => send(status, 'application/json; charset=utf-8', JSON.stringify(data));
  try {
    // Another web page open in the browser must not reach this server, by its own name or by ours.
    if (!HOSTS.has(req.headers.host ?? '')) return answer(403, { problems: [{ field: '', text: 'Not allowed' }] });
    if (req.method !== 'GET' && (req.headers['x-zed'] !== '1' || !HOSTS.has((req.headers.origin ?? '').replace('http://', '')))) return answer(403, { problems: [{ field: '', text: 'Not allowed' }] });
    const { pathname } = new URL(req.url ?? '/', 'http://x');
    const route = routes[`${req.method} ${pathname}`];
    if (route) return answer(200, await route(req));
    if (req.method === 'GET' && FILES[pathname]) return send(200, FILES[pathname][1], readFileSync(join(import.meta.dirname, FILES[pathname][0])));
    const picture = req.method === 'GET' && pathname.startsWith('/media/') && store.pictureFile(pathname.slice(7));
    if (picture) return send(200, 'image/webp', readFileSync(picture));
    return answer(404, { problems: [{ field: '', text: 'مش موجود' }] });
  } catch (e) {
    if (e instanceof store.Problem) return answer(e.status, { problems: e.list });
    console.error(e);
    return answer(500, { problems: [{ field: '', text: `حصلت مشكلة: ${e.message}` }] });
  }
}).listen(port, '127.0.0.1', async () => {
  // The form opens when the site answers, so that no link in it is dead.
  for (const end = Date.now() + 25_000; Date.now() < end && !(await fetch(`${siteUrl}/ar/`).then((r) => r.ok, () => false)); ) await new Promise((r) => setTimeout(r, 300));
  console.log(`\n  لوحة التحكم:  http://localhost:${port}\n  الموقع:       ${siteUrl}/ar/\n\n  سيب الشباك ده مفتوح طول ما إنت شغّال. لما تخلص اقفله.\n`);
  if (process.argv.includes('--open')) open(`http://localhost:${port}`);
});

function open(url) {
  const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}
