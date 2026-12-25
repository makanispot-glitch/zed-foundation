/** Draws the share images from the live hero: `npm run og` while the dev or preview server runs. */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const base = process.env.BASE_URL ?? 'http://localhost:4321';
mkdirSync('public/og', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
await Promise.all(
  ['ar', 'en'].map(async (l) => {
    // Reduced motion gives the finished shop, with the shutter up.
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
    await page.goto(`${base}/${l}/`, { waitUntil: 'load' });
    // A share image is a picture, so leave out everything that looks clickable.
    await page.addStyleTag({ content: 'header nav, header .help, header details, header .brand ~ a, .hero .actions, .hero .news { visibility: hidden !important } .hero .pitch { margin-block-start: 1rem !important }' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `public/og/${l}.png` });
  }),
);
await browser.close();
