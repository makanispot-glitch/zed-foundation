/** Somebody is writing on the board: the line under the title, then one sketch after another. */
import { all, gsap, scene } from '~/scripts/motion';

const draw = (strokes: SVGPathElement[], from: number, tl: gsap.core.Timeline) =>
  strokes.forEach((s, i) =>
    tl.fromTo(s, { strokeDasharray: '100 120', strokeDashoffset: 102 }, { strokeDashoffset: 0, duration: 0.34, ease: 'power1.inOut' }, from + i * 0.26),
  );
const strokes = (el: Element) => all<SVGPathElement>('[data-stroke]', el);

scene('[data-lesson]', (root) => {
  const points = all('[data-point]', root);
  const under = all<SVGPathElement>('.under [data-stroke]', root);
  const off = new AbortController();
  const first = gsap.timeline({ delay: 0.25 });
  draw(under, 0, first);
  points.forEach((p) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 88%', once: true }, delay: 0.5 + points.indexOf(p) * 0.35 });
    draw(strokes(p), 0, tl);
    // Pointed at, it is wiped and drawn again.
    p.addEventListener(
      'pointerenter',
      () => {
        if (!tl.isActive() && tl.progress() === 1) tl.delay(0).restart();
      },
      { signal: off.signal },
    );
  });
  return () => off.abort();
});
