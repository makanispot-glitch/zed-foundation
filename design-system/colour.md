# Colour

Every colour is a painted surface and has one darker step for its shaded side. Values come from [`tokens.css`](tokens.css); do not add new ones in a design.

## Paints

| Paint | Face | Darker step | Used for |
|---|---|---|---|
| Teal | `--teal` `#0c4f55` | `--teal-d` `#083b40` | Steel shutters, evening walls, the second main colour |
| Light teal | `--teal-l` `#17707a` | `--teal` | The lit part of steel, corrugation, sheds |
| Deep | `--deep` `#08292c` | `--deep-d` `#041719` | All dark text, asphalt, openings, iron. Our black |
| Orange | `--orange` `#ff7a1a` | `--orange-m` `#d85c08` | The main colour: buttons, doors, floors, the cat |
| Yellow | `--yellow` `#ffc533` | `--yellow-d` `#e79d16` | Inside light, walls in the sun, brass, lettering on dark |
| Glow | `--glow` `#ffd566` | `--yellow` | Light falling on something |
| Red | `--red` `#c8371f` | `--red-d` `#8f2210` | Shop signs, bricks, enamel, stripes of the awning |
| Light red | `--red-l` `#e2563d` | `--red` | A lit edge on red only |
| Mint | `--mint` `#d9f0e6` | `--mint-d` `#aed3c5` | Morning walls, tiles, pavements |
| Dark mint | `--mint-x` `#7fb3a4` | `#5d9383` | Kerbs, plinths, shadows on mint |
| White | `--white` `#ffffff` | `--white-d` `#d3e6df` | Paper, enamel, plastic stools. Its shade is minty, never grey |
| Wood | `--wood` `#f3b155` | `--wood-d` `#c9792b` | Tables, crates, frames, boards |
| Green | `--green` `#3f9b45` | `--green-d` `#2d7633` | Leaves, and the sustainability section. Rare |

The edge under an orange **button** is `--orange-d` `#c24f04`, one step darker than the shade in drawings.

**Extra steps, in drawings only:** `#ffe0a3` lit wood and cane · `#fbe0a8` bread, clothes pegs, bristles · `#9a5a1c` dark wood, coffee · `#9c2813` the shaded side of a small red object · `#5f1509` the edge of a red object on red · `#ff9142` lit edge on orange · `#2b848d` lit lip of steel.

**Steel** is four hard steps from top to bottom: `linear-gradient(#2b848d 0 18%, #17707a 18% 66%, #083b40 66% 88%, #041719 88%)`.

## How much of each

- One field colour fills at least half of a section or poster. Then one contrasting object, then small touches of two or three others.
- Neighbouring sections never share a field colour. The home page goes mint, yellow, mint and white, orange, red, teal, dark yellow, deep teal, and the footer's orange sunset.
- Orange and yellow bring the warmth, teal holds it. Every picture has at least one warm and one teal area.
- Green fills a field only for farming or sustainability.

## Text pairs

Contrast ratios, computed. Text needs 4.5; lettering of 24 px and up needs 3.

| Text | Allowed on |
|---|---|
| `--deep` | white 15.4 · mint 12.9 · glow 11.0 · yellow 9.7 · mint-d 9.5 · wood 8.2 · yellow-d 6.8 · mint-x 6.5 · orange 5.9 |
| `--white` | deep-d 18.4 · deep 15.4 · teal-d 12.3 · teal 9.3 · red-d 8.7 · teal-l 5.8 · green-d 5.6 · red 5.2 |
| `--glow` | deep-d 13.1 · deep 11.0 |
| `--mint` | deep-d 15.4 · deep 12.9 · teal 7.8 |
| `--yellow` | deep-d 11.6 · deep 9.7 · teal-d 7.8 · teal 5.9 · red-d 5.5 |
| `--red-d` | white 8.7 · mint 7.3 · glow 6.2 · yellow 5.5 |
| `--teal` | white 9.3 · mint 7.8 · glow 6.6 · yellow 5.9 |
| `--red` | white 5.2. **Signs of 24 px and up only:** mint 4.4, glow 3.7, yellow 3.3 |

**Never for text:** white on orange 2.6 · orange on white or mint · red on teal · mint-x on white · white on yellow.

Colour is never the only sign of a state. A closed shop also says so, the current page also has a brush stroke under it.

**Focus:** a 3 px `--deep` ring 2 px away from the element, then a white ring around it, so that one of the two contrasts on any paint.
