import { all, flow, gsap, pick, scene } from '~/scripts/motion';

/** The tool rolls are pushed open along the bench, and the tools jump when the canvas stops. */
scene('[data-bench]', (root) => {
  const off = new AbortController();
  for (const roll of all('[data-roll]', root)) {
    const outer = pick('[data-outer]', roll);
    const cloth = pick('[data-cloth]', roll);
    const coil = pick('[data-coil]', roll);
    const kit = pick<SVGSVGElement>('svg', roll);
    const tools = all<SVGGElement>('[data-tool]', roll);
    if (!outer || !cloth || !coil) continue;
    const hop = () => gsap.to(tools, { keyframes: { y: [0, -20, 0, -6, 0] }, duration: 0.5, ease: 'sine.inOut', stagger: 0.035, overwrite: 'auto' });

    // Rolled up except the first hand's width. The two boxes move against each other, so the words stand still.
    const from = 78 * flow();
    const wide = () => outer.offsetWidth;
    const set = { duration: 0.95, ease: 'power3.inOut' };
    gsap
      .timeline({ scrollTrigger: { trigger: roll, start: 'clamp(top 78%)', once: true } })
      .fromTo(outer, { xPercent: from }, { xPercent: 0, ...set, clearProps: 'transform' }, 0)
      .fromTo(cloth, { xPercent: -from }, { xPercent: 0, ...set, clearProps: 'transform' }, 0)
      .fromTo(coil, { x: () => (wide() * from) / 100 }, { x: 0, ...set, clearProps: 'transform' }, 0)
      // The canvas stops with a jolt. The picture moves as one piece here, because the reader may still be scrolling.
      .fromTo(kit, { y: 0 }, { keyframes: { y: [0, -14, 0, -4, 0] }, duration: 0.42, ease: 'sine.inOut', clearProps: 'transform' }, 0.86);

    // Point at a roll and its tools offer themselves, one after another.
    roll.addEventListener('pointerenter', hop, { signal: off.signal });
  }
  return () => off.abort();
});
