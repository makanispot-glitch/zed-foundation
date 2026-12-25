/** The wall: the desk opens like a shop as it comes up the screen, and the calendar tears. */
import { MOTION, all, gsap, pick, scene } from '~/scripts/motion';

const SLICES = 9;
const still = matchMedia(MOTION);

/**
 * A torn page. It is cut into strips, each hinged on the one above, so turning them together
 * makes one curling sheet out of nothing but transforms.
 */
function tear(page: HTMLElement, air: HTMLElement, foot: number) {
  const from = page.getBoundingClientRect();
  const home = air.getBoundingClientRect();
  const w = page.offsetWidth;
  const h = page.offsetHeight;
  const step = h / SLICES;

  // The term is sized by the board, and the copies leave the board.
  const term = pick('strong', page);
  const size = term ? getComputedStyle(term).fontSize : '';

  const leaf = document.createElement('div');
  leaf.className = 'leaf';
  leaf.style.cssText = `position:absolute;left:${from.left - home.left}px;top:${from.top - home.top}px;width:${w}px;height:${h}px;color:#08292c;transform-style:preserve-3d;will-change:transform`;
  const joints: HTMLElement[] = [];
  const shades: HTMLElement[] = [];
  let parent = leaf;
  for (let i = 0; i < SLICES; i++) {
    const joint = document.createElement('div');
    joint.style.cssText = `position:absolute;left:0;top:${i ? step : 0}px;width:100%;height:${step}px;transform-origin:50% 0;transform-style:preserve-3d`;
    const face = document.createElement('div');
    face.style.cssText = `position:absolute;inset:0 0 -0.7px;overflow:hidden;background:#fff`;
    const copy = page.cloneNode(true) as HTMLElement;
    copy.removeAttribute('data-page');
    copy.style.cssText = `position:absolute;left:0;top:${-i * step}px;width:${w}px;height:${h}px;box-shadow:none;visibility:visible`;
    pick('strong', copy)?.style.setProperty('font-size', size);
    const shade = document.createElement('i');
    shade.style.cssText = `position:absolute;inset:0;background:#7fb3a4;opacity:0`;
    face.append(copy, shade);
    joint.append(face);
    parent.append(joint);
    parent = joint;
    joints.push(joint);
    shades.push(shade);
  }
  air.append(leaf);

  gsap.set(leaf, { transformPerspective: 1100 });
  const side = Math.random() < 0.5 ? -1 : 1;
  const drop = foot - (from.top - home.top);
  const time = gsap.utils.clamp(0.9, 1.7, 0.75 + drop / 900);
  return gsap
    .timeline({ onComplete: () => leaf.classList.add('down') })
    // It curls from the bottom,
    .to(joints, { rotationX: (i: number) => 5 + i * 2.6, duration: 0.3, ease: 'power2.out', stagger: { each: 0.012, from: 'end' } }, 0)
    .to(shades, { opacity: (i: number) => 0.06 + i * 0.055, duration: 0.3 }, 0)
    // comes off at one corner first,
    .to(leaf, { rotation: side * -7, y: -10, transformOrigin: side > 0 ? '100% 0' : '0 0', duration: 0.2, ease: 'power3.out' }, 0.2)
    // and falls, swinging from side to side.
    .to(leaf, { y: drop, duration: time, ease: 'sine.in' }, 0.42)
    .to(leaf, { x: side * 46, rotation: side * 13, duration: time * 0.4, ease: 'sine.inOut' }, 0.42)
    .to(leaf, { x: side * -30, rotation: side * -9, duration: time * 0.6, ease: 'sine.inOut' }, 0.42 + time * 0.4)
    .to(joints, { rotationX: (i: number) => 3 - i * 1.3, duration: time * 0.5, ease: 'sine.inOut' }, 0.42)
    .to(joints, { rotationX: (i: number) => (i ? 1.2 : 0), duration: time * 0.5, ease: 'sine.inOut' }, 0.42 + time * 0.5)
    // It lies on the pavement until the next one lands.
    .to(leaf, { rotationX: 72, scale: 0.72, duration: 0.34, ease: 'power1.in' }, 0.42 + time * 0.78)
    .to(shades, { opacity: 0.12, duration: 0.3 }, 0.42 + time * 0.78);
}

function calendar() {
  const root = pick('[data-calendar]');
  const list = root && pick('[data-pages]', root);
  const turn = root && pick<HTMLButtonElement>('[data-turn]', root);
  const say = root && pick('[data-say]', root);
  const block = root && pick('[data-block]', root);
  const board = root && pick('[data-board]', root);
  const wall = pick('[data-wall]');
  const air = pick('[data-air]');
  const ground = pick('[data-ground]');
  if (!root || !list || !turn || !say || !block || !board || !wall || !air || !ground) return;

  const pages = all('[data-page]', list);
  const flying: gsap.core.Timeline[] = [];
  let at = 0;
  let quiet = 0;
  const show = () => pages.forEach((p, i) => p.classList.toggle('top', i === at));
  list.dataset['on'] = '';
  show();

  const next = () => {
    const page = pages[at];
    if (!page) return;
    if (still.matches) {
      // Quick presses: pages still in the air hurry up, and only the last two stay on the ground.
      flying.forEach((t) => t.timeScale(2.6));
      while (air.childElementCount > 1) air.firstElementChild?.remove();
      while (flying.length > 1) flying.shift()?.kill();
      const foot = wall.offsetHeight - ground.offsetHeight * 0.82;
      flying.push(tear(page, air, foot));
      gsap
        .timeline({ overwrite: true })
        .to(board, { rotation: -0.9, duration: 0.16, ease: 'power2.out', overwrite: true })
        .to(board, { rotation: 0.9, duration: 1.7, ease: 'elastic.out(1.3, 0.24)' });
    }
    at = (at + 1) % pages.length;
    show();
    // One announcement after the last of several quick presses.
    clearTimeout(quiet);
    quiet = window.setTimeout(() => {
      const now = pages[at];
      say.textContent = now ? `${pick('strong', now)?.textContent ?? ''}: ${pick('p', now)?.textContent ?? ''}` : '';
    }, 350);
  };
  turn.addEventListener('click', next);
  // The page itself can be pulled off too. The button is the way in for keyboards.
  block.addEventListener('click', () => {
    if (!getSelection()?.toString()) next();
  });
}
calendar();

scene('[data-poster]', (poster) => {
  const lid = pick<SVGGElement>('[data-lid]', poster);
  const light = pick('[data-light]', poster);
  const clock = pick<SVGGElement>('[data-clock]', poster);
  if (!lid || !light || !clock) return;

  // Steel on the way up: it sticks, gives, then runs.
  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: pick('.scene', poster), start: 'top 92%', end: 'bottom 74%', scrub: 0.35 },
    })
    .fromTo(lid, { y: 74 }, { y: 65, duration: 0.16 }, 0)
    .to(lid, { y: 61, duration: 0.14 }, 0.16)
    .to(lid, { y: 0, duration: 0.7, ease: 'power1.inOut' }, 0.3)
    .fromTo(light, { scaleY: 0.05 }, { scaleY: 0.12, duration: 0.22 }, 0)
    .to(light, { scaleY: 1, duration: 0.36, ease: 'power1.out' }, 0.24);

  // Time is up: the alarm clock rings once when the poster is pointed at.
  const ring = gsap
    .timeline({ paused: true })
    .to(clock, { rotation: 5, svgOrigin: '206 214', duration: 0.05, repeat: 11, yoyo: true, ease: 'none' })
    .to(clock, { rotation: 0, duration: 0.3, ease: 'elastic.out(1, 0.4)' });
  const go = () => {
    if (!ring.isActive()) ring.restart();
  };
  poster.addEventListener('pointerenter', go);
  poster.addEventListener('focusin', go);
  return () => {
    poster.removeEventListener('pointerenter', go);
    poster.removeEventListener('focusin', go);
  };
});

scene('[data-calendar]', (root) => {
  const board = pick('[data-board]', root);
  if (!board) return;
  // Brushed by whoever walks past, it settles on its nail.
  gsap.fromTo(
    board,
    { rotation: -3.4 },
    { rotation: 0.9, duration: 2.4, ease: 'elastic.out(1, 0.22)', scrollTrigger: { trigger: root, start: 'top 72%', once: true } },
  );
});
