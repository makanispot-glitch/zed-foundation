# Layout

## Sections are places

A page is a walk. Each section is one place seen straight on or from above, it fills the full width with its own field colour, and it has its own layout. The words take their places from the architecture: the title on the sign, the text on the wall, the button on the counter or the doorstep.

What the site already uses, so that new work does not repeat it next door:

| Page | Places |
|---|---|
| Home | Shop front and shutter · three doors · a building cut open, four floors · the road with a growing handcart · brick wall with posters · newspaper kiosk at dusk · enamel plates under a street lamp · street café |
| About | Freshly painted wall and the painter's cradle · cloth banner · two signs · workshop wall with six signs · hoisting a sign |
| What we do | Market from a balcony, four parasols · round table · ledger on a counter · plan of the neighbourhood · watered field · doormat |
| Programmes | School yard · blackboard · painted staircase · corridor of classroom doors |
| Publications | Wall-high bookcase · open book on a reading table |
| Join us | Entrance hall with pegs · workbench · an apron · notice board · door with three locks |
| Get support | Porter's key board · three doors up close |
| Back a project | Market lane of six shutters · a sheet taped to a closed one |
| Transparency | Public scribe on the pavement · filing cabinet · airmail envelope |
| Contact | Telephone shop · squared paper · paper map · telephone book |
| News | News stand and its front page · printing press when there is no news |

## Edges between fields

Fields meet at a built edge that belongs to the lower or upper place, never at a bare line, a wave or a white gap.

| Edge | Values |
|---|---|
| Kerb | Blocks of 3.2rem, 0.8 to 0.9rem high: `repeating-linear-gradient(to left, var(--white) 0 3.2rem, var(--teal-d) 3.2rem 6.4rem)`; at night `--mint-d` and `--teal` |
| Pavement | `linear-gradient(var(--mint-x) 0 4px, var(--mint-d) 4px)`, 3 to 5rem high |
| Cornice | `linear-gradient(var(--white) 0 0.55rem, var(--mint-d) 0.55rem 0.9rem, var(--mint-x) 0.9rem)`, 1.5rem high, with its shadow `0 0.8rem 0` in the darker step of the wall |
| Roof slab | 14 px, light step on top, 6 px wider than the wall on both sides |
| Skirting | A darker band 3 to 4rem high with a 5 px line on top |
| Awning | See [components.md](components.md). Reserved for shops and for the end of the page |

## Space

Values are in [`tokens.css`](tokens.css).

- Side margin: `--edge` (16 to 56 px). Text never touches it, paint always runs past it to the screen edge.
- Steps: `--s1` 8, `--s2` 16, `--s3` 24, `--s4` 32 to 48, `--s5` 48 to 88, `--s6` 72 to 136 px. Inside a sign: 8 to 24. Between a title and its text: 8 to 16. Between groups: `--s4`. Above and below a section: `--s5`.
- Content is at most `--wide` (90rem) wide; the field is not limited.
- Corners: `--r` (0.35rem) on plates and buttons, none on walls, papers and signs, up to 1.1rem on a big enamel plate. No circles or capsules, unless the thing is round in life.
- Asymmetry by default. Centre only what hangs from the middle: a sign, a doormat.
- Leave one large calm area of pure field colour in each view.

## Sizes of screen

- Design at **360 px** first. Main steps: `40rem` (640 px) and `60rem` (960 px). Add another only when one element needs it.
- Check at 360, 768, 1024, 1440 and 1920. Nothing may overflow at 320.
- A phone gets its own arrangement: buildings one after another down the street, each with its own silhouette. Not the desktop picture made smaller.
- Touch targets are at least 44 × 44 px.

## Two directions

- Arabic is designed first, right to left. English mirrors the layout with logical properties (`inset-inline-start`, `margin-inline`, `padding-inline`).
- `left` and `right` are used only for light, shadow and the inside of a drawing.

## Outside the website

- **Social post (1080 × 1350 or 1080 × 1080):** one field colour, one object that explains the message, lettering on it of at least 110 px, one line of text of at least 38 px. Kerb or pavement along the bottom. The name مؤسسة زد small in the lower corner on the reading side. Keep 72 px clear at the sides.
- **Poster:** a real thing in the street: a shop sign, a shutter, a theatre board. Lettering takes at least a third of the height. One action only, on one plate.
- **Slide:** one place per slide, one sentence on a sign.
