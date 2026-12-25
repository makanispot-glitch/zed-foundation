import { all, gsap, pick, scene } from '~/scripts/motion';

/** Somebody pushes the door behind you: the light widens in three pushes, and the draught reaches the pegs. */
scene('[data-hall]', (root) => {
  if (scrollY > innerHeight * 0.5 || location.hash) return;
  const light = pick<SVGElement>('[data-light]', root);
  const hung = all('[data-hung]', root);
  // The hinge is on the side the light comes from.
  gsap
    .timeline()
    .fromTo(light, { scaleX: 0.16 }, { scaleX: 0.42, duration: 0.32, ease: 'power2.out' }, 0.1)
    .to(light, { scaleX: 1.03, duration: 0.7, ease: 'power3.out' }, 0.5)
    .to(light, { scaleX: 1, duration: 0.25, ease: 'sine.inOut', clearProps: 'transform' }, 1.2)
    .add(
      hung.map((el, i) =>
        gsap.fromTo(el, { rotation: 0 }, { keyframes: { rotation: [0, 7 - i, -5, 3.4, -2, 1, 0] }, duration: 1.9 + i * 0.25, ease: 'sine.inOut', clearProps: 'transform' }),
      ),
      0.62,
    );
});
