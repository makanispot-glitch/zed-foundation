/**
 * One place that knows when motion is allowed. A scene is set up only when its
 * element exists, motion is allowed, and the fonts are in (they change heights).
 * The page without this script is the finished, static state.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };
export const MOTION = '(prefers-reduced-motion: no-preference)';

type Undo = (() => void) | void;

const waiting: { root: HTMLElement; start: () => void }[] = [];
const idle = (run: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1200 }) : setTimeout(run, 60));

/** Scenes in or near the screen start at once. The others follow one at a time, nearest first, so the page never freezes. */
const begin = () => {
  const near = ({ root }: { root: HTMLElement }) => {
    const box = root.getBoundingClientRect();
    return box.top < innerHeight * 1.5 && box.bottom > innerHeight * -0.5;
  };
  const now = waiting.filter(near);
  const later = waiting.filter((w) => !now.includes(w));
  waiting.length = 0;
  now.forEach((w) => w.start());
  const next = () => {
    const at = Math.max(later.findIndex(near), 0);
    later.splice(at, 1)[0]?.start();
    if (later.length) idle(next);
  };
  if (later.length) idle(next);
};

export function scene(selector: string, setup: (root: HTMLElement) => Undo, media: string = MOTION) {
  const root = document.querySelector<HTMLElement>(selector);
  if (!root) return;
  if (!waiting.length) void document.fonts.ready.then(() => requestAnimationFrame(begin));
  waiting.push({ root, start: () => void gsap.matchMedia().add(media, () => setup(root), root) });
}

export const pick = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
export const all = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];
/** 1 in Arabic pages, -1 in English: multiply any movement along the reading direction. */
export const flow = () => (document.documentElement.dir === 'rtl' ? 1 : -1);
