/** Lifting the steel. One shop is open at a time: raising one lets the last one drop. */
import { Shutter } from '~/components/art/shutter';
import { all, gsap, MOTION, pick } from '~/scripts/motion';
import { play } from './scenes';

const UP = 0.9;
const lane = pick('[data-lane]');

class Stall {
  open = false;
  private readonly glow: HTMLElement | null;
  private readonly at = { lift: 0 };
  private steel: Shutter | undefined;
  private show: gsap.core.Timeline | undefined;
  private move: gsap.core.Timeline | undefined;

  constructor(
    readonly root: HTMLElement,
    readonly button: HTMLButtonElement,
    readonly hole: HTMLElement,
  ) {
    this.glow = pick('[data-glow]', root);
  }

  /** The drawing is only prepared when somebody touches the shop. */
  private readonly draw = () => {
    const box = pick('[data-shutter]', this.hole);
    if (!box) return;
    this.steel ??= new Shutter(box, this.open ? 0 : UP, (lift) => {
      if (this.glow) this.glow.style.transform = `scaleY(${Math.min(lift / UP, 1).toFixed(3)})`;
    });
    this.steel.set(this.at.lift);
  };

  toggle(open: boolean, moving: boolean) {
    if (open === this.open) return;
    this.open = open;
    this.button.setAttribute('aria-expanded', String(open));
    this.move?.kill();
    this.show?.progress(1).kill();
    if (!moving) {
      this.steel?.destroy();
      this.steel = undefined;
      this.glow?.style.removeProperty('transform');
      this.at.lift = open ? UP : 0;
      this.root.toggleAttribute('data-open', open);
      return;
    }
    const t = gsap.timeline({ onUpdate: this.draw });
    this.draw();
    if (open) {
      // It sticks, gives twice, then runs.
      t.to(this.at, { lift: 0.055, duration: 0.12, ease: 'power3.out' })
        .to(this.at, { lift: 0.04, duration: 0.1, ease: 'none' })
        .to(this.at, { lift: 0.13, duration: 0.14, ease: 'power3.out' })
        .to(this.at, { lift: 0.115, duration: 0.08, ease: 'none' })
        .to(this.at, { lift: UP, duration: 0.85, ease: 'power2.inOut' });
      this.show = play(this.hole, this.root.dataset['stall'] ?? '').delay(0.35);
    } else {
      // Let go: it falls, and jumps once.
      t.to(this.at, { lift: 0, duration: 0.42, ease: 'power2.in' }).to(this.at, { lift: 0.045, duration: 0.09, ease: 'power2.out' }).to(this.at, { lift: 0, duration: 0.09, ease: 'power2.in' });
    }
    this.move = t;
  }

  /** The hand is on the handle: the steel gives a little. */
  tug(on: boolean) {
    if (this.open || this.move?.isActive()) return;
    this.move = gsap.timeline({ onUpdate: this.draw }).to(this.at, { lift: on ? 0.05 : 0, duration: on ? 0.16 : 0.12, ease: on ? 'power3.out' : 'power2.in' });
  }
}

if (lane) {
  const motion = matchMedia(MOTION);
  const stalls = all('[data-stall]', lane).flatMap((root) => {
    const button = pick<HTMLButtonElement>('[data-peek]', root);
    const hole = pick('[data-hole]', root);
    return button && hole ? [new Stall(root, button, hole)] : [];
  });
  let touched = false;
  let itself = -Infinity;
  const press = (s: Stall) => {
    const open = !s.open;
    for (const other of stalls) if (other !== s) other.toggle(false, motion.matches);
    s.toggle(open, motion.matches);
    // A shop that is half off the screen comes to the middle.
    const box = s.root.getBoundingClientRect();
    if (open && lane.scrollWidth > lane.clientWidth + 4 && (box.left < -8 || box.right > innerWidth + 8)) {
      lane.scrollBy({ left: box.left + box.width / 2 - innerWidth / 2, behavior: motion.matches ? 'smooth' : 'instant' });
    }
  };
  for (const s of stalls) {
    s.button.addEventListener('click', () => {
      touched = true;
      // Pressed while the first shop was opening by itself: they wanted it open, and it is.
      if (s === stalls[0] && s.open && performance.now() - itself < 1500) return;
      press(s);
    });
    s.hole.addEventListener('click', () => s.button.click());
    const tug = (on: boolean) => () => motion.matches && s.tug(on);
    s.hole.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && tug(true)());
    s.hole.addEventListener('pointerleave', tug(false));
    s.button.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && tug(true)());
    s.button.addEventListener('pointerleave', tug(false));
    s.button.addEventListener('focus', () => s.button.matches(':focus-visible') && tug(true)());
    s.button.addEventListener('blur', tug(false));
  }
  // The first shop opens by itself once, so everybody sees what the steel does.
  const first = stalls[0];
  if (first) {
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        seen.disconnect();
        if (touched) return;
        itself = performance.now();
        press(first);
      },
      { threshold: 0.7 },
    );
    seen.observe(first.hole);
  }
}
