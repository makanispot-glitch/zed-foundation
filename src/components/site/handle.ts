import { gsap, pick } from '~/scripts/motion';

/** The door of the 404 page. It never opens, but somebody hears the handle. */
const root = pick('[data-shut]');
const button = root && pick<HTMLButtonElement>('[data-handle]', root);
if (root && button) {
  const says = pick('[data-says]', root);
  const words = JSON.parse(says?.dataset['says'] ?? '[]') as string[][];
  const face = '[data-cat-face]';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let tries = 0;
  let tl: gsap.core.Timeline | undefined;

  gsap.set(face, { y: 118 });
  button.addEventListener('click', () => {
    const sleepy = tries % 2 === 1;
    tries += 1;
    if (says) says.textContent = words.map((w) => w[sleepy ? 1 : 0]).join(' ');
    tl?.progress(1);
    gsap.set('[data-asleep]', { opacity: sleepy ? 1 : 0 });
    gsap.set('[data-eyes]', { opacity: sleepy ? 0 : 1 });

    if (still.matches) {
      tl = gsap.timeline().set('[data-flap]', { scaleY: 0.2, transformOrigin: '50% 0' }).set(face, { y: 0 }).set(face, { y: 118 }, 3).set('[data-flap]', { scaleY: 1 }, 3);
      return;
    }
    tl = gsap.timeline();
    // The lever goes down twice, the leaf knocks against its frame, the card swings.
    tl.to('[data-lever]', { keyframes: { rotation: [0, 32, 6, 34, 0] }, duration: 0.62, ease: 'power1.inOut' }, 0)
      .to('[data-leaf]', { keyframes: { x: [0, -4, 3, -3, 2, 0] }, duration: 0.42, ease: 'none' }, 0.12)
      .to('[data-tag]', { keyframes: { rotation: [3, -14, 13, -7, 6, 3] }, duration: 1.3, ease: 'sine.inOut' }, 0.05)
      // A moment later the flap lifts.
      .to('[data-flap]', { scaleY: 0.18, transformOrigin: '50% 0', duration: 0.24, ease: 'power2.out' }, 0.95)
      .to(face, { y: sleepy ? 14 : 0, duration: sleepy ? 0.7 : 0.34, ease: sleepy ? 'power1.out' : 'back.out(1.8)' }, 1);
    if (sleepy) {
      tl.to(face, { y: 24, duration: 0.6, ease: 'sine.inOut' }, 2).to(face, { y: 118, duration: 0.5, ease: 'power2.in' }, 2.9);
    } else {
      tl.to('[data-look]', { keyframes: { x: [0, -5, -5, 5, 5, 0] }, duration: 1.5, ease: 'steps(12)' }, 1.4)
        .to('[data-eyes]', { keyframes: { scaleY: [1, 0.08, 1] }, transformOrigin: '50% 50%', duration: 0.2 }, 2.95)
        .to(face, { y: 118, duration: 0.3, ease: 'power2.in' }, 3.4);
    }
    // It falls shut and knocks once.
    tl.to('[data-flap]', { scaleY: 1, duration: 0.42, ease: 'bounce.out' }, '-=0.1');
  });
}
