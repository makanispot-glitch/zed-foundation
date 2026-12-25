/** Climbing the building: each floor's light strikes as you reach it, and the basket goes with you. */
import { all, gsap, MOTION, pick, scene, ScrollTrigger } from '~/scripts/motion';

type Light = 'on' | 'off';
const turn = (floor: HTMLElement, light: Light) => {
  if (floor.classList.contains('off') === (light === 'off')) return;
  floor.classList.toggle('off', light === 'off');
  floor.classList.toggle('strike', light === 'on');
};
const clear = (floors: HTMLElement[], bells: HTMLElement[]) => () => {
  floors.forEach((f) => f.classList.remove('off', 'strike'));
  bells.forEach((b) => b.classList.remove('out'));
};

/** Wide screens: the whole building is in view, and scrolling climbs it from the street to the roof. */
scene(
  '[data-work]',
  (root) => {
    const floors = all('[data-floor]', root);
    const bells = all('[data-bell]', root);
    const basket = pick('[data-basket]', root);
    const well = basket?.parentElement;
    if (!basket || !well) return;
    const loads = floors.map((f) => pick<SVGElement>(`[data-load="${f.dataset['floor']}"]`, basket));
    floors.forEach((f) => f.classList.add('off'));
    bells.forEach((b) => b.classList.add('out'));
    gsap.set(loads, { y: 46 });

    let reached = -1;
    /** Where on the climb each floor's light comes on. The first is lit as the building settles. */
    const at = [0.02, 0.4, 0.62, 0.84];
    const climb = (p: number) => {
      const now = at.filter((a) => p >= a).length - 1;
      if (now === reached) return;
      floors.forEach((f, i) => turn(f, i <= now ? 'on' : 'off'));
      bells.forEach((b, i) => b.classList.toggle('out', i / (bells.length - 1) > (now + 1) / floors.length));
      loads.forEach((l, i) => l && gsap.to(l, { y: i <= now ? 0 : 46, duration: 0.45, delay: i <= now ? 0.15 : 0, ease: i <= now ? 'back.out(1.8)' : 'power1.in', overwrite: true }));
      reached = now;
    };

    let drop = 0;
    const measure = () => (drop = well.clientHeight - basket.clientHeight - 6);
    measure();
    // Heaved up hand over hand: it rests at each floor.
    const tl = gsap.timeline({
      defaults: { ease: 'sine.inOut' },
      scrollTrigger: {
        trigger: root,
        start: 'top 45%',
        end: 'bottom bottom',
        scrub: 0.4,
        invalidateOnRefresh: true,
        onRefreshInit: measure,
        onUpdate: (self) => climb(self.progress),
        onRefresh: (self) => climb(self.progress),
      },
    });
    tl.fromTo(basket, { y: () => drop }, { y: () => drop * 0.8, duration: 0.14 }, 0.12)
      .to(basket, { y: () => drop * 0.44, duration: 0.2 }, 0.34)
      .to(basket, { y: () => drop * 0.07, duration: 0.26 }, 0.6)
      .set({}, {}, 1);
    const sway = gsap.fromTo(basket, { rotation: -1.4 }, { rotation: 1.4, duration: 0.14, ease: 'sine.inOut', repeat: 6, yoyo: true, transformOrigin: '50% -160%' });
    tl.add(sway, 0);
    return clear(floors, bells);
  },
  `${MOTION} and (min-width: 60rem) and (min-height: 40rem)`,
);

/** Phones and tablets: the building is taller than the screen, so floors light as they come into view. */
scene(
  '[data-work]',
  (root) => {
    const floors = all('[data-floor]', root);
    const bells = all('[data-bell]', root);
    const basket = pick('[data-basket]', root);
    const well = basket?.parentElement;
    if (!basket || !well) return;
    floors.forEach((floor) => {
      floor.classList.add('off');
      ScrollTrigger.create({ trigger: floor, start: 'top 72%', once: true, onEnter: () => turn(floor, 'on') });
    });
    bells.forEach((b) => b.classList.add('out'));
    ScrollTrigger.create({
      trigger: bells[0] ?? root,
      start: 'top 88%',
      once: true,
      onEnter: () => bells.forEach((b, i) => gsap.delayedCall(0.2 + i * 0.16, () => b.classList.remove('out'))),
    });
    const drop = () => well.clientHeight - basket.clientHeight - 6;
    gsap.fromTo(basket, { y: 24 }, { y: drop, ease: 'none', scrollTrigger: { trigger: well, start: 'top 55%', end: 'bottom 80%', scrub: 0.5, invalidateOnRefresh: true } });
    return clear(floors, bells);
  },
  `${MOTION} and (max-width: 59.99rem), ${MOTION} and (max-height: 39.99rem)`,
);
