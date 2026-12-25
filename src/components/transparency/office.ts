import { all, flow, gsap, pick, scene } from '~/scripts/motion';

/**
 * The scribe types our details: the roller lets the sheet out one line at a time while the carriage
 * runs along and is thrown back, then the seal lands and the whole desk feels it.
 */
scene('[data-office]', (root) => {
  const sheet = pick('[data-sheet]', root);
  const seal = pick<SVGElement>('[data-seal]', root);
  const carriage = pick<SVGGElement>('[data-carriage]', root);
  const keys = all<SVGGElement>('[data-keys] > g', root);
  if (!sheet || !seal || !carriage || scrollY > innerHeight) return;

  const lines = 6;
  const down = Math.round(sheet.offsetHeight * 0.8);
  const typing = gsap.timeline({ delay: 0.3 });
  gsap.set(sheet, { y: down });
  gsap.set(seal, { opacity: 0 });
  for (let i = 0; i < lines; i++) {
    const at = i * 0.32;
    typing
      .to(carriage, { x: flow() * 26, duration: 0.2, ease: 'steps(5)' }, at)
      .to(carriage, { x: 0, duration: 0.1, ease: 'power3.in' }, at + 0.2)
      .to(sheet, { y: down * (1 - (i + 1) / lines), duration: 0.12, ease: 'power2.out' }, at + 0.22);
    for (let k = 0; k < 3; k++) {
      const key = keys[(i * 11 + k * 7) % keys.length];
      if (key) typing.fromTo(key, { y: 0 }, { y: 5, duration: 0.05, yoyo: true, repeat: 1 }, at + k * 0.06);
    }
  }
  typing
    .fromTo(seal, { scale: 2.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.17, ease: 'power3.in' }, '+=0.12')
    .to(sheet, { keyframes: { y: [0, 7, 0] }, duration: 0.22 })
    .set([sheet, seal, carriage, ...keys], { clearProps: 'transform,opacity' });
});
