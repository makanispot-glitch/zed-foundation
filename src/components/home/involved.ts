import { all, gsap, pick, scene } from '~/scripts/motion';

/** Two hops from the tucked place to the resting one, each landing hard. */
const hopOut = (chair: SVGGElement, tuck: number) => {
  const lean = Math.sign(tuck) * 4;
  return gsap
    .timeline()
    .to(chair, { x: tuck * 0.45, duration: 0.28, ease: 'none' }, 0)
    .to(chair, { keyframes: { y: [0, -17, 0], rotation: [0, lean, 0] }, duration: 0.28, ease: 'none' }, 0)
    .to(chair, { x: 0, duration: 0.22, ease: 'none' }, 0.32)
    .to(chair, { keyframes: { y: [0, -9, 0], rotation: [0, -lean * 0.7, 0] }, duration: 0.22, ease: 'none' }, 0.32);
};

scene('[data-cafe]', (root) => {
  const off = new AbortController();
  const on = (el: HTMLElement, type: string, run: () => void) => el.addEventListener(type, run, { signal: off.signal });

  // The bulbs come on one after another along the string: a step each, no fade.
  const bulbs = all<SVGGElement>('.string [data-bulb]', root);
  const pendant = pick('[data-swing]', root);
  const low = pendant ? all<SVGGElement>('[data-bulb]', pendant) : [];
  gsap.set([...bulbs, ...low], { opacity: 0 });
  const lights = gsap.timeline({ scrollTrigger: { trigger: root, start: 'clamp(top 60%)', once: true } });
  bulbs.forEach((b, i) => lights.set(b, { opacity: 1 }, 0.25 + i * 0.075));
  // Then somebody pulls the cord of the low lamp, and it swings itself still.
  if (pendant) {
    lights.set(low, { opacity: 1 }, '+=0.2').fromTo(pendant, { rotation: 11 }, { rotation: 0, duration: 4.5, ease: 'elastic.out(1, 0.16)' }, '<');
  }

  for (const seat of all('[data-seat]', root)) {
    const chairs = all<SVGGElement>('[data-chair]', seat);
    const flyers = all<SVGGElement>('[data-fly]', seat);
    const tray = pick('[data-tray]', seat);
    const tuck = (c: SVGGElement) => Number(c.dataset['tuck'] ?? 0);
    gsap.set(chairs, { x: (_, c: SVGGElement) => tuck(c), transformOrigin: '50% 100%' });
    gsap.set(flyers, { opacity: 0 });

    const arrive = gsap.timeline({ scrollTrigger: { trigger: seat, start: 'clamp(top 72%)', once: true } });
    chairs.forEach((c, i) => arrive.add(hopOut(c, tuck(c)), i * 0.18));
    if (flyers.length) {
      arrive.fromTo(flyers, { opacity: 0, y: 46, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.7)', stagger: 0.09 }, 0.5);
    }

    // The place you point at, or reach with the keyboard, comes a step nearer.
    let near = false;
    const come = () => {
      if (near) return;
      near = true;
      arrive.progress(1);
      chairs.forEach((c, i) => {
        gsap
          .timeline({ defaults: { overwrite: 'auto' } })
          .to(c, { keyframes: { y: [0, -13, 7], rotation: [0, Math.sign(tuck(c)) * -4, 0] }, duration: 0.3, ease: 'none' }, i * 0.08)
          .to(c, { x: -tuck(c) * 0.35, scale: 1.07, duration: 0.3, ease: 'power2.out' }, i * 0.08);
      });
      if (flyers.length) gsap.to(flyers, { y: (i) => -8 - i * 5, rotation: (i) => (i % 2 ? 9 : -9), duration: 0.45, ease: 'back.out(2)', stagger: 0.04, overwrite: 'auto' });
      if (tray) gsap.to(tray, { x: () => (document.documentElement.dir === 'rtl' ? 46 : -46), duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
    };
    const back = () => {
      if (!near || seat.matches(':hover') || seat.matches(':focus-within')) return;
      near = false;
      chairs.forEach((c) => gsap.to(c, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.3, ease: 'power2.inOut', overwrite: 'auto' }));
      if (flyers.length) gsap.to(flyers, { y: 0, rotation: 0, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
      if (tray) gsap.to(tray, { x: 0, duration: 0.5, ease: 'power2.inOut', overwrite: 'auto' });
    };
    on(seat, 'pointerenter', come);
    on(seat, 'focusin', come);
    on(seat, 'pointerleave', back);
    on(seat, 'focusout', () => requestAnimationFrame(back));
  }
  return () => off.abort();
});
