# Logo brief

> **Not in force.** The foundation has its logo now: see [logo.md](logo.md). Kept for reference.

For the designer who makes the new Zed Foundation logo, and for anyone who sketches it with an image model first. The Arabic version for the foundation is [logo-brief.ar.md](logo-brief.ar.md).

**The job:** a new logo that keeps the ingredients of the current one and is drawn in our style, "Open Shutter" (ارفع الباب): flat geometric vector shapes, hard two-tone shading, Egyptian shop-sign lettering. Read [style.md](style.md), and look at `screens/`, `drawings/` and `examples/`.

**The foundation:** an Egyptian nonprofit that helps people start a small business or fix a problem in the one they run. The feeling: a neighbour's shop opening in the morning. Not a bank, not a charity appeal.

## What stays and what goes

| In the current logo | In the new one |
|---|---|
| The letter Z | Stays, and leads. Recognisable in one colour |
| The sun | Stays. Best as **half a sun**, our painted trade mark: an orange half circle inside a yellow one |
| The leaf | Stays, small: one leaf in two greens. May be left out of the smallest version |
| Orange, teal, yellow, red | Stay, with the exact values below |
| The globe and the four gears | Go: too fine to read under 100 px |
| Black outlines, gradients, gloss | Go: not in our style |

The mark on the site today (`src/components/TempLogo.astro`) is a stand-in. Do not trace it.

## Geometry

- Artboard 1024 × 1024. The mark fills 864 × 864 in the middle, with 80 clear on each side.
- Flat fills only. No outlines, gradients, transparency, blur, texture or thin lines.
- Every part and every gap is at least 64 wide, which is one pixel at 16 px. In the full version the sun's rays and the leaf's vein may go down to 40.
- Two tones at most on each part: the face, and the darker step on its **left** side or underside, 15 to 25% of its width. The light comes from the **upper right**, whatever side the sun is drawn on.
- Thickness, if used: one hard step down and to the left, 40 to 50 units, in the darker colour. No other shadow.
- Straight cuts and quarter circles. Corner radius 0, or one single radius for the whole mark, up to 48.
- At most 12 shapes in the full mark and 5 in the small one.

## Colours

| | Face | Darker step |
|---|---|---|
| Orange | `#ff7a1a` | `#d85c08` |
| Teal | `#0c4f55` | `#083b40` |
| Yellow | `#ffc533` | `#e79d16` |
| Red | `#c8371f` | `#8f2210` |
| Green, leaf only | `#3f9b45` | `#2d7633` |
| Deep, for one-colour use and letters | `#08292c` | |
| White | `#ffffff` | |

At most five paints with their darker steps in the full mark, the leaf's green included. Print values (CMYK and Pantone) must be chosen by the designer with a printed proof: this orange loses its strength when a program converts it by itself.

## Lettering

- **Arabic:** مؤسسة زد. The feel of [Lalezar](fonts/): heavy, round, low joins, painted with a wide brush. A wordmark drawn for us is welcome, and better than the plain font. It must stay one natural piece of writing: joined where Arabic joins, never spaced out, stretched, cut, mirrored or fitted into Latin shapes.
- Check the letters: م joins ؤ. Then س س ة are joined, with two dots on the ة. ز has one dot, د has none, and the two never join.
- **English:** Zed Foundation. The same weight, from Lalezar's own Latin letters or drawn to match. Sentence case, not capitals.
- Both are equal. In the two-language version neither looks like a translation of the other.
- One colour for the letters: deep on light, white or mint on dark. No outline, no shadow.
- The long registered name stays out of the logo.

## Versions to make

1. The mark alone, full
2. The mark alone, small: for 32 px and less, fewer shapes
3. Arabic lockup: mark on the right, name on its left
4. English lockup: mark on the left, name on its right
5. Two-language lockup: Arabic above English, or on both sides of the mark
6. One colour: all deep, and all white. The parts are separated by gaps, not by tones
7. On dark (`#083b40`): teal parts become mint `#d9f0e6`
8. On orange: no orange part touches the ground. Use deep, white and yellow
9. On yellow: no yellow part touches the ground. Use deep, red and teal
10. App icon: the small mark on a solid field that fills the square, no rounded corners drawn

Clear space around every version: the thickness of the Z's top bar.

## Tests before delivery

- [ ] At 16 px and 24 px on a screen, the Z is still a Z
- [ ] In one colour, printed on a cheap black-and-white printer, 15 mm wide
- [ ] Embroidered on an apron pocket, 50 mm wide: no part thinner than 1.5 mm
- [ ] Painted on a shop sign 3 m wide and seen from across the street, or with your eyes half closed
- [ ] On orange, yellow, mint, dark teal and a photo
- [ ] Beside `screens/home-ar.webp`: does it look made by the same hand?
- [ ] Three people who read Arabic read مؤسسة زد at once
- [ ] An image search finds no other organisation with nearly the same mark

## Files to deliver

- **SVG** for every version: real vector shapes, all letters turned into outlines, no embedded pictures, no masks, no fonts. The mark on a square `viewBox="0 0 1024 1024"`, each colour as a plain `fill`.
- The editable source (AI, Affinity or Figma) with the letters still live.
- **PDF**, vector, for print.
- **PNG** with a transparent background: marks 1024 × 1024, lockups 2048 wide.
- One page with clear space, smallest sizes, colours (HEX, RGB, CMYK, Pantone) and wrong uses.
- A written handover of all rights to the foundation.

Names: `zed-mark.svg`, `zed-mark-small.svg`, `zed-ar.svg`, `zed-en.svg`, `zed-both.svg`, then `-white`, `-deep`, `-on-dark`, `-on-orange`, `-on-yellow`.

## Before you use an image model

- It gives you **pixels, not a logo**. Even when it offers an SVG, that is usually an automatic trace with hundreds of points. Take its picture as a sketch, choose one, then have it redrawn as clean vector shapes by hand.
- It **breaks Arabic**: letters come out unjoined, mirrored or missing dots. Ask for the mark without any text, always. The name is added later by a person who reads Arabic.
- It adds gradients and shadows when nobody asked. Reject them; do not try to correct them in the picture.
- Rights to machine-made pictures differ from country to country, and the result may look like somebody's existing logo. The human redrawing, the image search above and a check by a lawyer before registering the trademark matter.

**The font.** Lalezar is under the SIL Open Font License 1.1 (`fonts/Lalezar-OFL.txt`). It may be used and changed in a logo, commercial use included, without payment or credit. What is not allowed is selling the font by itself; a changed version of the font, given out as a font, must keep the same licence.

## Three directions, with prompts

Attach `screens/home-ar.webp` and `examples/do.svg` (as a picture) as style references. Ask for four variations at a time, square.

Our favourite is A: it draws the very words the whole identity is named after, and it gives the sun a reason to be there.

**A. The raised shutter.** The Z is a shop front: its top bar is the rolled-up shutter, its bottom bar is the doorstep, half a sun rises in the opening, and a small leaf grows on the roof.

```text
Logo mark, one bold geometric letter Z built like a small shop front. The top bar of the Z is a rolled-up corrugated steel shutter box in teal #0c4f55 with two thick horizontal slats. The diagonal is one solid orange #ff7a1a band. The bottom bar is a brick red #c8371f doorstep. Behind the diagonal, half a sun rises: an orange #ff7a1a half disc inside a larger yellow #ffc533 half disc, no face, no thin rays. One small two-tone green leaf #3f9b45 and #2d7633 grows from the left end of the top bar. Flat vector, solid fills only, hard-edged two-tone shading: each part has one darker step on its left side, light from the upper right. Thick simple shapes, at most 12 shapes, clear silhouette, readable at 16 pixels, centred on a plain white square with wide margins. Style of an Egyptian hand-painted shop sign reduced to cut paper. No text, no letters other than the Z shape, no outlines, no gradients, no shadows, no 3D, no texture, no mockup.
```

**B. The steps to an open door.** The Z is a staircase seen from the front, climbing to a lit doorway.

```text
Logo mark, one bold geometric letter Z that also reads as a short flight of steps leading up to an open door. The bottom bar is a wide brick red #c8371f step, the diagonal is a solid teal #0c4f55 stair rising to the upper right, the top bar is an orange #ff7a1a lintel. Under the right end of the lintel, a small doorway filled with flat yellow #ffc533 light. One small two-tone green leaf #3f9b45 and #2d7633 grows from the left end of the top bar. Flat vector, solid fills only, hard-edged two-tone shading with the darker step on the left side of each part, light from the upper right. Chunky parts of equal weight, at most 12 shapes, strong silhouette, readable at 16 pixels, centred on a plain white square with wide margins. No text, no people, no outlines, no gradients, no shadows, no 3D, no perspective, no mockup.
```

**C. Three sign boards and a leaf.** The Z is made of three painted boards nailed together, and a leaf has grown out of the joint.

```text
Logo mark, one bold geometric letter Z made of three flat painted wooden sign boards joined together: the top board orange #ff7a1a, the diagonal board teal #0c4f55, the bottom board brick red #c8371f. The boards overlap with clean straight cuts and have a thick hard edge below and to the left in a darker tone of the same colour. Half a sun, yellow #ffc533, is painted on the top board. One fresh two-tone green leaf #3f9b45 and #2d7633 grows out of the upper right joint. Flat vector, solid fills only, hard-edged two-tone shading, light from the upper right. At most 12 thick shapes, strong silhouette, readable at 16 pixels, centred on a plain white square with wide margins. No text, no nails, no wood grain, no outlines, no gradients, no blurred shadows, no 3D, no mockup.
```

If the tool has a field for things to avoid:

```text
text, arabic letters, words, outline, stroke, gradient, glow, soft shadow, bevel, glossy, 3d, isometric, texture, grunge, thin lines, globe, gears, hands, heart, people, circle badge, mockup, business card, watermark
```

**To correct a result:** "Fewer shapes. Make every part twice as thick. Keep the same idea." Or: "Remove all shading except one darker flat step on the left side of each part."

**Message to a human designer**

```text
Hello. We are Zed Foundation (مؤسسة زد), an Egyptian nonprofit that helps people start and grow small businesses. We need a new logo in the style of our website, which we call "Open Shutter": flat vector shapes, no outlines or gradients, one darker step on the left of each shape, Egyptian shop-sign lettering. It keeps the Z, the sun, the leaf and our orange, teal, yellow and red. The brief, colours, fonts and references are attached. Please show us three different ideas in one colour first, at 16 px, 100 px and 1000 px, then we choose one to draw in colour with the Arabic and the English name. We need SVG files with real vector shapes, and all rights handed over in writing. What would this cost, and how long would it take?
```
