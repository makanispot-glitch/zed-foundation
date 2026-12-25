/** What happens in each shop when its steel goes up. Every play ends in the state the drawing has without a script. */
import { gsap } from '~/scripts/motion';

type Parts = (name: string) => SVGGraphicsElement[];
type Play = (t: gsap.core.Timeline, m: Parts) => void;

/** Falls from above and lands with a small hop. */
const drop = (t: gsap.core.Timeline, el: SVGGraphicsElement[], from: number, at: number, gap: number) => {
  el.forEach((e, i) => {
    const s = at + i * gap;
    t.fromTo(e, { y: -from, opacity: 0 }, { y: 0, opacity: 1, duration: 0.24, ease: 'power2.in' }, s).to(e, { keyframes: { y: [0, -7, 0] }, duration: 0.18, ease: 'none' }, s + 0.24);
  });
};

export const plays: Record<string, Play> = {
  food(t, m) {
    t.fromTo(m('flame'), { scaleY: 0.2 }, { scaleY: 1, duration: 0.3, ease: 'back.out(3)' }, 0.25)
      .to(m('flame'), { keyframes: { scaleY: [1, 0.78, 1.12, 0.84, 1.1, 0.9, 1] }, duration: 2.4, ease: 'none' }, 0.6)
      .to(m('lid'), { keyframes: { rotation: [0, -4, 3, -3, 4, -2, 3, -1, 0], y: [0, -5, 0, -4, 0, -5, 0, -2, 0] }, duration: 1.7, ease: 'none' }, 0.7);
    m('steam').forEach((s, i) => {
      t.fromTo(s, { opacity: 0, y: 26, scale: 0.4 }, { opacity: 1, y: -14, scale: 1.05, duration: 0.9, ease: 'power1.out' }, 0.75 + i * 0.22)
        .to(s, { opacity: 0, y: -34, duration: 0.35, ease: 'none' }, 1.65 + i * 0.22)
        .fromTo(s, { opacity: 0, y: 22, scale: 0.5 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power1.out', immediateRender: false }, 2.05 + i * 0.22);
    });
    drop(t, m('order'), 60, 1.1, 0.34);
  },
  sewing(t, m) {
    t.to(m('needle'), { keyframes: { y: [0, 9, 0] }, duration: 0.13, ease: 'none', repeat: 15 }, 0.5)
      .fromTo(m('wheel'), { rotation: 0 }, { rotation: 1080, duration: 2.3, ease: 'power1.inOut' }, 0.45)
      .fromTo(m('cloth'), { x: 62 }, { x: 0, duration: 2.1, ease: 'none' }, 0.5)
      .to(m('cloth'), { keyframes: { x: [0, -5, 0] }, duration: 0.3, ease: 'none' }, 2.6);
  },
  crafts(t, m) {
    t.fromTo(m('disc'), { strokeDashoffset: 0 }, { strokeDashoffset: -46 * 14, duration: 3.2, ease: 'power2.out' }, 0.3)
      .fromTo(m('stripe'), { opacity: 0 }, { opacity: 1, duration: 0.01 }, 2.45)
      .fromTo(m('pot'), { scaleY: 0.22, scaleX: 1.3 }, { scaleY: 0.5, scaleX: 1.02, duration: 0.6, ease: 'power1.inOut' }, 0.4)
      .to(m('pot'), { scaleY: 0.42, scaleX: 1.22, duration: 0.35, ease: 'sine.inOut' }, 1)
      .to(m('pot'), { scaleY: 1.1, scaleX: 0.86, duration: 0.8, ease: 'sine.inOut' }, 1.35)
      .to(m('pot'), { scaleY: 1, scaleX: 1, duration: 0.45, ease: 'back.out(2.5)' }, 2.15);
  },
  services(t, m) {
    t.fromTo(m('blades'), { rotation: 0 }, { rotation: 720, duration: 1.1, ease: 'power2.in' }, 0.55)
      .to(m('blades'), { rotation: 2520, duration: 2.6, ease: 'power2.out' }, 1.65)
      .fromTo(m('dial'), { opacity: 0.15 }, { opacity: 1, duration: 0.05, repeat: 4, repeatDelay: 0.07 }, 1.3);
    m('ribbon').forEach((r, i) => {
      t.fromTo(r, { rotation: 78, scaleX: 0.8 }, { rotation: -6, scaleX: 1.05, duration: 0.5, ease: 'power2.out' }, 1.2 + i * 0.08)
        .to(r, { keyframes: { rotation: [-6, 7, -7, 8, -5, 5, 0], scaleY: [1, 0.7, 1.15, 0.75, 1.1, 0.9, 1], scaleX: [1.05, 0.96, 1.05, 0.97, 1.03, 1] }, duration: 2, ease: 'none' }, 1.7 + i * 0.08);
    });
  },
  trade(t, m) {
    drop(t, m('goods'), 46, 0.35, 0.13);
    const swing = [-13, 9, -7, 5, -3, 1.5, 0];
    t.fromTo(m('beam'), { rotation: -13 }, { keyframes: { rotation: swing }, duration: 2.4, ease: 'sine.inOut' }, 0.7)
      .fromTo(m('pan')[0] ?? [], { rotation: 13 }, { keyframes: { rotation: swing.map((v) => -v) }, duration: 2.4, ease: 'sine.inOut' }, 0.7)
      .fromTo(m('pan')[1] ?? [], { rotation: 13 }, { keyframes: { rotation: swing.map((v) => -v) }, duration: 2.4, ease: 'sine.inOut' }, 0.7)
      .to(m('drawer'), { keyframes: { x: [0, -16, -16, 0] }, duration: 0.7, ease: 'power2.inOut' }, 2.3);
  },
  farming(t, m) {
    t.fromTo(m('sun'), { y: 70 }, { y: 0, duration: 1.6, ease: 'power2.out' }, 0.2)
      .to(m('can'), { keyframes: { rotation: [0, -16, -16, -16, 0] }, duration: 1.5, ease: 'sine.inOut' }, 0.3)
      .fromTo(m('drop'), { opacity: 0, y: -6 }, { opacity: 1, y: 26, duration: 0.42, ease: 'power1.in', stagger: 0.1, repeat: 1 }, 0.65)
      .set(m('drop'), { opacity: 0 }, 1.75);
    m('sprout').forEach((s, i) => {
      t.fromTo(s.querySelector('[data-grow]'), { scaleY: 0, scaleX: 0.5 }, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'back.out(1.8)' }, 0.8 + i * 0.2);
    });
    t.fromTo(m('fruit'), { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', stagger: 0.07 }, 1.9);
  },
};

/** Where each part turns, or grows from. Set while the part is at rest: moved later, it would shift the drawing. */
const hinge: Record<string, string> = {
  flame: '50% 100%',
  lid: '50% 100%',
  steam: '50% 100%',
  wheel: '50% 50%',
  pot: '50% 100%',
  blades: '50% 50%',
  ribbon: '0% 30%',
  beam: '50% 14%',
  pan: '50% 0%',
  can: '80% 90%',
  fruit: '50% 50%',
};

export function play(root: HTMLElement, name: string) {
  const t = gsap.timeline();
  const parts: Parts = (part) => [...root.querySelectorAll<SVGGraphicsElement>(`[data-m="${part}"]`)];
  for (const [part, transformOrigin] of Object.entries(hinge)) if (parts(part).length) gsap.set(parts(part), { transformOrigin });
  const buds = root.querySelectorAll('[data-grow]');
  if (buds.length) gsap.set(buds, { transformOrigin: '50% 100%' });
  plays[name]?.(t, parts);
  return t;
}
