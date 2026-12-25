/**
 * The press runs once when the page opens, and once for every pull of the lever.
 * The paper leaves the machine foot first, so the masthead is the last thing to arrive.
 */
import { all, gsap, pick, MOTION, scene } from '~/scripts/motion';

const root = pick('[data-press]');
const lever = root && pick<HTMLButtonElement>('[data-lever]', root);
const display = root && pick('[data-display]', root);
const says = JSON.parse(display?.dataset['says'] ?? '[]') as string[];
let pulls = 0;
const talk = () => {
  if (display) display.textContent = says[pulls++ % says.length] ?? '';
};
// Without motion the machine still answers.
lever?.addEventListener('click', () => !matchMedia(MOTION).matches && talk());

scene('[data-press]', (hall) => {
  const sheet = pick('[data-sheet]', hall);
  const arm = pick<SVGGElement>('[data-arm]', hall);
  const lamp = pick<SVGPathElement>('[data-lamp]', hall);
  const gears = all<SVGGElement>('[data-gear]', hall);
  const runs = all<SVGGElement>('[data-run]', hall);
  const pile = all<SVGGElement>('[data-copy-of-the-day]', hall);
  if (!sheet || !arm || !lamp || !lever) return;
  let printed = 0;
  gsap.set(pile, { opacity: 0 });

  const TIME = 1.7;
  /** It starts heavily, thumps along, and stops at once. */
  const beat = (p: number) => {
    const s = p * 7;
    const n = Math.floor(s);
    const f = s - n;
    return (n + (f < 0.72 ? (f / 0.72) ** 1.6 : 1)) / 7;
  };
  const print = (tl: gsap.core.Timeline, at: number) =>
    tl
      .set(lamp, { opacity: 1 }, at)
      .fromTo(sheet, { yPercent: -101 }, { yPercent: 0, duration: TIME, ease: beat }, at)
      .fromTo(gears, { rotation: 0 }, { rotation: (_, g: SVGGElement) => Number(g.dataset['gear']) * 5, svgOrigin: '0 0', duration: TIME, ease: beat }, at)
      .fromTo(runs, { y: 0 }, { y: (_, g: SVGGElement) => Number(g.dataset['run']), duration: TIME / 9, repeat: 8, ease: 'none' }, at)
      .to(hall.querySelector('.press'), { y: 2, duration: TIME / 14, repeat: 13, yoyo: true, ease: 'none' }, at)
      .set(lamp, { opacity: 0 }, at + TIME)
      .set([sheet, ...runs], { clearProps: 'transform' }, at + TIME);

  let now = gsap.timeline();
  if (scrollY < innerHeight / 2) print(now, 0.25);

  const pull = () => {
    if (now.isActive()) now.progress(1);
    now = gsap.timeline();
    now
      .to(arm, { rotation: 38, svgOrigin: '45 126', duration: 0.16, ease: 'power3.in' }, 0)
      .to(arm, { rotation: 0, duration: 1, ease: 'elastic.out(1, 0.3)' }, 0.3)
      // The finished sheet slides off onto the pile.
      .to(sheet, { yPercent: 104, rotation: -2, duration: 0.42, ease: 'power2.in' }, 0.1)
      .call(() => {
        const next = pile[printed++];
        if (next) gsap.fromTo(next, { opacity: 1, y: -60 }, { y: 0, duration: 0.3, ease: 'bounce.out' });
      }, undefined, 0.46)
      .set(sheet, { rotation: 0 }, 0.52);
    print(now, 0.54);
    now.call(talk, undefined, 0.6);
  };
  lever.addEventListener('click', pull);
  return () => {
    now.progress(1).kill();
    lever.removeEventListener('click', pull);
  };
});
