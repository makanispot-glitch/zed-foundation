/**
 * Puts a copy of the project on GitHub, where a workflow builds the site and shows it.
 * `npm run publish:site`, or the button in the dashboard.
 *
 * The repository is public, so the copy has a history of its own and only what is listed here goes in it.
 * Drafts and their pictures stay on the computer, and so does everything in PRIVATE.
 * The files, branches and staged changes of this folder are not touched.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STOLEN } from '../src/lib/content/options.ts';

const root = resolve(import.meta.dirname, '..');
const PUBLIC = ['.github', '.env.example', '.gitattributes', '.gitignore', 'AGENTS.md', 'CLAUDE.md', 'README.md', 'admin', 'admin.cmd', 'astro.config.mjs', 'design-system', 'docs', 'package-lock.json', 'package.json', 'public', 'scripts', 'src', 'tsconfig.json', 'wrangler.jsonc'];
/** Photos of people whose consent is not confirmed, and notes meant for the foundation only. */
const PRIVATE = ['docs/source-content', 'docs/content-audit.md', 'docs/missing-content.md'];
const LAST = 'refs/zed/published';

const git = (args, env = {}) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...env } }).trim();
const maybe = (args) => { try { return git(args); } catch { return ''; } };

/** Where the repository and the site are, read from the remote `origin`. */
export function place() {
  const [, owner, repo] = maybe(['config', '--get', 'remote.origin.url']).match(/github\.com[/:]([\w-]+)\/([\w.-]+?)(?:\.git)?$/) ?? [];
  if (!owner) return undefined;
  const host = `${owner.toLowerCase()}.github.io`;
  return { owner, repo, code: `https://github.com/${owner}/${repo}`, site: repo.toLowerCase() === host ? `https://${host}` : `https://${host}/${repo}` };
}

/** Entries that are not finished, and pictures that only they show. */
function unfinished() {
  const out = [];
  const shown = [];
  const content = join(root, 'src/content');
  for (const f of readdirSync(content, { recursive: true }).map((x) => String(x).replaceAll('\\', '/'))) {
    if (!/\.(md|json)$/.test(f)) continue;
    const text = readFileSync(join(content, f), 'utf8');
    const front = text.split(/^---\s*$/m)[1] ?? '';
    if (f.endsWith('.md') && !/^status:\s*["']?published["']?\s*$/m.test(front)) out.push(`src/content/${f}`);
    else shown.push(text);
  }
  const all = shown.join('\n');
  const media = join(root, 'public/media');
  if (existsSync(media)) for (const f of readdirSync(media)) if (!all.includes(`/media/${f}`)) out.push(`public/media/${f}`);
  return out;
}

/** The public copy as a git tree. It is made in an index of its own. */
function tree() {
  const dir = mkdtempSync(join(tmpdir(), 'zed-'));
  const env = { GIT_INDEX_FILE: join(dir, 'index') };
  try {
    git(['-c', 'core.safecrlf=false', 'add', '--', ...PUBLIC.filter((p) => existsSync(join(root, p)))], env);
    git(['rm', '-r', '-q', '--cached', '--ignore-unmatch', '--', ...PRIVATE, ...unfinished()], env);
    return git(['write-tree'], env);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** What the dashboard shows: is there a repository, and is there anything new for it? */
export function state() {
  const to = place();
  if (!to) return { ready: false };
  const last = maybe(['rev-parse', '-q', '--verify', LAST]);
  return { ready: true, ...to, last, waiting: !last || git(['rev-parse', `${last}^{tree}`]) !== tree() };
}

export class Stop extends Error {}

/** Sends the copy. Returns the new commit, or nothing when all of it is there already. */
export function publish(message = 'Update the site') {
  const to = place();
  if (!to) throw new Stop('لسه مفيش ريبو على GitHub مربوط بالفولدر ده.');
  const next = tree();
  let found = '';
  try { found = git(['grep', '-l', '-i', STOLEN, next]); } catch { /* git answers 1 when it finds nothing. */ }
  if (found) throw new Stop(`عنوان الموقع القديم المسروق مكتوب في ملف: ${found.split('\n')[0].split(':').pop()}`);
  let head;
  try {
    head = git(['ls-remote', 'origin', 'refs/heads/main']).split(/\s/)[0];
  } catch {
    throw new Stop('مش عارف أوصل لـ GitHub. اتأكد من الإنترنت ومن تسجيل الدخول.');
  }
  const last = maybe(['rev-parse', '-q', '--verify', LAST]);
  // Somebody changed the files on GitHub itself, or from another computer. Their work must not be lost.
  if (head && head !== last) throw new Stop('الملفات اللي على GitHub اتغيرت من مكان تاني، فوقفت عشان محدش يضيع شغله. ابعت الرسالة دي للي بيساعدك.');
  if (head && git(['rev-parse', `${head}^{tree}`]) === next) return undefined;
  const who = { NAME: 'Zed Foundation', EMAIL: `${to.owner}@users.noreply.github.com` };
  const env = Object.fromEntries(['AUTHOR', 'COMMITTER'].flatMap((r) => Object.entries(who).map(([k, v]) => [`GIT_${r}_${k}`, v])));
  const commit = git(['commit-tree', next, ...(head ? ['-p', head] : []), '-m', message], env);
  try {
    git(['push', 'origin', `${commit}:refs/heads/main`]);
  } catch (e) {
    throw new Stop(`GitHub مقبلش الرفع. اتأكد إنك مسجّل دخول بالحساب ${to.owner}.\n${String(e.stderr ?? '').trim().slice(-600)}`);
  }
  git(['update-ref', LAST, commit]);
  return commit;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv[2] === '--list') console.log(git(['ls-tree', '-r', '--name-only', tree()]));
    else {
      const commit = publish(process.argv[2]);
      console.log(commit ? `Sent. The site changes in about two minutes: ${place().site}/` : 'Nothing new to send.');
    }
  } catch (e) {
    console.error(e instanceof Stop ? e.message : e);
    process.exit(1);
  }
}
