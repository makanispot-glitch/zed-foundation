import { all, gsap, scene, ScrollTrigger } from '~/scripts/motion';

/** Morning: the four umbrellas are pushed open one after another. Closed, they are thin stars on the paving. */
scene('[data-market]', (root) => {
  if (scrollY > innerHeight * 0.6) return;
  const shades = all('.shade', root);
  gsap.from(shades, {
    scale: 0.14,
    rotation: -110,
    duration: 0.95,
    ease: 'back.out(1.35)',
    stagger: 0.16,
    delay: 0.15,
    clearProps: 'transform',
  });
});

/** The rail says where you are. It works with motion switched off too. */
const links = all<HTMLAnchorElement>('[data-jump] a');
if (links.length) {
  const mark = (key: string) =>
    links.forEach((a) => (a.dataset['to'] === key ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  mark(links[0]?.dataset['to'] ?? '');
  void document.fonts.ready.then(() => {
    for (const area of all('[data-area]')) {
      ScrollTrigger.create({ trigger: area, start: 'top 50%', end: 'bottom 50%', onToggle: (self) => self.isActive && mark(area.id) });
    }
  });
}
