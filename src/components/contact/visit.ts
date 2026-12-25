import { gsap, pick, scene } from '~/scripts/motion';

/** Is the door open at this moment? Always the clock of Cairo, wherever the visitor is. */
const sign = pick('[data-status]');
const say = sign && pick('[data-say]', sign);

const minutes = (clock = '0:0') => {
  const [h = 0, m = 0] = clock.split(':').map(Number);
  return h * 60 + m;
};
if (sign && say) {
  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const { opens, closes, days = '' } = sign.dataset;
  const look = () => {
    const part = Object.fromEntries(clock.formatToParts(new Date()).map((p) => [p.type, p.value]));
    const now = minutes(`${part['hour']}:${part['minute']}`);
    const open = days.split(' ').includes(part['weekday'] ?? '') && now >= minutes(opens) && now < minutes(closes);
    const text = (open ? say.dataset['open'] : say.dataset['closed']) ?? '';
    if (say.textContent !== text) say.textContent = text;
    sign.classList.toggle('now', open);
    sign.hidden = false;
  };
  look();
  setInterval(look, 30_000);
}

/** The pin comes down on number 8, and the paper feels it. */
scene('[data-visit]', (root) => {
  const pin = pick<SVGGElement>('[data-pin]', root);
  const thud = pick<SVGElement>('[data-thud]', root);
  const map = pick('.map', root);
  /** The paper hangs a little crooked: swing around that, not around zero. */
  const rest = Number(gsap.getProperty(map, 'rotation'));
  gsap
    .timeline({ scrollTrigger: { trigger: map, start: 'clamp(top 45%)', once: true } })
    .fromTo(pin, { y: -300 }, { y: 0, duration: 0.42, ease: 'power2.in' })
    .fromTo(thud, { scaleX: 0, transformOrigin: '50% 50%' }, { scaleX: 1, duration: 0.12, ease: 'power2.out' }, 0.38)
    .fromTo(pin, { scaleY: 0.72, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.7, ease: 'elastic.out(1.1, 0.35)', immediateRender: false }, 0.42)
    .fromTo(map, { rotation: rest }, { keyframes: { rotation: [0, 0.8, -0.5, 0.2, 0].map((r) => rest + r) }, duration: 0.6, ease: 'sine.inOut', immediateRender: false }, 0.42);
  if (sign && !sign.hidden) {
    gsap.fromTo(sign, { rotationX: 100 }, { rotationX: 0, duration: 1.1, ease: 'back.out(2.4)', transformPerspective: 700, scrollTrigger: { trigger: sign, start: 'clamp(top 97%)', once: true } });
  }
});
