/** Three knocks at the top of the page. After that every door opens when you come to it. */
import { gsap, pick, scene } from '~/scripts/motion';

scene('[data-knocker]', (root) => {
  const hand = pick<SVGGElement>('[data-ring]', root);
  if (!hand) return;
  gsap.set(hand, { transformOrigin: '50% 7%' });
  const knock = () => {
    const t = gsap.timeline();
    for (const at of [0, 0.42, 0.7]) {
      t.to(hand, { scaleY: 0.72, duration: 0.17, ease: 'power2.out' }, at)
        .to(hand, { scaleY: 1, duration: 0.09, ease: 'power3.in' }, at + 0.17)
        .to(root, { keyframes: { y: [0, 3, 0] }, duration: 0.1, ease: 'none' }, at + 0.26);
    }
    return t;
  };
  let playing = knock().delay(0.5);
  const again = () => {
    if (!playing.isActive()) playing = knock();
  };
  root.addEventListener('pointerdown', again);
  root.addEventListener('pointerenter', again);
  return () => {
    root.removeEventListener('pointerdown', again);
    root.removeEventListener('pointerenter', again);
  };
});

for (const name of ['idea', 'business', 'family']) {
  scene(
    `[data-door='${name}']`,
    (root) => {
      const spill = pick('[data-spill]', root);
      const steel = pick<SVGGElement>('[data-steel]', root);
      const leaf = pick<SVGElement>('[data-leaf]', root);
      const t = gsap.timeline({ scrollTrigger: { trigger: pick('.art', root), start: 'clamp(center 78%)', once: true } });
      if (steel) {
        t.fromTo(steel, { y: 288 }, { y: 274, duration: 0.12, ease: 'power3.out' })
          .to(steel, { y: 279, duration: 0.09, ease: 'none' })
          .to(steel, { y: 246, duration: 0.16, ease: 'power3.out' })
          .to(steel, { y: 0, duration: 0.8, ease: 'power2.inOut' }, '+=0.08')
          .fromTo(spill, { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: 'power2.inOut' }, 0.35);
      }
      if (leaf) {
        const open = Number(gsap.getProperty(leaf, 'rotationY')) || (name === 'business' ? 48 : 52);
        t.fromTo(leaf, { rotationY: 0 }, { rotationY: 4, duration: 0.14, ease: 'power2.out' })
          .to(leaf, { rotationY: 1, duration: 0.12, ease: 'none' })
          .to(leaf, { rotationY: open + 7, duration: 0.62, ease: 'power2.inOut' }, '+=0.1')
          .to(leaf, { rotationY: open, duration: 0.5, ease: 'sine.out' })
          .fromTo(spill, { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: 'power2.inOut' }, 0.4);
      }
    },

  );
}

