/**
 * Paper on a line. A sheet further down hangs askew from one peg until you reach it;
 * then it swings level and the second peg snaps on. Sheets already in view only stir.
 */
import { all, gsap, scene } from '~/scripts/motion';

const hang = (root: HTMLElement) => {
  const sheets = all('[data-hang]', root).map((el) => {
    const box = el.getBoundingClientRect();
    return { el, box, pegs: all('[data-peg]', el) };
  });
  sheets.forEach(({ el, box, pegs }, i) => {
    const right = i % 2 === 0;
    const loose = pegs[right ? 0 : 1];
    if (!loose) return;
    /** The free side drops about as far on a wide sheet as on a narrow one. */
    const turn = (right ? -1 : 1) * gsap.utils.clamp(1.4, 5, 2100 / box.width);
    const seen = box.top < innerHeight * 0.92;
    /** Sheets of one line follow each other. */
    const order = sheets.filter((s) => Math.abs(s.box.top - box.top) < 4 && (document.dir === 'rtl' ? s.box.left > box.left : s.box.left < box.left)).length;
    gsap.set(el, { transformOrigin: `${right ? 91 : 9}% 0%`, rotation: seen ? 0 : turn });
    if (seen) {
      gsap.to(el, { keyframes: { rotation: [0, turn * 0.22, turn * -0.1, 0] }, duration: 1.1, delay: 0.1 + order * 0.1, ease: 'sine.inOut' });
      return;
    }
    gsap.set(loose, { y: -30, opacity: 0 });
    gsap
      .timeline({ scrollTrigger: { trigger: el.parentElement, start: 'top 84%', once: true }, delay: order * 0.12 })
      .to(el, { rotation: 0, duration: 1.15, ease: 'elastic.out(1, 0.42)', clearProps: 'transform' }, 0)
      .to(loose, { opacity: 1, duration: 0.01 }, 0.34)
      .to(loose, { y: 0, duration: 0.22, ease: 'power3.in', clearProps: 'transform,opacity' }, 0.34);
  });
};
scene('[data-stand]', hang);
scene('[data-more]', hang);
