# Drawing

All drawings are vector shapes written by hand in SVG. The rules of light and thickness are in [style.md](style.md), the colours in [colour.md](colour.md). 24 finished ones are in [`drawings/`](drawings/).

## One object in four steps

![The four steps](examples/steps.svg)

The example is a coffee pot on a spirit burner (كنكة على سبرتاية). Step by step:

1. **Silhouette.** Draw it straight on, in one dark colour. Exaggerate what makes it itself: the narrow neck, the long handle. If you cannot name the object now, stop and redraw.
2. **Face colours.** One flat paint per part, from the palette. Neighbouring parts get different paints, light against dark. At most five paints in the object; a paint with its darker step counts as one.
3. **The darker left side.** On each part lay a strip of its darker step along the left edge, following the outline:
   - box, tin, door, body: 15 to 25% of the width;
   - leg, stick, post: 38% of its width;
   - shelf, rail, table top: the lower 38% of its height, along the whole length;
   - round body: a crescent on the left. Repeat the left outline, moved right by 15 to 25%.
4. **Weight and details.** A flat shadow under it, down and to the left. Then two or three details that tell a story: the foam about to rise, the iron ferrule on the handle, one painted band. Then stop.

Optional, on polished or enamelled things only: one lit strip along the right edge, up to 10% of the width, in the lighter step (`--glow` on yellow, `--red-l` on red, `--teal-l` on teal).

## Right and wrong

| Right | Wrong |
|---|---|
| ![Right](examples/do.svg) | ![Wrong](examples/dont.svg) |
| Two hard steps per part, light from the right, saturated paint, flat shadow | Outlines, gradients, blur, light from the left, washed-out colours, sparkles, thin outlined steam, a pastel circle behind it |

## Which details

Take them from the street, not from imagination:

- A shop: shutter box with its bolts, two pull handles, padlock on the handle, scalloped awning, scale hanging from the ceiling, bare bulb, broom, teal gas cylinder, white plastic stool with a glass of tea.
- Roofs: water tank, satellite dish, washing line, pigeons, pigeon loft.
- Pavement: palm-rib crates (قفص جريد), black-and-white kerb, planter made from a ghee tin, the sleeping cat.
- Work: sewing machine, public scribe's typewriter, dial telephone, rubber stamp, calculator, tool roll, keys with a tag.

Repeat with a reason: jars on a shelf differ in height, colour and label, and two pigeons face each other.

The foundation's own painted sign is **half a sun**: an orange half circle inside a yellow one. It is on the shutter, the ghee tin, the sneaker and the press. Use it where a real shop would put its trademark, once per scene.

## SVG habits

- `viewBox` starts at `0 0`, one unit is about one pixel on a desktop. A small object is 150 to 330 wide, a room about 360 × 260, a shop front 640 × 430, a strip along a wall 1200 × 330.
- The object stands on the bottom edge of its box, and its shadow may leave the box.
- Whole numbers and simple commands (`M h v l q a z`). Corner radius 2 to 12 units. About 10 to 60 shapes for an object.
- Fill only. A stroke is allowed when the thing itself is a line: rope, wire, whiskers, a cat's tail, a chair's bent wood. Then at least 3 units thick, and two strokes (darker, then lighter and thinner) make its two tones.
- No `filter`, `mask`, `linearGradient`, embedded picture or `<text>`. Words are real text laid over the drawing.
- Parts that move sit in a `<g>` with a `data-` name (`data-lid`, `data-tail`), and stand in their finished position.
- In the project: one component per object in `src/components/art/`, colours from `palette.ts` (`ink.red` gives face and shade), wood from `stick.ts`, `aria-hidden="true" focusable="false"`.
- Reuse before drawing: look through `src/components/art/` first.
