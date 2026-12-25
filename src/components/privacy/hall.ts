import { all, gsap, pick, scene } from '~/scripts/motion';

/** Somebody pulls the shutters to, first one, then the other. Then the office stamps the sheet. */
scene('[data-hall]', (root) => {
  const sides = all<SVGGElement>('[data-turn]', root);
  const stamp = pick('[data-stamp]', root);
  sides.forEach((s) => gsap.set(s, { transformOrigin: s.dataset['turn'] === 'left' ? '0% 50%' : '100% 50%' }));
  gsap.set(sides, { scaleX: 0.22 });
  const t = gsap.timeline({ delay: 0.45 });
  sides.forEach((s, i) => {
    t.to(s, { scaleX: 1, duration: 0.42, ease: 'power2.in' }, i * 0.34)
      .to(s, { scaleX: 0.95, duration: 0.09, ease: 'power2.out' })
      .to(s, { scaleX: 1, duration: 0.09, ease: 'power2.in' });
  });
  if (stamp) t.fromTo(stamp, { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'power3.in' }, 1.15).to(stamp, { keyframes: { scale: [1, 0.97, 1] }, duration: 0.12, ease: 'none' });
});
