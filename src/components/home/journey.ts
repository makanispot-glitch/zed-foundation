/** A handcart rolls from an idea to a shop. The street moves, the cart stays in the middle and grows. */
import { Shutter } from '~/components/art/shutter';
import { all, flow, gsap, MOTION, pick, scene } from '~/scripts/motion';

/** Same numbers as Journey.astro: distance between stops, and where a stop stands from the cart. */
const STOP = 760;
const AHEAD = 70;
/** At the end the cart waits this far before the middle of the shop. */
const PARK = 130;
const CART = 0.8;
/** The pavement line, in the cart drawing's own units. */
const BASE = 400 - 62 / CART;

/** Goods leaving the cart: middle and bottom of each in the drawing, then its place in the shop (from the middle, height). */
const moves: readonly { part: string; x: number; y: number; to: number; up: number; side?: true }[] = [
  { part: 'jars', x: 103.5, y: 160, to: -42, up: 205 },
  { part: 'frame', x: 191, y: 160, to: 42, up: 205 },
  { part: 'ledgers', x: 267.5, y: 160, to: -44, up: 128 },
  { part: 'scale', x: 229, y: 246, to: 34, up: 128 },
  { part: 'slate', x: 291, y: 246, to: -156, up: 52, side: true },
  { part: 'tools', x: 115, y: 246, to: -66, up: 52, side: true },
];

scene(
  '[data-journey]',
  (root) => {
    const stage = pick('[data-stage]', root);
    const world = pick('[data-world]', root);
    const far = pick('[data-far]', root);
    const flags = pick('[data-flags]', root);
    const rig = pick('[data-rig]', root);
    const body = pick('[data-body]', root);
    const chalk = pick('[data-chalk]', root);
    const first = pick('[data-place]', root);
    const spill = pick('[data-spill]', root);
    const steel = pick('[data-place="shop"] [data-shutter]', root);
    if (!stage || !world || !far || !flags || !rig || !body || !chalk || !first || !spill || !steel) return;
    const wheels = all<SVGElement>('[data-wheel]', root);
    const steps = all('[data-step]', root);
    const part = (name: string) => pick<SVGGElement>(`[data-part="${name}"]`, body);
    const way = flow();

    const size = { u: 1, end: 0, park: 0 };
    const measure = () => {
      size.u = first.offsetWidth / 520;
      const w = stage.clientWidth;
      const from = way > 0 ? w - rig.offsetLeft : rig.offsetLeft;
      size.end = from + (AHEAD + 4 * STOP) * size.u - w / 2;
      size.park = w / 2 - PARK * size.u - from;
    };
    measure();

    // Everything that rolls follows from two distances: how far the street has gone by, and the cart's own step.
    const go = { street: 0, cart: 0 };
    const roll = () => {
      const { u } = size;
      const road = go.street + go.cart;
      world.style.transform = `translate3d(${(way * go.street).toFixed(2)}px,0,0)`;
      far.style.transform = `translate3d(${(way * go.street * 0.22).toFixed(2)}px,0,0)`;
      flags.style.transform = `translate3d(${(way * go.street * 0.45).toFixed(2)}px,0,0)`;
      rig.style.transform = `translate3d(${(-way * go.cart).toFixed(2)}px,0,0)`;
      chalk.style.transform = `translate3d(${(way * (road % (44 * u))).toFixed(2)}px,0,0)`;
      const turn = ((-way * road) / (40 * u)) * (180 / Math.PI);
      for (const w of wheels) w.style.transform = `rotate(${turn.toFixed(2)}deg)`;
      // Paving stones: a small knock now and then, never two alike.
      const beat = road / (u * 46);
      body.style.transform = `translate3d(0,${(Math.sin(beat) * Math.sin(beat * 0.37) * 1.6 * u).toFixed(2)}px,0)`;
    };

    const shutter = new Shutter(steel, 0.012, (lift) => (spill.style.transform = `scaleY(${Math.min(0.02 + lift * 1.2, 1).toFixed(3)})`));
    const door = { lift: 0.012 };

    const arrive = [0, 0.2, 0.42, 0.63, 0.83];
    let shown = -1;
    const say = (p: number) => {
      const now = p < 0.12 ? 0 : p < 0.33 ? 1 : p < 0.54 ? 2 : p < 0.745 ? 3 : 4;
      if (now === shown) return;
      steps.forEach((s, i) => {
        s.classList.toggle('gone', i < now);
        s.classList.toggle('next', i > now);
      });
      shown = now;
    };

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: roll,
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.35,
        invalidateOnRefresh: true,
        onRefreshInit: measure,
        onUpdate: (self) => say(self.progress),
        onRefresh: (self) => {
          shutter.measure();
          tl.progress(1, true).progress(self.progress, true);
          roll();
          say(self.progress);
        },
      },
    });

    // The road.
    const legs: [number, number][] = [
      [0.035, 0.2],
      [0.26, 0.42],
      [0.48, 0.63],
      [0.69, 0.83],
    ];
    legs.forEach(([a, b], i) => tl.to(go, { street: () => (i === 3 ? size.end : (i + 1) * STOP * size.u), duration: b - a, ease: 'sine.inOut' }, a));
    tl.to(go, { cart: () => size.park, duration: 0.14, ease: 'sine.inOut' }, 0.69);

    // What each stop gives the cart. Things are set down with a hop; paint runs on; canvas opens.
    const hop = (name: string, t: number) => {
      const el = part(name);
      if (el) tl.fromTo(el, { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: 0.045, ease: 'back.out(2)' }, t);
    };
    const leave = (name: string, t: number) => {
      const el = part(name);
      if (el) tl.to(el, { scale: 0, transformOrigin: '50% 100%', duration: 0.025, ease: 'power2.in' }, t);
    };
    const [, study = 0, training = 0, papers = 0, shop = 0] = arrive;
    hop('scale', study - 0.03);
    hop('slate', study - 0.005);
    hop('coins', study + 0.02);
    leave('note', training - 0.045);
    leave('pencil', training - 0.055);
    tl.fromTo(part('rack'), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.04, ease: 'back.out(1.4)' }, training - 0.03);
    hop('tools', training - 0.02);
    hop('jars', training + 0.005);
    hop('pot', training - 0.03);
    tl.fromTo('[data-wipe]', { scaleX: 0, transformOrigin: way > 0 ? '100% 50%' : '0% 50%' }, { scaleX: 1, duration: 0.07 }, training - 0.02);
    leave('pot', papers - 0.09);
    hop('frame', papers - 0.03);
    hop('ledgers', papers - 0.01);
    const canopy = part('canopy');
    if (canopy) tl.fromTo(canopy, { scaleY: 0, svgOrigin: '180 34' }, { scaleY: 1, duration: 0.05, ease: 'back.out(1.6)' }, papers + 0.005);

    // The shop. Steel up, canvas onto the wall, goods onto the shelves.
    const middle = 180 - (way * PARK) / CART;
    tl.to(door, { lift: 0.94, duration: 0.085, ease: 'power1.inOut', onUpdate: () => shutter.set(door.lift) }, shop - 0.015);
    if (canopy)
      tl.to(canopy, { x: middle - 180, y: BASE - 336 / CART - 34, scaleX: 500 / CART / 332, scaleY: 72 / CART / 73, duration: 0.06, ease: 'power2.inOut' }, shop + 0.005);
    moves.forEach((m, i) => {
      const el = part(m.part);
      if (!el) return;
      const x = middle + ((m.side ? way : 1) * m.to) / CART - m.x;
      const y = BASE - m.up / CART - m.y;
      const t = shop + 0.05 + i * 0.011;
      // Thrown, not slid: across at one speed, up and over at another.
      tl.set(el, { svgOrigin: `${m.x} ${m.y}` }, t)
        .to(el, { x, scale: 1 / CART, duration: 0.05, ease: 'sine.inOut' }, t)
        .to(el, { y: y - 34, duration: 0.032, ease: 'power2.out' }, t)
        .to(el, { y, duration: 0.018, ease: 'power2.in' }, t + 0.032);
    });
    leave('coins', shop + 0.03);
    const rack = part('rack');
    if (rack) tl.to(rack, { scaleY: 0, duration: 0.03, ease: 'power2.in' }, shop + 0.09);
    hop('fruit', shop + 0.115);
    tl.set({}, {}, 1);

    return () => {
      shutter.destroy();
      steps.forEach((s) => s.classList.remove('gone', 'next'));
      for (const el of [world, far, flags, rig, chalk, body, spill, ...wheels]) el.style.removeProperty('transform');
    };
  },
  `${MOTION} and (min-height: 39rem)`,
);
