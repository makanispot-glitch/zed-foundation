/** Behaviour of the header on every page: the bar that comes back, the menu shutter, the language plate. */
import { hold } from './place';

const header = document.querySelector<HTMLElement>('[data-header]');
const menu = header?.querySelector<HTMLDetailsElement>('[data-menu]');
const plate = header?.querySelector<HTMLAnchorElement>('[data-lang]');
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* ---- The bar ---- */

/** `rest`: part of the page. `away`: rolled up out of sight. `shown`: the compact bar. */
type State = 'rest' | 'away' | 'shown';
let state: State = 'rest';
let head = 0;
let bar = 0;

function set(next: State) {
  if (!header || next === state) return;
  const was = state;
  state = next;
  header.classList.toggle('fixed', next !== 'rest');
  header.classList.toggle('shown', next === 'shown');
  if (next === 'rest') header.classList.remove('ready');
  if (was === 'rest') {
    // It is out of sight when this happens: jump to the rolled-up place, and only then allow it to slide.
    bar = header.offsetHeight;
    header.classList.add('ready');
  }
}

/** True when the keyboard is on something that the bar would cover. */
const covers = () => {
  const el = document.activeElement;
  if (!el || el === document.body || header?.contains(el) || !el.matches('a, button, summary, input, select, textarea, [tabindex="0"]') || !el.matches(':focus-visible')) return false;
  const box = el.getBoundingClientRect();
  return box.top < bar + 12 && box.bottom > 0;
};

if (header) {
  const measure = () => {
    if (state === 'rest') head = header.offsetHeight;
  };
  measure();
  addEventListener('resize', measure);

  let last = scrollY;
  let up = 0;
  const follow = () => {
    const y = Math.max(scrollY, 0);
    const by = y - last;
    last = y;
    if (menu?.open) return;
    // Where the letters of the bar and of the sign are at the same height, one becomes the other.
    const meet = Math.max((head - (bar || head * 0.75)) / 2, 1);
    if (y <= meet) return set('rest');
    if (state === 'rest') {
      if (y > head) set('away');
      return;
    }
    up = by < 0 ? up - by : 0;
    if (by > 2) set('away');
    else if (up > 14 && !covers()) set('shown');
  };
  addEventListener('scroll', follow, { passive: true });
  if (scrollY > head) {
    set('away');
    if (root.dataset['bar']) set('shown');
  }
  delete root.dataset['bar'];

  header.addEventListener('focusin', () => {
    if (state === 'away') set('shown');
  });
  document.addEventListener('focusin', (e) => {
    if (state === 'shown' && !header.contains(e.target as Node) && covers()) set('away');
  });
}

/* ---- The menu ---- */

if (menu && header) {
  const button = menu.querySelector<HTMLElement>('summary');
  const others = () => [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== header && !['SCRIPT', 'STYLE'].includes(el.tagName));
  let timer = 0;

  /** Page scroll and everything outside the header wait while the menu is open. */
  const lock = (on: boolean) => {
    const gap = innerWidth - root.clientWidth;
    root.style.overflow = on ? 'hidden' : '';
    root.style.paddingInlineEnd = on && gap ? `${gap}px` : '';
    others().forEach((el) => (el.inert = on));
  };
  const close = (back = false) => {
    if (!menu.open || menu.classList.contains('shutting')) return;
    const end = () => {
      clearTimeout(timer);
      menu.classList.remove('shutting');
      menu.open = false;
    };
    lock(false);
    if (back) button?.focus();
    if (still.matches) return end();
    menu.classList.add('shutting');
    timer = window.setTimeout(end, 230);
  };
  menu.addEventListener('toggle', () => {
    if (!menu.open) return lock(false);
    // Opened while the sign was half out of view: bring the whole bar.
    if (state === 'rest' && scrollY > 2) set('shown');
    lock(true);
  });
  button?.addEventListener('click', (e) => {
    if (!menu.open) return;
    e.preventDefault();
    close();
  });
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a, [data-scrim]')) close();
  });
  // The rest of the bar counts as outside too, but its links still work.
  header.addEventListener('pointerdown', (e) => {
    if (menu.open && !menu.contains(e.target as Node) && !(e.target as Element).closest('a')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close(true);
  });
  matchMedia('(min-width: 60rem)').addEventListener('change', () => {
    menu.open = false;
  });
  addEventListener('pagehide', () => {
    if (menu.open) menu.open = false;
  });
}

/* ---- The language plate ---- */

plate?.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  hold({ bar: state === 'shown', key: e.detail === 0 });
  plate.classList.add('flipped');
});
// Back from the other language through the browser's memory: the plate is as it was.
addEventListener('pageshow', () => plate?.classList.remove('flipped'));
