/** The kiosk: bulbs come on one after another, and paper on a string moves when somebody goes by. */
import { ScrollTrigger, all, gsap, pick, scene } from '~/scripts/motion';

/** One paper on its string: a damped pendulum, in degrees. */
interface Paper {
  el: HTMLElement;
  rest: number;
  angle: number;
  speed: number;
  /** Longer papers answer more slowly. */
  pull: number;
}

scene('[data-kiosk]', (root) => {
  // 1. Lights.
  const lit = all('[data-bulb] b', root).filter((b) => b.offsetParent);
  const dim = pick('[data-dim]', root);
  const spill = pick('[data-spill]', root);
  gsap.set(lit, { opacity: 0 });
  gsap.set(dim, { opacity: 0.5 });
  gsap.set(spill, { opacity: 0.15 });
  const half = lit.length / 2;
  gsap
    .timeline({ scrollTrigger: { trigger: root, start: 'top 58%', once: true } })
    .to(lit, { opacity: 1, duration: 0.01, stagger: (i) => (i < half ? i : lit.length - 1 - i + half) * 0.045 }, 0)
    // The tube inside catches at the second try.
    .set(dim, { opacity: 0.18 }, 0.35)
    .set(dim, { opacity: 0.46 }, 0.43)
    .set([dim], { opacity: 0 }, 0.62)
    .set(spill, { opacity: 1 }, 0.62);

  // 2. Paper.
  const papers = all('[data-paper="hung"]', root).map(
    (el, i): Paper => ({ el, rest: i % 2 ? 1.8 : -2.2, angle: 0, speed: 0, pull: 58 - i * 14 }),
  );
  let running = false;
  const swing = (_: number, ms: number) => {
    const dt = Math.min(ms, 40) / 1000;
    let busy = false;
    for (const p of papers) {
      p.speed += (-p.pull * p.angle - 2.1 * p.speed) * dt;
      p.angle += p.speed * dt;
      if (Math.abs(p.angle) > 0.04 || Math.abs(p.speed) > 0.4) busy = true;
      else p.angle = p.speed = 0;
      p.el.style.transform = `rotate(${(p.rest + p.angle).toFixed(2)}deg)`;
    }
    if (!busy) {
      gsap.ticker.remove(swing);
      running = false;
    }
  };
  const push = (p: Paper, by: number) => {
    p.speed = gsap.utils.clamp(-62, 62, p.speed + by);
    if (running) return;
    running = true;
    gsap.ticker.add(swing);
  };
  ScrollTrigger.create({
    trigger: root,
    start: 'top 85%',
    end: 'bottom 15%',
    onUpdate: (self) => {
      const wind = gsap.utils.clamp(-7, 7, self.getVelocity() / 260);
      if (Math.abs(wind) > 0.6) papers.forEach((p, i) => push(p, wind * (i % 2 ? -0.8 : 1)));
    },
  });

  const undo = papers.map((p) => {
    const item = p.el.closest<HTMLElement>('article') ?? p.el;
    // Pushed away from the side the pointer came from.
    const enter = (e: PointerEvent) => {
      const box = item.getBoundingClientRect();
      push(p, e.clientX > box.left + box.width / 2 ? 34 : -34);
    };
    const focus = () => push(p, 26);
    item.addEventListener('pointerenter', enter);
    item.addEventListener('focusin', focus);
    return () => {
      item.removeEventListener('pointerenter', enter);
      item.removeEventListener('focusin', focus);
    };
  });
  return () => {
    gsap.ticker.remove(swing);
    papers.forEach((p) => p.el.style.removeProperty('transform'));
    undo.forEach((f) => f());
  };
});
