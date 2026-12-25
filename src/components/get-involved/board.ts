import { gsap, pick, scene } from '~/scripts/motion';

scene('[data-careers]', (root) => {
  // The tail moves only while the board is in sight.
  const eye = new IntersectionObserver(([e]) => root.classList.toggle('seen', e?.isIntersecting ?? false));
  eye.observe(root);

  // Somebody has just turned the sign over: it knocks to both sides and hangs still.
  const sign = pick('[data-sign]', root);
  if (sign) {
    const rest = Number(gsap.getProperty(sign, 'rotation'));
    gsap.fromTo(
      sign,
      { rotation: rest - 8 },
      { rotation: rest, duration: 2.6, ease: 'elastic.out(1, 0.2)', scrollTrigger: { trigger: sign, start: 'clamp(top 70%)', once: true } },
    );
  }
  return () => {
    eye.disconnect();
    root.classList.remove('seen');
  };
});
