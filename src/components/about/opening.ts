import { flow, gsap, pick, scene } from '~/scripts/motion';

/**
 * The one big moment of the page: the name is painted. The brush leaves the yellow tin,
 * works up and down across the letters with the wet edge under it, and goes back to its tin.
 */
scene('[data-wall]', (root) => {
  const coat = pick('[data-coat]', root);
  const brush = pick<SVGGElement>('[data-brush]', root);
  const svg = brush?.ownerSVGElement;
  if (!coat || !brush || !svg || scrollY > innerHeight * 0.5) return;

  // One reading of the layout, before anything moves. The drawing has its own units.
  const from = svg.getBoundingClientRect();
  const word = coat.getBoundingClientRect();
  const unit = svg.viewBox.baseVal.width / from.width;
  const tip = { x: Number(brush.dataset['tipX']), y: Number(brush.dataset['tipY']) };
  const start = flow() > 0 ? word.right : word.left;
  const end = flow() > 0 ? word.left : word.right;
  const x = (px: number) => (px - from.left) * unit - tip.x;
  const y = (part: number) => (word.top + word.height * part - from.top) * unit - tip.y;

  const inset = (p: number) => (flow() > 0 ? `inset(-20% -5% -20% ${100 - p}%)` : `inset(-20% ${100 - p}% -20% -5%)`);
  const wet = { p: 0 };
  const wipe = () => (coat.style.clipPath = inset(wet.p));
  // Held from below, so the handle never crosses the menu.
  gsap.set(brush, { x: x(start), y: y(0.45), rotation: 218, svgOrigin: `${tip.x} ${tip.y}` });
  wipe();

  const line = gsap.timeline({ delay: 0.25 });
  line
    .to(brush, { x: x(end), duration: 1.9, ease: 'sine.inOut' }, 0)
    .to(wet, { p: 104, duration: 1.9, ease: 'sine.inOut', onUpdate: wipe, onComplete: () => void coat.style.removeProperty('clip-path') }, 0)
    .to(brush, { keyframes: { y: [0.45, 0.12, 0.85, 0.15, 0.9, 0.2, 0.8, 0.3, 0.6].map(y) }, duration: 1.9, ease: 'none' }, 0)
    .to(brush, { x: 0, rotation: 360, duration: 0.62, ease: 'power2.inOut' }, 2)
    .to(brush, { y: -90, duration: 0.45, ease: 'power2.out' }, 2)
    .to(brush, { y: 0, duration: 0.3, ease: 'power2.in' }, 2.45)
    .set(brush, { clearProps: 'transform' });
  return () => coat.style.removeProperty('clip-path');
});
