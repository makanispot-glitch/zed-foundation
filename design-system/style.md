# Style

**Name:** ارفع الباب, in English **Open Shutter**. "ارفع الباب" is what a shopkeeper says in the morning: raise the steel shutter, the day has started.

**For a designer or an image model that has never seen it:** flat geometric vector illustration with hard-edged two-tone shading, bold silhouettes and no outlines; Egyptian hand-painted shop-sign lettering; Cairo street vernacular (corrugated shutters, striped awnings, enamel plates, palm-rib crates, black-and-white kerbs) seen straight on like a cut-paper stage set; large fields of saturated teal, sun orange, yellow, brick red and mint.

**Near it, but not it:** corporate flat people, Memphis shapes, "vintage" or distressed print, folklore ornament, isometric scenes, 3D clay.

## The idea

The foundation helps people open a small business. So the whole identity is one day on one Egyptian street, from the first shutter in the morning (home page) to closing time at sunset (footer). Each page and section is a place on it with somewhere to go in: a door, a sign, a seat.

This gives every new design the same first question: **which place on the street is this, and what there would naturally carry these words?**

| The message | The place | What carries the words |
|---|---|---|
| Three ways to get support | Three buildings side by side | Their shop signs and doors |
| Volunteer roles | The long workbench | Canvas tool rolls |
| Registration details | The public scribe's table | The sheet in his typewriter |
| News | The news stand | The front page of a paper |
| Partnership | A painted door with three locks | A tag on each key |
| No open jobs | The notice board | A hanging sign, and the cat asleep on top |

An object is chosen because it explains the message. If the drawing could be swapped for another without loss, look for a better one.

## Light

- One light source, **upper right**, outside the picture. The shaded side is always the **left**, and the underside.
- It never mirrors. English pages flip the layout and keep the light.
- An object that turns or swings keeps its light: turn its parts, not its shading. A wheel that spins is drawn without shading.
- A lamp or a doorway may throw visible light. It is a flat shape in `--glow` or `--yellow` with a hard edge.

## Thickness

Depth is always solid colour, moved. Never blurred. On a known ground the shadow is that ground's darker step. Only a drawing that stands on several grounds may use `--deep-d` at 0.25 to 0.4 opacity, with a hard edge, for its shadow on the ground.

| Thing | Edge (straight down) | Cast shadow |
|---|---|---|
| Button | `0 5px 0`, 3 px on hover, 0 when pressed | none |
| Small plate, label | `0 3px 0` or `0 4px 0` | none |
| Paper on a wall | none | `-6px 7px 0` to `-0.7rem 0.9rem 0` |
| Shop sign | `0 8px 0` | `-8px 16px 0` |
| Enamel plate on a wall | `0 4px 0` | `-9px 14px 0` |
| Painted letters | `-0.022em 0.022em 0`, then `-0.044em 0.044em 0` | none |

- The edge uses the darker step of the object. The cast shadow uses the darker step of **the wall behind it**.
- Rule of thumb for a new size: edge = 8 px on a board 100 px high; the shadow goes as far left as the edge is deep, and twice as far down.
- An object standing on the ground has a flat parallelogram shadow starting under it and reaching 15 to 25 units past its left foot.

## Silhouettes and wear

- An object must be recognised when filled with one colour. If not, change its shape before adding detail.
- Straight on, or straight from above. No three-quarter views, no perspective, except the simple slant of an awning or a pavement.
- Used, not old: a chip in the enamel, a patch in a wheel, one paw that slipped. At most one such mark per object. No grunge, no torn paper, no sepia.
- The street cat is the only character. It is orange, asleep, and appears at most once in a scene. Pigeons may sit on roofs.

## Never

| Never | Because |
|---|---|
| Gradients, glows, soft shadows, glass, blobs | Shop paint has no blends. A single one makes the whole picture look like a template. Hard colour steps are fine |
| Outlines around shapes | The edge between two paints is the line |
| Generic cards, pill tags, icons in circles, a centred title over three equal columns | They belong to no place |
| A small label above every heading, one coloured word in a headline, arrows on links, emoji | Habits of generated design |
| People shown as poor, sad or grateful; hands holding plants; hearts | We work with owners and makers |
| Stock or generated photos | Nothing here pretends to be a real event |
| Government emblems, or stamps that look official | It could mislead |
| Pyramids, camels, pharaohs, arabesque used as filler | This is a street of today |
| Cream paper with serif type, or near-black with one neon colour | Both are someone else's style |
