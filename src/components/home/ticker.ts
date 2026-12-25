/**
 * Runs the headlines of the lit board. One animation moves one layer, off the main thread.
 * Copies of the row lie on both sides of the real one, so the real one can be under any point of the board:
 * whatever the reader points at or tabs to is always a real link, and the picture stays the same.
 */
import { all, flow, pick, scene, ScrollTrigger } from '~/scripts/motion';

const SPEED = 55; // px a second
const START = 1800; // the first headline stands still until the shop is open

scene('[data-ticker]', (root) => {
  const hero = root.closest<HTMLElement>('[data-hero]');
  const stage = pick('[data-stage]', hero ?? document);
  const label = pick('[data-label]', root);
  const screen = pick('[data-screen]', root);
  const track = pick('[data-track]', root);
  const row = pick('[data-run]', root);
  const button = pick<HTMLButtonElement>('[data-switch]', root);
  if (!hero || !stage || !label || !screen || !track || !row || !button) return undefined;

  const run = track.animate([{ transform: 'none' }, { transform: `translateX(${flow() * 100}%)` }], { duration: 60000, iterations: Infinity });
  run.pause();
  track.style.willChange = 'transform';

  /** Everything that wants the strip to stand still at this moment. */
  const holds = new Set<string>(['start']);
  const hold = (why: string, on: boolean) => {
    if (on) holds.add(why);
    else holds.delete(why);
    if (holds.size) return run.pause();
    track.style.translate = '';
    run.play();
  };

  let long = 1; // one row
  let wide = 1; // the board
  const lay = () => {
    if (!row.offsetWidth) return;
    const done = passed() / long;
    long = row.offsetWidth;
    wide = screen.clientWidth;
    const duration = (long / SPEED) * 1000;
    run.effect?.updateTiming({ duration });
    run.currentTime = done * duration;
    const side = Math.ceil(wide / long);
    const copies = all('ul[inert]', track);
    if (copies.length === side * 2) return;
    copies.forEach((c) => c.remove());
    for (let n = -side; n <= side; n++) {
      if (!n) continue;
      const copy = row.cloneNode(true) as HTMLElement;
      copy.removeAttribute('data-run');
      copy.inert = true;
      copy.setAttribute('aria-hidden', 'true');
      copy.style.insetInlineStart = `${n * 100}%`;
      track.append(copy);
    }
  };
  /** How far the row has gone out past the start of the board. */
  const passed = () => (run.effect?.getComputedTiming().progress ?? 0) * long;
  /** Put the start of the real row this far from the start of the board. */
  const place = (at: number) => {
    const p = ((-at % long) + long) % long;
    run.currentTime = (p / SPEED) * 1000;
    track.style.translate = `${-flow() * Math.round((at + p) / long) * 100}%`;
  };
  const sizes = new ResizeObserver(lay);
  sizes.observe(row);
  sizes.observe(screen);

  /* Pointing: the strip stops, and the real row comes under the pointer. */
  const under = (e: PointerEvent) => {
    const box = screen.getBoundingClientRect();
    const x = flow() > 0 ? box.right - e.clientX : e.clientX - box.left;
    const p = passed();
    place(Math.floor((x + p) / long) * long - p);
  };
  const enter = (e: PointerEvent) => {
    hold('point', true);
    if (e.currentTarget === screen) under(e);
  };
  const leave = () => hold('point', false);

  /* Keyboard: the headline comes fully into view. One that is wider than the board passes once, then stops at its end. */
  let reading = 0;
  const focus = (e: FocusEvent) => {
    const link = e.target as HTMLElement;
    if (!link.matches(':focus-visible')) return;
    clearTimeout(reading);
    hold('focus', true);
    if (link === label) return;
    const a = row.getBoundingClientRect();
    const b = link.getBoundingClientRect();
    const from = flow() > 0 ? a.right - b.right : b.left - a.left;
    const p = passed();
    for (let k = 0; k * long - p + from + b.width <= wide; k++) {
      if (k * long - p + from >= 0) return place(k * long - p);
    }
    place(-from);
    const rest = b.width - wide;
    if (rest <= 0) return;
    reading = window.setTimeout(() => {
      if (holds.size > 1) return;
      run.play();
      reading = window.setTimeout(() => holds.has('focus') && run.pause(), (rest / SPEED) * 1000);
    }, 1200);
  };
  const blur = () => {
    clearTimeout(reading);
    hold('focus', false);
  };

  for (const el of [label, screen]) {
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('focusin', focus);
    el.addEventListener('focusout', blur);
  }
  screen.addEventListener('pointermove', under);
  screen.addEventListener('pointerdown', under);

  const press = () => {
    const off = button.toggleAttribute('data-off');
    button.setAttribute('aria-label', (off ? button.dataset['play'] : button.dataset['pause']) ?? '');
    hold('button', off);
  };
  button.addEventListener('click', press);

  const turn = () => hold('hidden', document.hidden);
  document.addEventListener('visibilitychange', turn);
  const seen = new IntersectionObserver(([e]) => hold('away', !e?.isIntersecting));
  seen.observe(root);
  // The camera walks as soon as the page moves, as for the cat. Where there is no walk, only being in sight counts.
  const walk = ScrollTrigger.create({
    trigger: hero,
    start: 'top 1px',
    end: () => (getComputedStyle(stage).position === 'sticky' ? '+=60' : 'bottom top'),
    onToggle: (s) => hold('walk', !s.isActive),
  });
  hold('walk', !walk.isActive);
  const start = setTimeout(() => hold('start', false), START);

  return () => {
    clearTimeout(start);
    clearTimeout(reading);
    sizes.disconnect();
    seen.disconnect();
    document.removeEventListener('visibilitychange', turn);
    button.removeEventListener('click', press);
    screen.removeEventListener('pointermove', under);
    screen.removeEventListener('pointerdown', under);
    for (const el of [label, screen]) {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('focusin', focus);
      el.removeEventListener('focusout', blur);
    }
    run.cancel();
    all('ul[inert]', track).forEach((c) => c.remove());
    track.style.removeProperty('translate');
    track.style.removeProperty('will-change');
    button.removeAttribute('data-off');
    button.setAttribute('aria-label', button.dataset['pause'] ?? '');
  };
});
