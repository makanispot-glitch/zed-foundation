import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Shutter } from '~/components/art/shutter';

gsap.registerPlugin(ScrollTrigger);

const pick = <T extends Element>(s: string, root: ParentNode = document) => root.querySelector<T>(s);

function hero() {
  const root = pick<HTMLElement>('[data-hero]');
  const stage = pick<HTMLElement>('[data-stage]');
  const facade = pick<HTMLElement>('[data-facade]');
  const opening = pick<HTMLElement>('[data-opening]');
  const steel = opening && pick<HTMLElement>('[data-shutter]', opening);
  const spill = pick<HTMLElement>('[data-spill]');
  const dusk = pick<HTMLElement>('[data-dusk]');
  const next = pick<HTMLElement>('[data-next]');
  if (!root || !stage || !facade || !opening || !steel || !spill || !dusk || !next) return undefined;

  const SHUT = 0.012;
  const door = { load: SHUT, scroll: 0 };
  const shutter = new Shutter(steel, SHUT, (lift) => {
    spill.style.transform = `scaleY(${Math.min(0.06 + lift * 1.5, 1).toFixed(3)})`;
    dusk.style.opacity = Math.max(0.5 - lift * 1.1, 0).toFixed(3);
  });
  const move = () => shutter.set(door.load + (1 - door.load) * door.scroll);

  // About a third of the way, or a little more where the shop is so wide that the fruit would stay hidden.
  const unit = Math.max((opening.clientWidth * 1.34) / 1000, (opening.clientHeight * 1.34) / 560);
  const first = gsap.utils.clamp(0.36, 0.5, (unit * 108) / opening.clientHeight + 0.04);

  // Load: a short tug, it sticks, then a heave that sags a little at the end.
  gsap
    .timeline({ delay: 0.35, onUpdate: move })
    .to(door, { load: 0.055, duration: 0.14, ease: 'power2.out' })
    .to(door, { load: 0.035, duration: 0.16, ease: 'power1.in' })
    .to(door, { load: first * 0.55, duration: 0.42, ease: 'power2.inOut' }, '+=0.12')
    .to(door, { load: first + 0.04, duration: 0.5, ease: 'power3.out' })
    .to(door, { load: first, duration: 0.34, ease: 'bounce.out' });

  // Where the camera must go for the doorway to cover the whole stage.
  const shot = () => {
    let x = 0;
    let y = 0;
    for (let el: HTMLElement | null = opening; el && el !== facade; el = el.offsetParent as HTMLElement | null) {
      x += el.offsetLeft;
      y += el.offsetTop;
    }
    const w = opening.offsetWidth;
    const h = opening.offsetHeight;
    // Go in under the raised steel, so nothing of the door is left at the top of the frame.
    const lip = steel.offsetHeight * 0.02 + (pick<HTMLElement>('[data-bar]', steel)?.offsetHeight ?? 0) * 1.9;
    const scale = Math.max(stage.clientWidth / w, stage.clientHeight / (h - lip)) * 1.06;
    return { scale, w, h, left: x, top: y, x: stage.clientWidth / 2 - (x + w / 2) * scale, y: -(y + lip) * scale };
  };

  // The bulb's light grows into the sun that the street has drawn behind its rooflines.
  // Work back from that place on screen, through the camera and the parallax, to the room's own units.
  const suns = gsap.utils.toArray<HTMLElement>('[data-sun-end]');
  const FAR = 0.78; // how much smaller the back wall is drawn at the end
  const BULB = { x: 452, y: 262, r: 62 };
  const place = (px: number, py: number, radius: number) => {
    const cam = shot();
    const unit = Math.max((cam.w * 1.34) / 1000, (cam.h * 1.34) / 560) * FAR;
    const ux = 500 + ((px - cam.x) / cam.scale - cam.left - cam.w / 2) / unit;
    const uy = 560 - (cam.h - ((py - cam.y) / cam.scale - cam.top)) / unit;
    return { x: ux - BULB.x, y: uy - BULB.y, scale: radius / (cam.scale * unit) / BULB.r };
  };
  /** Halfway: close and huge, so the wall the shelves have left is never bare. */
  const dawn = () => {
    const { clientWidth: w, clientHeight: h } = stage;
    return place(w * 0.42, h * 0.4, Math.min(w * 0.46, h * 0.36));
  };
  /** Last: exactly where the street has it. */
  const sunrise = () => {
    const end = suns.find((el) => el.offsetWidth > 0) ?? next;
    const a = end.getBoundingClientRect();
    const b = next.getBoundingClientRect();
    const px = a.left - b.left + a.width / 2;
    const py = next.offsetTop - (root.offsetHeight - stage.offsetHeight) + a.top - b.top + a.height / 2;
    return place(px, py, (a.width / 2) * 1.25);
  };

  // The bulb has a drawing of its own, so the whole drawing moves: a transform inside an SVG costs a layout.
  const sun = pick<SVGElement>('[data-sun]', opening)?.closest('svg') ?? null;
  const light = { x: 0, y: 0, scale: 1 };
  let px = unit;
  const focus = () => {
    px = Math.max((opening.clientWidth * 1.34) / 1000, (opening.clientHeight * 1.34) / 560);
    if (sun) sun.style.transformOrigin = `calc(50% + ${((BULB.x - 500) * px).toFixed(1)}px) calc(100% - ${((560 - BULB.y) * px).toFixed(1)}px)`;
  };
  const shine = () => {
    if (sun) sun.style.transform = `translate(${(light.x * px).toFixed(1)}px,${(light.y * px).toFixed(1)}px) scale(${light.scale.toFixed(4)})`;
  };

  // The camera scales the whole shop. Keep it, every slat and every layer of the room as finished
  // pictures while it is near, so that a frame only moves them and does not paint them again.
  const moving = [facade, steel, ...gsap.utils.toArray<HTMLElement | SVGElement>('[data-slat], [data-bar], [data-lock], [data-room], svg:has(> [data-sun])', opening), spill, dusk];
  const hold = (on: boolean) => moving.forEach((el) => (el.style.willChange = on ? (el === dusk ? 'opacity' : 'transform') : ''));
  hold(true);
  ScrollTrigger.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: (s) => hold(s.isActive) });

  gsap.set(facade, { transformOrigin: '0 0' });
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate: shine,
    scrollTrigger: {
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.3,
      invalidateOnRefresh: true,
      // Run through once out of sight, so no tween has to be set up in the middle of the walk.
      onRefresh: (self) => {
        shutter.measure();
        focus();
        tl.progress(1, true).progress(self.progress, true);
        shine();
      },
    },
  });
  tl.to(door, { scroll: 1, duration: 0.36, ease: 'sine.inOut', onUpdate: move }, 0)
    // 1. Follow the header out, then step in through the door.
    .to(facade, { scale: () => shot().scale, x: () => shot().x, y: () => shot().y, duration: 0.56, ease: 'power2.inOut' }, 0.02)
    .to('[data-room="back"]', { scale: FAR, duration: 0.56, ease: 'sine.inOut' }, 0.02)
    .to('[data-room="front-left"]', { xPercent: -75, scale: 1.45, transformOrigin: '30% 100%', duration: 0.34, ease: 'power2.in' }, 0.16)
    .to('[data-room="front-right"]', { xPercent: 75, scale: 1.45, transformOrigin: '76% 100%', duration: 0.34, ease: 'power2.in' }, 0.16)
    // 2. The shop steps aside: counter down, shelves apart, scale and cord up.
    .to('[data-room="mid"]', { yPercent: 95, duration: 0.2, ease: 'power2.in' }, 0.27)
    .to('[data-room="shelf-left"]', { xPercent: -48, duration: 0.24, ease: 'power1.in' }, 0.36)
    .to('[data-room="shelf-right"]', { xPercent: 48, duration: 0.24, ease: 'power1.in' }, 0.36)
    .to('[data-room="hung"]', { yPercent: -75, duration: 0.24, ease: 'power2.in' }, 0.4)
    // 3. The light stays, and becomes the morning.
    .to(light, { x: () => dawn().x, y: () => dawn().y, scale: () => dawn().scale, duration: 0.19, ease: 'sine.inOut' }, 0.36)
    .to(light, { x: () => sunrise().x, y: () => sunrise().y, scale: () => sunrise().scale, duration: 0.42, ease: 'sine.inOut' }, 0.56)
    .to('[data-sun-core]', { svgOrigin: `${BULB.x} ${BULB.y}`, scale: (BULB.r * 0.8) / 17, duration: 0.18, ease: 'sine.inOut' }, 0.37)
    .to('[data-sun-core]', { keyframes: { fill: ['#fff', '#ffdf8a', '#ffa23f', '#ff7a1a'] }, duration: 0.16 }, 0.36)
    .set({}, {}, 1);

  // Keyboard users who tab back to a hidden hero button should see it.
  const reveal = () => {
    if (scrollY > root.offsetTop + 40) scrollTo({ top: 0, behavior: 'instant' });
  };
  facade.addEventListener('focusin', reveal);

  // From here on the stage carries the sun; the street's own one is for the static page.
  gsap.set(suns, { autoAlpha: 0 });
  next.classList.add('lit');

  // The one ambient detail: the cat breathes until the walk begins. After that every frame belongs to the camera.
  const breath = gsap.to(gsap.utils.toArray('[data-cat]', root), { scaleY: 1.025, svgOrigin: '94 102', duration: 1.9, ease: 'sine.inOut', repeat: -1, yoyo: true });
  const rest = ScrollTrigger.create({ trigger: root, start: 'top 1px', end: '+=60', onToggle: (s) => breath.paused(!s.isActive) });
  breath.paused(!rest.isActive);

  return () => {
    facade.removeEventListener('focusin', reveal);
    hold(false);
    next.classList.remove('lit');
    shutter.destroy();
    spill.style.removeProperty('transform');
    dusk.style.removeProperty('opacity');
    sun?.style.removeProperty('transform');
    sun?.style.removeProperty('transform-origin');
  };
}

/** Every door opens a little with scroll and a little more when pointed at or focused. */
function doors() {
  const undo = gsap.utils.toArray<HTMLElement>('[data-door]').map((lot) => {
    const state = { scroll: 0, near: 0 };
    const glow = pick<HTMLElement>('[data-glow]', lot);
    let render: () => void;
    let destroy = () => {};

    const steel = pick<HTMLElement>('[data-shutter]', lot);
    if (steel) {
      const rest = Number(steel.dataset['lift']);
      const [more, near] = lot.dataset['door'] === 'shut' ? [0.07, 0.2] : [0.06, 0.14];
      const shutter = new Shutter(steel, rest, (lift) => glow?.style.setProperty('--g', Math.min(0.25 + lift, 1).toFixed(3)));
      render = () => shutter.set(rest + state.scroll * more + state.near * near);
      const measure = () => shutter.measure();
      ScrollTrigger.addEventListener('refresh', measure);
      destroy = () => {
        ScrollTrigger.removeEventListener('refresh', measure);
        shutter.destroy();
      };
    } else {
      const leaf = pick<HTMLElement>('[data-leaf]', lot);
      const wheel = pick<SVGElement>('[data-wheel]', lot);
      render = () => {
        if (leaf) leaf.style.transform = `rotateY(${(-38 - state.scroll * 12 - state.near * 18).toFixed(2)}deg)`;
        wheel?.setAttribute('transform', `rotate(${(state.scroll * 120 + state.near * 300).toFixed(1)} 222 122)`);
      };
      destroy = () => {
        leaf?.style.removeProperty('transform');
        wheel?.removeAttribute('transform');
      };
    }

    gsap.to(state, {
      scroll: 1,
      ease: 'none',
      onUpdate: render,
      scrollTrigger: { trigger: lot, start: 'top 60%', end: 'bottom 96%', scrub: 0.4 },
    });

    const board = pick<HTMLElement>('[data-board]', lot);
    const down = document.documentElement.dir === 'rtl' ? -1 : 1;
    const go = (near: number) => {
      gsap.to(state, { near, duration: near ? 0.7 : 0.9, ease: near ? 'back.out(1.6)' : 'power2.inOut', onUpdate: render, overwrite: 'auto' });
      if (board) gsap.to(board, { rotation: (near ? 1.5 : 4) * down, duration: 1.6, ease: 'elastic.out(1, 0.35)', overwrite: true });
    };
    const enter = () => go(1);
    const leave = () => {
      if (!lot.matches(':focus-within')) go(0);
    };
    const blur = () => {
      if (!lot.matches(':hover')) go(0);
    };
    lot.addEventListener('pointerenter', enter);
    lot.addEventListener('pointerleave', leave);
    lot.addEventListener('focusin', enter);
    lot.addEventListener('focusout', blur);
    return () => {
      lot.removeEventListener('pointerenter', enter);
      lot.removeEventListener('pointerleave', leave);
      lot.removeEventListener('focusin', enter);
      lot.removeEventListener('focusout', blur);
      destroy();
    };
  });
  return () => undo.forEach((f) => f());
}

const motion = '(prefers-reduced-motion: no-preference)';
/** Keep in step with the media query that makes the stage sticky in Hero.astro and Street.astro. */
const walkIn = `${motion} and (min-height: 39rem), ${motion} and (min-height: 32rem) and (min-width: 56rem) and (min-aspect-ratio: 6/5)`;

// Letters change heights, so wait for them, but not for long: on a slow line the door opens anyway.
let lettersIn = false;
const letters = document.fonts.ready.then(() => (lettersIn = true));
void Promise.race([letters, new Promise((r) => setTimeout(r, 1200))]).then(() => {
  const early = !lettersIn;
  gsap.matchMedia().add(walkIn, hero);
  // The street is below the screen, so it gets a turn of its own.
  setTimeout(() => gsap.matchMedia().add(motion, doors), 60);
  if (early) void letters.then(() => ScrollTrigger.refresh());
});
