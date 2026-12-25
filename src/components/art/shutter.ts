import gsap from 'gsap';

/** Moves the slats of a Shutter.astro over a drum, with rattle and a swinging lock. */
export class Shutter {
  private readonly slats: HTMLElement[];
  private readonly curtain: HTMLElement;
  private readonly bar: HTMLElement;
  private readonly lock: SVGElement | null;
  private readonly drawn: string[] = [];
  private slatH = 0;
  private range = 0;
  private lift: number;
  private last = 0;
  private amp = 0;
  private swing = 0;
  private spin = 0;
  private running = false;

  constructor(
    private readonly root: HTMLElement,
    start: number,
    private readonly onDraw?: (lift: number) => void,
  ) {
    const one = (s: string) => root.querySelector<HTMLElement>(s) ?? root;
    this.slats = [...root.querySelectorAll<HTMLElement>('[data-slat]')];
    this.curtain = one('[data-curtain]');
    this.bar = one('[data-bar]');
    this.lock = root.querySelector<SVGElement>('[data-lock]');
    this.lift = start;
    this.curtain.style.transform = 'none';
    this.measure();
  }

  measure() {
    this.range = this.root.clientHeight - this.bar.offsetHeight;
    this.slatH = this.range / Number(this.root.style.getPropertyValue('--rows'));
    this.last = this.lift * this.range;
    this.draw();
  }

  set(lift: number) {
    this.lift = lift;
    if (this.running) return;
    this.running = true;
    gsap.ticker.add(this.tick);
  }

  destroy() {
    gsap.ticker.remove(this.tick);
    this.running = false;
    this.drawn.length = 0;
    for (const el of [...this.slats, this.curtain, this.bar, this.lock]) el?.style.removeProperty('transform');
  }

  private readonly tick = () => {
    const travel = this.lift * this.range;
    const speed = travel - this.last;
    this.last = travel;
    this.amp += (Math.min(Math.abs(speed) * 0.3, 1.7) - this.amp) * 0.25;
    // Damped pendulum, kicked by the movement of the bar.
    this.spin += -this.swing * 0.09 - this.spin * 0.07 + gsap.utils.clamp(-2.4, 2.4, speed * 0.35);
    this.swing += this.spin;
    this.draw();
    if (Math.abs(speed) < 0.01 && this.amp < 0.02 && Math.abs(this.swing) + Math.abs(this.spin) < 0.05) {
      this.amp = 0;
      this.draw();
      gsap.ticker.remove(this.tick);
      this.running = false;
    }
  };

  /** Position on screen of a point `s` px along the curtain: flat, then round the drum. */
  private bend(s: number) {
    const r = this.slatH * 1.6;
    if (s >= r) return s;
    return r - r * Math.sin(Math.min((r - s) / r, Math.PI / 2));
  }

  private draw() {
    const { slatH: h, amp } = this;
    const travel = this.lift * this.range;
    const phase = (travel / h) * Math.PI * 2; // one knock per slat passing the lip
    this.slats.forEach((el, n) => {
      const rest = (n - 3) * h;
      const top = this.bend(rest - travel);
      const size = this.bend(rest - travel + h) - top;
      const x = amp * 0.7 * Math.sin(phase * 0.5 + n * 1.3);
      const y = amp * 0.8 * Math.sin(phase + n * 1.7);
      // Slats already on the drum do not change: leave them alone.
      const next = size > 0.05 || top > 0.05 ? `translate(${x.toFixed(2)}px,${(top - rest + y).toFixed(2)}px) scaleY(${Math.max(size / h, 0).toFixed(4)})` : 'scale(0)';
      if (this.drawn[n] === next) return;
      this.drawn[n] = next;
      el.style.transform = next;
    });
    this.bar.style.transform = `translateY(${(-travel + amp * Math.sin(phase)).toFixed(2)}px) rotate(${(amp * 0.09 * Math.sin(phase * 0.5)).toFixed(3)}deg)`;
    if (this.lock) this.lock.style.transform = `rotate(${this.swing.toFixed(2)}deg)`;
    this.onDraw?.(this.lift);
  }
}
