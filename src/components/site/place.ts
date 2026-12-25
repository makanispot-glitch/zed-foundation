/**
 * Keeps the reader's place when the page changes language. Lines are longer in one language,
 * so the same pixel is another paragraph: remember the section, and the place inside it.
 * The other half is `settle`, printed at the end of the page by Footer.astro, before the first paint.
 */
export interface Place {
  to: string;
  /** Section by id, or by its order in the page. */
  id: string;
  at: number;
  /** `share` of a tall scene, `line` where the reading line crosses a section, `head` pixels from a heading. */
  how: 'top' | 'end' | 'share' | 'line' | 'head';
  value: number;
  heading?: number;
  bar: boolean;
  key: boolean;
}

export function hold({ bar, key }: { bar: boolean; key: boolean }) {
  const plate = document.querySelector<HTMLAnchorElement>('[data-lang]');
  if (!plate) return;
  const vh = innerHeight;
  const line = vh * 0.4;
  const max = document.documentElement.scrollHeight - vh;
  const all = [...document.querySelectorAll<HTMLElement>('main > :not(script, style, link), body > footer')];
  const above = <T extends Element>(list: T[]) => list.findLastIndex((el) => el.getBoundingClientRect().top <= line);
  const at = Math.max(above(all), 0);
  const part = all[at];
  // Take along what the address says, such as a chosen filter.
  const to = new URL(plate.href);
  to.search = location.search;
  plate.href = to.href;
  const place: Place = { to: to.pathname, id: part?.id ?? '', at, how: 'top', value: 0, bar, key };
  if (part && scrollY > 4) {
    const box = part.getBoundingClientRect();
    const scene = [...part.querySelectorAll(':scope > *, :scope > * > *')].some((el) => getComputedStyle(el).position === 'sticky');
    const heads = [...part.querySelectorAll('h1, h2, h3')];
    const h = above(heads);
    const top = heads[h]?.getBoundingClientRect().top ?? -Infinity;
    if (scrollY > max - 4) place.how = 'end';
    else if (scene && box.height > vh * 1.2) Object.assign(place, { how: 'share', value: -box.top / (box.height - vh) });
    else if (top > vh * -0.4) Object.assign(place, { how: 'head', heading: h, value: top });
    else Object.assign(place, { how: 'line', value: (line - box.top) / box.height });
  }
  try {
    sessionStorage.setItem('zed-place', JSON.stringify(place));
  } catch {
    // Storage is blocked: the other page simply opens at its top.
  }
}

/** Runs as plain text in the page, so it can use nothing from outside itself. */
export const settle = `(() => {
  let p;
  try {
    p = JSON.parse(sessionStorage.getItem('zed-place'));
    sessionStorage.removeItem('zed-place');
  } catch {}
  const root = document.documentElement;
  if (!p || p.to !== location.pathname) return void delete root.dataset.wait;
  const go = () => {
    const vh = innerHeight;
    const all = document.querySelectorAll('main > :not(script, style, link), body > footer');
    const part = (p.id && document.getElementById(p.id)) || all[p.at];
    if (!part) return 0;
    const top = (el) => el.getBoundingClientRect().top + scrollY;
    const h = part.getBoundingClientRect().height;
    let y = 0;
    if (p.how === 'end') y = root.scrollHeight - vh;
    if (p.how === 'share') y = top(part) + p.value * (h - vh);
    if (p.how === 'line') y = top(part) + p.value * h - vh * 0.4;
    if (p.how === 'head') {
      const el = part.querySelectorAll('h1, h2, h3')[p.heading];
      y = el ? top(el) - p.value : top(part);
    }
    scrollTo({ top: y, behavior: 'instant' });
    return scrollY;
  };
  if (p.bar) root.dataset.bar = '1';
  const y = go();
  delete root.dataset.wait;
  // Letters may arrive after the first paint and move the lines. Correct it, unless the reader has moved on.
  document.fonts.ready.then(() => requestAnimationFrame(() => { if (Math.abs(scrollY - y) < 3 && p.how !== 'top') go(); }));
  if (p.key) document.querySelector('[data-lang]')?.focus({ preventScroll: true });
})()`;
