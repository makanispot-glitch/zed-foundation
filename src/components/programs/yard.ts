/** The stone is thrown once when the hopscotch comes into view, and again wherever you point. */
import { all, gsap, pick, scene } from '~/scripts/motion';

scene('[data-hop]', (root) => {
  const stone = pick<SVGGElement>('[data-stone]', root);
  const rock = pick<SVGGElement>('[data-rock]', root);
  const shade = pick<SVGGElement>('[data-shade]', root);
  if (!stone || !rock || !shade) return;
  const cells = all<SVGGElement>('[data-cell]', root).map((g) => ({
    g,
    lit: pick<SVGPathElement>('[data-lit]', g),
    x: Number(g.dataset['x']),
    y: Number(g.dataset['y']),
  }));
  const last = cells.length - 1;
  let at = 0;
  const light = (i: number) => cells.forEach((c, k) => c.lit && gsap.set(c.lit, { opacity: k === i ? 1 : 0 }));

  /** One bounce: straight along the ground, a parabola above it. */
  const hop = (tl: gsap.core.Timeline, i: number, time = 0.24, high = 46) => {
    const c = cells[i];
    if (!c) return;
    const from = tl.duration();
    tl.to(stone, { x: c.x, y: c.y, duration: time, ease: 'none' }, from)
      .to(rock, { keyframes: { y: [0, -high, 0], easeEach: 'sine.out' }, duration: time, ease: 'none' }, from)
      .to(rock, { rotation: `+=${70 * Math.sign(c.x - 450 || 1)}`, duration: time, ease: 'none', transformOrigin: '50% 50%' }, from)
      .to(shade, { keyframes: { scale: [1, 0.55, 1] }, transformOrigin: '50% 50%', duration: time, ease: 'none' }, from)
      .call(() => { at = i; light(i); }, undefined, from + time);
  };

  const first = cells[0];
  if (!first) return;
  gsap.set(stone, { x: first.x, y: first.y });
  light(-1);
  const go = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 78%', once: true }, delay: 0.35 });
  cells.forEach((_, i) => hop(go, i, i ? 0.23 : 0.4, i ? 40 : 120));

  const off = new AbortController();
  let now: gsap.core.Timeline | undefined;
  cells.forEach((c, i) =>
    c.g.addEventListener(
      'click',
      () => {
        go.progress(1);
        now?.progress(1);
        now = gsap.timeline();
        const step = Math.sign(i - at);
        if (!step) hop(now, i, 0.32, 60);
        for (let k = at + step; step && k !== i + step; k += step) hop(now, k, 0.18, 38);
      },
      { signal: off.signal },
    ),
  );
  return () => {
    off.abort();
    light(last);
  };
});

/** The bell answers when the page opens or when it is tapped, and settles by itself. */
scene('[data-bell]', (bell) => {
  const ring = () =>
    gsap.fromTo(bell, { rotation: 16 }, { rotation: 0, svgOrigin: '60 26', duration: 2.2, ease: 'elastic.out(1, 0.14)', overwrite: true });
  bell.addEventListener('pointerenter', ring);
  return () => bell.removeEventListener('pointerenter', ring);
});

/** The phone takes a picture of the shoe when somebody comes near its room. */
scene('.room.campaign', (room) => {
  const ringLight = pick('[data-ring]', room);
  const flash = pick('[data-flash]', room);
  const shoe = pick('.shoe', room);
  if (!ringLight || !flash || !shoe) return;
  const shot = gsap
    .timeline({ paused: true })
    .set(ringLight, { opacity: 0.35 })
    .set(ringLight, { opacity: 1 }, 0.09)
    .set(ringLight, { opacity: 0.35 }, 0.16)
    .set(ringLight, { opacity: 1 }, 0.26)
    .fromTo(flash, { opacity: 1, scale: 0.4, transformOrigin: '50% 50%' }, { scale: 1.5, duration: 0.18, ease: 'power2.out' }, 0.26)
    .set(flash, { opacity: 0 }, 0.5)
    .to(shoe, { keyframes: { y: [0, -14, 0], rotation: [0, -5, 0] }, duration: 0.42, ease: 'none' }, 0.28);
  const go = () => {
    if (!shot.isActive()) shot.restart();
  };
  room.addEventListener('pointerenter', go);
  room.addEventListener('focusin', go);
  return () => {
    room.removeEventListener('pointerenter', go);
    room.removeEventListener('focusin', go);
  };
});
