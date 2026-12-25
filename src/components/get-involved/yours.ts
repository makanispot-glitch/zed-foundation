import { gsap, MOTION, pick, scene } from '~/scripts/motion';

const tape = pick<HTMLInputElement>('[data-name]');
const apron = pick('[data-apron]');

/** Long names are sewn in smaller letters, the way the tailor does it. */
const fit = () => {
  if (!tape) return;
  tape.style.setProperty('--fit', '1');
  const over = tape.scrollWidth / tape.clientWidth;
  if (over > 1) tape.style.setProperty('--fit', (0.94 / over).toFixed(3));
};
if (tape && apron) {
  tape.addEventListener('input', () => {
    fit();
    // Every stitch tugs the cloth a little.
    if (matchMedia(MOTION).matches) gsap.fromTo(apron, { rotation: tape.value.length % 2 ? 0.7 : -0.7 }, { rotation: 0, duration: 0.7, ease: 'elastic.out(1.2, 0.3)', overwrite: true });
  });
  // A name the browser kept from before a reload.
  if (tape.value) void document.fonts.ready.then(fit);
}

/** The apron has just been hung up for you. */
scene('[data-yours]', () => {
  gsap.fromTo(
    apron,
    { rotation: 5 },
    { rotation: 0, duration: 3.2, ease: 'elastic.out(1, 0.22)', scrollTrigger: { trigger: apron, start: 'clamp(top 55%)', once: true } },
  );
});
