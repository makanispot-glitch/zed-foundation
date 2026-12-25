import { all, gsap, pick, scene } from '~/scripts/motion';

/** Three keys turn, each with the same stiff click, and the tags follow. */
scene('[data-door]', (root) => {
  for (const lock of all('[data-lock]', root)) {
    const key = pick<SVGGElement>('[data-key]', lock);
    const tag = pick('[data-tag]', lock);
    const rest = Number(gsap.getProperty(tag, 'rotation'));
    // Turn around the keyhole, in the units of the drawing.
    gsap.set(key, { svgOrigin: '80 92' });
    gsap
      .timeline({ scrollTrigger: { trigger: lock, start: 'clamp(top 68%)', once: true } })
      .fromTo(key, { rotation: 90 }, { rotation: 62, duration: 0.16, ease: 'power2.out' }, 0.1)
      .to(key, { rotation: 0, duration: 0.26, ease: 'power3.in' }, 0.42)
      .to(key, { keyframes: { rotation: [0, 7, 0] }, duration: 0.18, ease: 'none' }, 0.68)
      .fromTo(tag, { rotation: rest }, { keyframes: { rotation: [0, 4, -2.5, 1.2, 0].map((r) => rest + r) }, duration: 0.9, ease: 'sine.inOut', clearProps: 'transform' }, 0.62);
  }
});
