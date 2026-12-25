# Open Shutter (ارفع الباب): the design system of Zed Foundation

Start here before any visual or text work for Zed Foundation: site, social post, poster, logo, film.

## The style in five lines

1. Every page or picture is a real place on one Egyptian street, and there is always a door, a sign or a seat for the visitor.
2. Flat geometric vector drawing, no outlines: each shape has one face colour and one darker step on its left side.
3. One light, from the upper right. Thickness is a hard offset, a cast shadow is a flat shape down and to the left.
4. Big fields of saturated paint (teal, orange, yellow, red, mint) with words painted on real things: signs, walls, slates, shutters.
5. Headlines in Lalezar like a sign painter's lettering, reading text in Vazirmatn, copy in warm colloquial Egyptian Arabic and plain English.

## The ten rules that matter most

1. **Ask "what place is this?" first.** No place, no design. → [style.md](style.md)
2. **Paint, not cards.** Text sits on an object with a reason to carry text, never on a rounded white box floating on grey.
3. **Light from the upper right, in both languages.** The page mirrors in English, the light does not.
4. **No gradients, blurs, glows, glass, blobs or outlines.** Hard colour steps only.
5. **Only the colours of [colour.md](colour.md)**, at most five paints in one object.
6. **Only the text pairs listed there.** White on orange is not one of them.
7. **Never space, split, stretch or bold Arabic lettering.** → [type.md](type.md)
8. **No two neighbours alike.** Vary field colour, layout and object from one section to the next, and never make a row of identical items.
9. **No pity and no invented facts.** We draw people's tools, stock, chairs and doors, not poor people. No donate button. → [voice.md](voice.md)
10. **Everything must be readable while still.** Motion is an extra, and each material moves in its own way. → [motion.md](motion.md)

Before you hand anything over, answer [checklist.md](checklist.md).

## What is in the folder

| File | What for |
|---|---|
| [preview.html](preview.html) | The system on one page. Open it with a double click |
| [START-HERE.ar.md](START-HERE.ar.md) | For the foundation's team, in Arabic: what to send to an AI tool and what to write to it |
| [PROMPT.md](PROMPT.md) | One block to paste into any AI that cannot see these files |
| [style.md](style.md) | The idea, the light, thickness, and what never to do |
| [colour.md](colour.md) | Every colour with its job, darker step and text pairs |
| [type.md](type.md) | Lettering in Arabic and English |
| [illustration.md](illustration.md) | How to draw an object, step by step |
| [layout.md](layout.md) | Sections as places, edges, sizes, breakpoints |
| [components.md](components.md) | Buttons, links, signs, shutters, awnings, header, footer, news |
| [motion.md](motion.md) | How each material moves |
| [voice.md](voice.md) | How we write, with real examples |
| [checklist.md](checklist.md) | Yes or no questions for reviewing new work |
| [logo.md](logo.md), [logo/](logo/) | The logo, its colours on each ground, its rules |
| [logo-brief.md](logo-brief.md), [logo-brief.ar.md](logo-brief.ar.md) | The earlier logo brief, for reference |
| `examples/` | One object drawn in four steps, and the same object done right and wrong |
| `drawings/` | 24 drawings from the site as clean SVG files |
| `screens/` | Screenshots of the site |
| `fonts/` | The two font families and their licences |
| `tokens.css`, `tokens.json` | The values, for code and for design tools (W3C design tokens format) |

## Working with another AI

**It can read the project** (Claude Code, Cursor, Codex and so on): [`AGENTS.md`](../AGENTS.md) sends it here by itself. Say: "Read design-system/README.md first, then …".

**It cannot read the project** (ChatGPT, Gemini, Claude in a browser):

1. Paste the block from [PROMPT.md](PROMPT.md).
2. Attach `screens/home-ar.webp`, `screens/doors-en.webp`, `examples/steps.svg` and `examples/do.svg`.
3. Add what the task needs:

| Task | Also attach |
|---|---|
| A page or a change in code | `tokens.css`, `components.md`, `layout.md`, `motion.md`, `screens/phone-ar.webp` |
| A drawing | `illustration.md`, `colour.md` and three drawings close to the subject |
| A post or a poster | `type.md`, `screens/transparency-ar.webp`, `fonts/` |
| Text only | `voice.md` |
| The logo | `logo.md` |

4. Ask it to answer `checklist.md` about its own result, and to fix every "no".

If a tool does not accept SVG or WebP, open the file in a browser and send a screenshot.

## Changing the system

- `src/styles/tokens.css` is the only source of colours, sizes and timing. Edit it there, then run `npm run design -- tokens`.
- `tokens.css`, `tokens.json`, `fonts/`, `drawings/` and `screens/` here are generated. Anything edited by hand in them is lost.
- After a visible change on the site: `npm run demo` in one window, then `npm run design` in another. It takes about a minute.
- `npm run design -- --check` changes nothing and fails when the tokens here are out of date.
- The `.md` files, `examples/` and `preview.html` are written by hand. Each rule has one home and the others link to it. `PROMPT.md` is the only copy on purpose: update it when a rule changes.
- The logo and its rules are in [logo.md](logo.md). `logo-brief.md` is the earlier brief, kept for reference only.
