/** The book is closed when the page opens, and its front turns over once. On a phone only the cover moves. */
import { MOTION, gsap, pick, scene } from '~/scripts/motion';

scene(
  '[data-book-open]',
  (book) => {
    const leaf = pick('[data-turning]', book);
    const cover = leaf && pick('.cover', leaf);
    if (!leaf || !cover || scrollY > innerHeight / 2) return;
    const face = document.documentElement.dir === 'rtl' ? 1 : -1;
    // The outside of the front, on the back of the turning page.
    const out = document.createElement('div');
    out.append(cover.cloneNode(true));
    out.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:var(--teal);transform:rotateY(180deg);backface-visibility:hidden;display:grid;align-items:center';
    leaf.append(out);
    const art = pick('.art', leaf);
    if (art) art.style.backfaceVisibility = 'hidden';
    const done = () => {
      out.remove();
      gsap.set([leaf, book], { clearProps: 'transform,transformStyle,zIndex' });
      art?.style.removeProperty('backface-visibility');
    };
    // Set before the wait, or the title is seen from behind until the page starts to turn.
    gsap.set(leaf, { transformStyle: 'preserve-3d', transformOrigin: face > 0 ? '0% 50%' : '100% 50%', zIndex: 3 });
    const tl = gsap
      .timeline({ delay: 0.15, onComplete: done })
      .fromTo(leaf, { rotationY: 180 * face }, { rotationY: 0, duration: 0.95, ease: 'power2.inOut' }, 0)
      .fromTo(book, { x: 24 * face, rotation: 1.5 * face }, { x: 0, rotation: 0, duration: 0.95, ease: 'power2.inOut' }, 0);
    return () => {
      tl.kill();
      done();
    };
  },
  `${MOTION} and (min-width: 60rem)`,
);

scene(
  '[data-book-open]',
  (book) => {
    const cover = pick('.cover', book);
    if (!cover) return;
    gsap.fromTo(cover, { '--open': 1.6, y: -10 }, { '--open': 0, y: 0, duration: 0.7, delay: 0.2, ease: 'bounce.out' });
  },
  `${MOTION} and (max-width: 59.99rem)`,
);
