import { all, gsap, pick, scene } from '~/scripts/motion';

scene('[data-shop]', (root) => {
  const off = new AbortController();
  const on = (el: Element | null | undefined, run: () => void) => {
    for (const type of ['pointerenter', 'focusin']) el?.addEventListener(type, run, { signal: off.signal });
  };

  // The big phone buzzes on the counter, and the chat arrives one bubble at a time.
  const mobile = pick('[data-mobile]', root);
  const bubbles = all('[data-bubble]', root);
  const waves = all('[data-wave]', root);
  const dots = all('[data-dot]', root);
  const buzz = () => gsap.fromTo(mobile, { rotation: 0 }, { keyframes: { rotation: [0, 1.1, -1.1, 0.9, -0.9, 0.6, -0.6, 0] }, duration: 0.42, ease: 'none', clearProps: 'transform' });
  if (scrollY < innerHeight * 0.5) {
    const tl = gsap.timeline();
    tl.set(waves, { opacity: 0 }, 0).add(buzz(), 0.25).set(waves[0] ?? null, { opacity: 1 }, 0.3).set(waves[1] ?? null, { opacity: 1 }, 0.46);
    tl.fromTo(bubbles, { scale: 0 }, { scale: 1, duration: 0.34, ease: 'back.out(1.8)', stagger: 0.42, clearProps: 'transform' }, 0.3);
    // Somebody answers for a while, then waits for you.
    tl.to(dots, { keyframes: { y: [0, -5, 0] }, duration: 0.5, ease: 'sine.inOut', stagger: 0.12, repeat: 3, repeatDelay: 0.35 }, 1.7);
  }

  // The old telephone: the finger goes round, the dial comes back, the bell lifts the handset.
  const call = pick('[data-call]', root);
  const dial = pick<SVGGElement>('[data-dial]', root);
  const handset = pick<SVGGElement>('[data-handset]', root);
  gsap.set(dial, { transformOrigin: '50% 50%' });
  const ring = gsap
    .timeline({ paused: true })
    .to(dial, { rotation: 165, duration: 0.42, ease: 'power2.inOut' })
    .to(dial, { rotation: 0, duration: 0.7, ease: 'none' })
    .to(handset, { keyframes: { y: [0, -7, 0, -7, 0, -7, 0, -4, 0], rotation: [0, 1.5, -1.5, 1.5, -1.5, 1.2, -1.2, 0.6, 0] }, transformOrigin: '50% 100%', duration: 0.62, ease: 'none' }, 1.05);
  const dialUp = () => {
    if (!ring.isActive()) ring.restart();
  };
  on(call, dialUp);
  const seen = gsap.timeline({ scrollTrigger: { trigger: call, start: 'clamp(top 70%)', once: true } }).call(dialUp, undefined, 1.2);

  // The letter goes in, and the next one is already in your hand.
  const letter = pick<SVGGElement>('[data-letter]', root);
  let busy = false;
  on(pick('[data-post]', root), () => {
    if (busy) return;
    busy = true;
    gsap
      .timeline({ onComplete: () => void (busy = false) })
      .to(letter, { y: 12, duration: 0.16, ease: 'power2.out' })
      .to(letter, { y: 0, duration: 0.3, ease: 'back.out(2)' });
  });
  return () => {
    seen.kill();
    off.abort();
  };
});
