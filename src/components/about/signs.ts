import { gsap, pick, scene } from '~/scripts/motion';

/** Someone walks past the locksmith and touches the key: it rocks once and hangs still. */
scene('.mission .hang', (hang) => {
  const mission = hang.parentElement;
  if (!mission) return;
  const key = pick<SVGGElement>('[data-key]', mission);
  const rock = () => {
    gsap.fromTo(hang, { rotation: 2.4 }, { rotation: 0, duration: 2.2, ease: 'elastic.out(1, 0.25)', overwrite: 'auto' });
    if (key) gsap.fromTo(key, { rotation: -2 }, { rotation: 0, svgOrigin: '85 88', duration: 1.6, ease: 'elastic.out(1, 0.3)', overwrite: 'auto' });
  };
  mission.addEventListener('pointerenter', rock);
  return () => mission.removeEventListener('pointerenter', rock);
});
