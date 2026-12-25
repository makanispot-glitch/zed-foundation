import { all, gsap, pick, scene, ScrollTrigger } from '~/scripts/motion';

/** Closing time: the sun goes down behind the roofs, then the three shutters come down one after another. */
scene('[data-footer]', (root) => {
  const shops = all('[data-shop]', root);
  const steel = shops.map((s) => pick('[data-steel]', s)).filter((s) => s !== null);
  const lights = all('[data-light]', root);

  gsap.fromTo(
    '[data-setting]',
    { yPercent: -34 },
    { yPercent: 0, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'top 25%', scrub: 0.4 } },
  );

  gsap.set(steel, { yPercent: -72 });
  gsap.set(lights, { scaleY: 1.35, transformOrigin: '50% 0' });
  const tl = gsap.timeline({ paused: true });
  steel.forEach((el, i) => {
    const at = i * 0.16;
    // A tug, it sticks, then its own weight takes it down and it knocks once.
    tl.to(el, { yPercent: -64, duration: 0.13, ease: 'power2.out' }, at)
      .to(el, { yPercent: 0, duration: 0.46, ease: 'power2.in' }, at + 0.2)
      .to(el, { yPercent: -3.5, duration: 0.09, ease: 'power1.out' }, at + 0.66)
      .to(el, { yPercent: 0, duration: 0.1, ease: 'power1.in' }, at + 0.75)
      .set(el, { clearProps: 'transform' });
  });
  tl.to(lights, { scaleY: 1, duration: 0.3, ease: 'steps(3)', stagger: 0.16 }, 0.62);
  tl.fromTo('[data-board]', { rotation: 0 }, { keyframes: { rotation: [0, 2.6, -2, 1.2, -0.6, 0] }, duration: 1.6, ease: 'sine.inOut' }, 0.7);

  const drop = () => void tl.play();
  ScrollTrigger.create({ trigger: pick('nav', root) ?? root, start: 'top 80%', once: true, onEnter: drop });
  // The keyboard may get here first.
  root.addEventListener('focusin', drop, { once: true });
  return () => root.removeEventListener('focusin', drop);
});
