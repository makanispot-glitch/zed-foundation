import { gsap, pick, scene } from '~/scripts/motion';

/** On the last morning the steel goes up as you get there. */
scene('[data-ready]', (root) => {
  const steel = pick<SVGGElement>('.s4 [data-steel]', root);
  if (!steel) return;
  gsap.set(steel, { y: 118 });
  gsap
    .timeline({ scrollTrigger: { trigger: steel, start: 'clamp(center 72%)', once: true } })
    .to(steel, { y: 110, duration: 0.12, ease: 'power3.out' })
    .to(steel, { y: 113, duration: 0.09, ease: 'none' })
    .to(steel, { y: 98, duration: 0.14, ease: 'power3.out' })
    .to(steel, { y: 0, duration: 0.75, ease: 'power2.inOut' }, '+=0.08');
});
