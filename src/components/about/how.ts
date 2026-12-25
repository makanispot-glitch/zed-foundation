import { all, gsap, pick, scene } from '~/scripts/motion';

/** The rope you point at pulls: that corner rises, the bubble of the level runs to it, and it settles. */
scene('[data-hoist]', (root) => {
  const sign = pick<SVGGElement>('[data-lift]', root);
  const bubble = pick<SVGRectElement>('[data-bubble]', root);
  const crank = pick<SVGGElement>('[data-crank]', root);
  const card = pick('[data-card]', root);
  if (!sign || !bubble) return;
  const off = new AbortController();
  const tip = (way: number) => {
    gsap.to(sign, { rotation: way * 2.6, svgOrigin: '600 160', duration: 0.5, ease: 'back.out(2)', overwrite: 'auto' });
    if (card && matchMedia('(min-width: 60rem)').matches) gsap.to(card, { rotation: way * 2.6, duration: 0.5, ease: 'back.out(2)', overwrite: 'auto' });
    gsap.to(bubble, { x: way * -34, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
    if (crank) gsap.to(crank, { rotation: way > 0 ? 160 : 0, svgOrigin: '263 457', duration: 0.6, ease: 'power2.inOut', overwrite: 'auto' });
  };
  const level = () => {
    gsap.to(sign, { rotation: 0, svgOrigin: '600 160', duration: 1.4, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
    if (card) gsap.to(card, { rotation: 0, duration: 1.4, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
    gsap.to(bubble, { x: 0, duration: 1.2, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
  };
  for (const side of all('[data-side]', root)) {
    const way = side.dataset['side'] === 'left' ? 1 : -1;
    side.addEventListener('pointerenter', () => tip(way), { signal: off.signal });
    side.addEventListener('pointerleave', level, { signal: off.signal });
  }
  return () => off.abort();
});
