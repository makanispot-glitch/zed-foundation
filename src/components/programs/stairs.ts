/** The shoe starts on the first step, climbs to the last one once, and then goes wherever it is sent. */
import { all, gsap, pick, scene } from '~/scripts/motion';

scene('[data-stairs]', (root) => {
  const shoe = pick('[data-shoe]', root);
  const art = shoe && pick<SVGSVGElement>('svg', shoe);
  const steps = all('[data-step]', root);
  const home = shoe?.parentElement;
  if (!shoe || !art || !home || steps.length < 2) return;
  const last = steps.indexOf(home);
  const face = document.documentElement.dir === 'rtl' ? 1 : -1;

  /** Where each step is, seen from the last one. Read once, and again after a resize. */
  let spots: { x: number; y: number }[] = [];
  const measure = () => {
    const end = home.getBoundingClientRect();
    spots = steps.map((s) => {
      const b = s.getBoundingClientRect();
      return { x: face > 0 ? b.left - end.left : b.right - end.right, y: b.top - end.top };
    });
  };
  measure();

  let at = 0;
  gsap.set(shoe, { ...spots[0], scaleX: face });
  const climb = (tl: gsap.core.Timeline, to: number, time: number) => {
    const spot = spots[to];
    const step = steps[to];
    if (!spot || !step) return;
    const from = tl.duration();
    tl.to(shoe, { x: spot.x, duration: time, ease: 'power1.inOut' }, from)
      .to(shoe, { y: spot.y, duration: time, ease: 'none' }, from)
      // Toe up, over the edge, and down flat.
      .to(art, { keyframes: { y: [0, -58, -44, 0], rotation: [0, 16, 6, 0] }, transformOrigin: '80% 100%', duration: time, ease: 'none' }, from)
      .to(step, { keyframes: { y: [0, 5, 0] }, duration: 0.2, ease: 'none' }, from + time)
      .call(() => void (at = to), undefined, from + time);
  };
  const go = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 72%', once: true }, delay: 0.5 });
  steps.forEach((_, i) => i && climb(go, i, 0.52));

  const off = new AbortController();
  let now: gsap.core.Timeline | undefined;
  steps.forEach((s, i) =>
    s.addEventListener(
      'click',
      () => {
        if (getSelection()?.toString()) return;
        go.progress(1);
        now?.progress(1);
        now = gsap.timeline();
        const way = Math.sign(i - at);
        if (!way) climb(now, i, 0.4);
        for (let k = at + way; way && k !== i + way; k += way) climb(now, k, 0.36);
      },
      { signal: off.signal },
    ),
  );
  let wide = innerWidth;
  addEventListener(
    'resize',
    () => {
      if (innerWidth === wide) return;
      wide = innerWidth;
      go.progress(1);
      now?.progress(1);
      measure();
      gsap.set(shoe, { ...spots[at] });
    },
    { signal: off.signal },
  );
  return () => {
    off.abort();
    at = last;
  };
});
