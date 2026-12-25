# Motion

Things move the way their material moves. There is no house animation, and no fade-up.

| Material | How it moves | Values used on the site |
|---|---|---|
| Steel shutter | A short tug, it sticks, then a heavy run with a rattle, and one knock at the end | Tug 0.13 to 0.14 s `power2.out`; pause 0.1 s; run 0.42 to 0.5 s; knock 0.09 + 0.1 s or `bounce.out` |
| Hanging sign, lock, board | Damped swing from its nail | Start at 2 to 11 degrees, 1.6 to 2.6 s, `elastic.out(1, 0.3)` |
| Paper on a string | Pushed by wind or by the pointer, at most a few degrees | A pendulum with friction, rests at about 2 degrees |
| Sheet of news on a line | Hangs askew from one peg, then swings level and the second peg snaps on | 1.4 to 5 degrees, 1.15 s `elastic.out(1, 0.42)`; peg 0.22 s `power3.in` |
| Chairs and stools | Hop: up 9 to 17 px while leaning, twice | 0.28 s, then 0.22 s, linear keyframes |
| Lights | In steps, like a tube catching on the second try. Bulbs come on one by one | On and off without a blend; 0.045 s between bulbs |
| Pressed plate | Goes down by its own thickness | `--d1` 0.14 s |
| Paint and brush strokes | Drawn along the reading direction | `--d2` 0.28 s, `--ease-steel` |
| Machines | Start heavily and thump along in beats, then stop at once | 7 beats in 1.7 s |
| Lit headline strip | Constant speed, and it has a stop button | 55 px a second |

Curves: `--ease-steel` for heavy things, `--ease-swing` (it overshoots) for light things.

## Rules

- **HTML and CSS alone show the finished state.** A script sets the "before" state, inside `scene()` from `src/scripts/motion.ts`. So reduced motion and no JavaScript both get the complete page.
- Animate only `transform` and `opacity`. No layout reads in scroll callbacks.
- Scrolling stays the reader's: native `position: sticky` with a scrubbed ScrollTrigger. No pinning, no scroll hijacking, no smooth-scroll library.
- One big moment per page. On the home page it is the shutter and the walk into the shop.
- No endless loops, except the breathing cat, the headline strip on the home page and one ambient detail that stops off screen. Anything that moves for more than 5 seconds has a visible stop button.
- Hover has a focus equivalent and works by tap. Nothing can be read only on hover.
- Never split Arabic text. Move the whole sign.
- Horizontal movement along the reading direction multiplies by `flow()`: 1 in Arabic, -1 in English. Falling, swinging and light do not mirror.
- Smooth on a weak phone: 95% of frames under 34 ms with the processor slowed 4 times.
- With reduced motion, tall sticky scenes become normal sections without empty scroll.

**In video:** the same materials and timings. Cut on a shutter going up or down; no cross-fades, no zoom on still pictures, no camera moves except straight into a door.
