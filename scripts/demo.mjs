/**
 * The site with its sample stories, for looking at only. Builds into .demo/ and serves it on port 4322.
 * `npm run demo`, `npm run demo -- build` or `npm run demo -- serve`
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

process.env.SAMPLES = '1';
process.env.DIST = '.demo';
const only = process.argv[2];
const root = fileURLToPath(new URL('..', import.meta.url));
const run = (...args) => {
  const { status } = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (status) process.exit(status);
};
if (only !== 'serve') {
  run('node_modules/astro/bin/astro.mjs', 'build');
  run('scripts/postbuild.mjs');
  run('scripts/verify.mjs');
}
if (only !== 'build') await import('./serve.mjs');
