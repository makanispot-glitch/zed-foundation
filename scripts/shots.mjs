/**
 * Fast visual check against a running dev or preview server.
 * Usage: node scripts/shots.mjs <path, no leading slash> <outDir> [--stops=0,0.5,1] [--modes=mobile,desktop,reduced,nojs] [--wait=1600]
 * Stops are fractions of the scrollable height. A stop like "600px" is absolute.
 * Prints horizontal overflow and console errors, and exits with 1 if there are any.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const [path = '', out = 'test-results/shots', ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((r) => r.replace(/^--/, '').split('=')));
const base = process.env.BASE_URL ?? 'http://localhost:4321';
const stops = (opt.stops ?? '0,0.33,0.66,1').split(',');
const wait = Number(opt.wait ?? 1600);
const MODES = {
  mobile: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  tablet: { viewport: { width: 768, height: 1024 } },
  laptop: { viewport: { width: 1024, height: 700 } },
  desktop: { viewport: { width: 1440, height: 860 } },
  wide: { viewport: { width: 1920, height: 1000 } },
  reduced: { viewport: { width: 1440, height: 860 }, reducedMotion: 'reduce' },
  'reduced-mobile': { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, reducedMotion: 'reduce' },
  nojs: { viewport: { width: 1440, height: 860 }, javaScriptEnabled: false },
  'nojs-mobile': { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, javaScriptEnabled: false },
};
const modes = (opt.modes ?? 'mobile,desktop').split(',');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
let bad = false;
await Promise.all(
  modes.map(async (m) => {
    const ctx = await browser.newContext(MODES[m]);
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (c) => c.type() === 'error' && errors.push(c.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(new URL(path.replace(/^\/+/, ''), base + '/').href, { waitUntil: 'load' });
    await page.waitForTimeout(wait);
    if (m.startsWith('nojs')) {
      await page.screenshot({ path: `${out}/${m}-full.png`, fullPage: true });
    } else {
      const size = await page.evaluate(() => ({
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        max: document.documentElement.scrollHeight - innerHeight,
      }));
      let y = 0;
      for (const [i, s] of stops.entries()) {
        const to = s.endsWith('px') ? parseFloat(s) : Math.round(size.max * Number(s));
        // Step the scroll so scroll-linked scenes pass through their middle states.
        for (let k = 1; k <= 6; k++) {
          await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y + ((to - y) * k) / 6);
          await page.waitForTimeout(40);
        }
        y = to;
        await page.waitForTimeout(i ? 900 : 100);
        await page.screenshot({ path: `${out}/${m}-${i}.png` });
      }
      if (size.over > 0) { bad = true; console.log(`${m}: horizontal overflow ${size.over}px`); }
      console.log(`${m}: scroll height ${size.max}px, ${errors.length} errors`);
    }
    if (errors.length) { bad = true; errors.slice(0, 5).forEach((e) => console.log(`  ${m}: ${e}`)); }
    await ctx.close();
  }),
);
await browser.close();
process.exit(bad ? 1 : 0);
