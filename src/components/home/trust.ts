import { gsap, all, pick, scene } from '~/scripts/motion';

scene('[data-trust]', (root) => {
  const light = all<Element>('[data-light], [data-lamp]', root);
  const loose = pick('.hours', root);

  // A tired tube: two false starts, then it holds. Steps, never a fade.
  gsap.set(light, { opacity: 0 });
  const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: 'clamp(top 55%)', once: true } });
  for (const [at, on] of [[0, 1], [0.07, 0], [0.32, 0.6], [0.38, 0], [0.46, 1], [0.52, 0.35], [0.58, 1]] as const) {
    tl.set(light, { opacity: on }, at + 0.15);
  }

  // The plate on its last screw swings until it is straight.
  if (loose) {
    gsap.set(loose, { rotation: -13 });
    gsap.to(loose, { rotation: 0, duration: 2.6, ease: 'elastic.out(1.1, 0.24)', scrollTrigger: { trigger: loose, start: 'clamp(top 82%)', once: true } });
  }
});
