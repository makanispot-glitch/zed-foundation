/**
 * The standard covers: six drawings, each in five paints, for a publication without a picture of its own.
 * The title goes on the upper 160 units, so every subject stays below them. 300 by 400, light from the upper right.
 * Plain strings and no imports but types and lists: the dashboard loads this file to show the same covers.
 */
import { COVER_ARTS, COVER_PAINTS, type CoverArt, type CoverPaint, type PublicationKind } from '../../../lib/content/options.ts';

type Pair = readonly [face: string, shade: string];
const teal: Pair = ['#0c4f55', '#083b40'];
const red: Pair = ['#c8371f', '#9c2813'];
const orange: Pair = ['#ff7a1a', '#d85c08'];
const yellow: Pair = ['#ffc533', '#e79d16'];
const mint: Pair = ['#d9f0e6', '#aed3c5'];
const white: Pair = ['#ffffff', '#d3e6df'];
const wood: Pair = ['#f3b155', '#c9792b'];
const green: Pair = ['#3f9b45', '#2d7633'];

interface Paint {
  sky: string;
  /** The sky one step away, for rays, houses and a wall behind. */
  far: string;
  text: string;
  /** The main object, the second one, the small one. */
  a: Pair;
  b: Pair;
  c: Pair;
}
const paints: Record<CoverPaint, Paint> = {
  mint: { sky: '#d9f0e6', far: '#aed3c5', text: '#08292c', a: teal, b: orange, c: yellow },
  teal: { sky: '#17707a', far: '#0c4f55', text: '#ffffff', a: red, b: yellow, c: mint },
  yellow: { sky: '#ffc533', far: '#ffd566', text: '#08292c', a: teal, b: red, c: white },
  red: { sky: '#c8371f', far: '#9c2813', text: '#ffffff', a: teal, b: yellow, c: mint },
  orange: { sky: '#ff7a1a', far: '#ff9142', text: '#08292c', a: teal, b: white, c: yellow },
};

const path = (fill: string, d: string) => `<path fill="${fill}" d="${d}"/>`;
const rect = (fill: string, x: number, y: number, w: number, h: number) => path(fill, `M${x} ${y}h${w}v${h}h-${w}z`);
const disc = (fill: string, x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
/** A box with its shaded left side. */
const box = (x: number, y: number, w: number, h: number, [face, shade]: Pair, side = 0.18) => rect(face, x, y, w, h) + rect(shade, x, y, Math.round(w * side), h);
/** A shelf or a table top: shaded along its lower part. */
const board = (x: number, y: number, w: number, h: number, [face, shade]: Pair) => rect(face, x, y, w, h) + rect(shade, x, y + Math.round(h * 0.62), w, Math.round(h * 0.38));
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const pavement = rect('#7fb3a4', -10, 378, 320, 4) + rect('#aed3c5', -10, 382, 320, 18);

/** `rtl`: things that go forward go to the left. The light does not turn. */
type Draw = (p: Paint, rtl: boolean) => string;

/** A book standing open like a shop, with the morning behind it. */
const book: Draw = (p) => {
  const page = p.b === white ? yellow[0] : p.b[0];
  return [
    ...range(8).map((i) => `<path fill="${p.far}" transform="rotate(${-84 + i * 24} 150 330)" d="M150 330L118-80h64z"/>`),
    disc(page, 150, 292, 86),
    path('#aed3c5', 'M150 262Q92 226 26 244v118q66-14 124 14z'),
    path('#d3e6df', 'M150 262q58-36 124-18v118q-66-14-124 14z'),
    path('#d9f0e6', 'M150 256Q96 222 36 236v118q60-10 114 18z'),
    path('#fff', 'M150 256q54-34 114-20v118q-60-10-114 18z'),
    path('#ffc533', 'M188 262q22-9 44-10v98q-22 0-44 7z'),
    path('#d85c08', 'M210 260l22-8v98l-22 12z'),
    path('#ff7a1a', 'M213 260l19-8v98l-19 11z'),
    path('#aed3c5', 'M58 262q36-2 70 14v7q-34-16-70-14zM58 284q36-2 70 14v7q-34-16-70-14zM58 306q24-1 48 7v7q-24-8-48-7z'),
    path(p.a[0], 'M14 252h12v122q66-14 124 14 58-28 124-14V252h12v138H164q-14 12-28 0H14z'),
    path(p.a[1], 'M14 252h5v138h-5zM14 384h122q14 12 28 0h122v6H164q-14 12-28 0H14z'),
  ].join('');
};

/** A shop in the morning: the shutter halfway up, the light on, goods on the counter. */
const shutter: Draw = (p) => {
  const steel = p.a === teal ? { lit: '#17707a', face: teal[0], dark: teal[1] } : { lit: '#e2563d', face: red[0], dark: red[1] };
  return [
    // the wall of the shop, and its plinth
    ...range(5).map((r) => range(5).map((c) => rect(p.far, c * 74 - 24 + (r % 2) * 34, 196 + r * 40, 30, 7)).join('')),
    // the opening
    rect('#041719', 42, 200, 216, 184),
    rect('#ffd566', 52, 208, 196, 174),
    rect('#ffc533', 52, 208, 34, 174),
    // counter and goods
    box(94, 298, 24, 34, red),
    rect('#fff', 98, 308, 20, 12),
    box(126, 288, 18, 44, green),
    rect('#ffc533', 129, 304, 15, 14),
    box(154, 304, 34, 28, white),
    rect('#ff7a1a', 160, 312, 28, 9),
    disc(orange[1], 208, 322, 11),
    disc(orange[0], 210, 321, 9),
    disc(orange[1], 226, 322, 11),
    disc(orange[0], 228, 321, 9),
    board(72, 332, 176, 13, wood),
    box(80, 345, 160, 37, orange, 0.12),
    // slats, down to the pull bar
    ...range(4).map((i) => rect(steel.face, 52, 208 + i * 17, 196, 17) + rect(steel.lit, 52, 208 + i * 17, 196, 4) + rect(steel.dark, 52, 219 + i * 17, 196, 6)),
    board(48, 276, 204, 12, white),
    rect('#041719', 100, 288, 22, 5),
    rect('#041719', 178, 288, 22, 5),
    // box over it
    rect('#041719', 34, 206, 232, 6),
    board(34, 180, 232, 26, [steel.face, steel.dark]),
    rect(steel.lit, 34, 180, 232, 4),
    disc('#d3e6df', 44, 192, 3),
    disc('#d3e6df', 256, 192, 3),
    pavement,
  ].join('');
};

/** Numbers as a greengrocer shows them: one crate, two crates, three. */
const crates: Draw = (p, rtl) => {
  const xs = rtl ? [204, 112, 20] : [20, 112, 204];
  const crate = (x: number, y: number) =>
    [
      rect(wood[1], x, y, 78, 46),
      rect('#5a3510', x + 9, y + 9, 60, 28),
      ...range(3).map((i) => rect(wood[0], x + 8, y + 3 + i * 15, 70, 10)),
      rect(wood[1], x + 8, y + 9, 70, 4) + rect(wood[1], x + 8, y + 24, 70, 4),
      box(x, y, 11, 46, wood, 0.4),
      box(x + 67, y, 11, 46, wood, 0.4),
    ].join('');
  const fruit = (x: number, y: number, [face, shade]: Pair) => range(3).map((i) => disc(shade, x + 17 + i * 22, y - 4, 12) + disc(face, x + 19 + i * 22, y - 5, 10)).join('');
  const sun = p.b === white ? yellow : p.b;
  return [
    disc(p.far, 150, 300, 124),
    disc(sun[0], 150, 300, 98),
    rect('#041719', -10, 372, 320, 8),
    fruit(xs[0]!, 330, p.sky === red[0] ? yellow : red),
    crate(xs[0]!, 330),
    fruit(xs[1]!, 284, green),
    crate(xs[1]!, 330) + crate(xs[1]!, 284),
    fruit(xs[2]!, 238, orange),
    crate(xs[2]!, 330) + crate(xs[2]!, 284) + crate(xs[2]!, 238),
    pavement,
  ].join('');
};

/** Which way to go: three street signs on one post, and the houses at the end of the road. */
const signpost: Draw = (p, rtl) => {
  const sign = (y: number, w: number, on: boolean, [face, shade]: Pair, ink: string) => {
    // `on`: it points along the reading direction.
    const left = on === rtl;
    const x = left ? 150 - w * 0.62 : 150 - w * 0.38;
    const d = left ? `M${x} ${y + 21}l20-21h${w - 20}v42h-${w - 20}z` : `M${x} ${y}h${w - 20}l20 21-20 21h-${w - 20}z`;
    const low = left ? `M${x} ${y + 21}l20 21h${w - 20}v6h-${w - 20}l-20-21z` : `M${x} ${y + 42}h${w - 20}l20-21v6l-20 21h-${w - 20}z`;
    const from = left ? x + 34 : x + 18;
    return path(shade, low) + path(face, d) + rect(ink, from, y + 12, w * 0.52, 7) + rect(ink, from, y + 25, w * 0.34, 7);
  };
  return [
    path(p.far, 'M-10 290h44v-26h40v44h30v-70h46v52h34v-34h42v56h30v-40h54v110H-10z'),
    path(p.sky, 'M46 278h12v14H46zM118 254h10v14h-10zM118 280h10v14h-10zM196 276h12v14h-12zM268 290h12v14h-12z'),
    rect('#08292c', -10, 372, 320, 28),
    rect('#fff', 20, 386, 60, 5) + rect('#fff', 120, 386, 60, 5) + rect('#fff', 220, 386, 60, 5),
    path('#041719', 'M128 372h40l-8 10h-50z'),
    box(143, 176, 14, 198, white, 0.4),
    box(134, 360, 32, 14, teal, 0.2),
    disc('#e79d16', 150, 173, 11) + disc('#ffc533', 152, 171, 9),
    sign(194, 170, true, p.b, p.b === red ? '#fff' : '#08292c'),
    sign(250, 150, false, p.a, '#fff'),
    sign(306, 132, true, p.c, '#08292c'),
  ].join('');
};

/** Paperwork, done: a file, a sheet with its stamp, and the lamp still on. */
const desk: Draw = (p) =>
  [
    rect(p.far, -10, 250, 320, 8),
    // the light of the lamp, a flat shape
    path(p.sky === '#ffc533' ? '#ffe0a3' : '#ffd566', 'M196 226h64l34 112H150z'),
    // two files standing
    box(30, 222, 34, 116, p.a),
    rect('#fff', 42, 238, 16, 34) + disc('#041719', 50, 314, 6),
    box(66, 236, 30, 102, p.b),
    rect(p.b === white ? '#ff7a1a' : '#fff', 76, 250, 14, 28) + disc('#041719', 83, 316, 5),
    // the lamp
    path('#083b40', 'M242 182h8v26h-8z'),
    path(red[1], 'M206 226q4-24 40-24v24z') + path(red[0], 'M214 226q4-24 32-24 28 0 32 24z'),
    path('#fff', 'M228 226h36q-4 10-18 10t-18-10z'),
    path('#041719', 'M284 338v-116q0-44-36-44v8q28 0 28 36v116z') + rect('#041719', 262, 330, 34, 8),
    // a sheet, and the stamp on it
    path('#aed3c5', 'M104 338l12-18h112l12 18z') + path('#fff', 'M112 336l10-14h100l10 14z'),
    path(red[1], 'M146 322h44v-12h-44z') + path(red[0], 'M154 322h36v-12h-36z'),
    path('#c9792b', 'M160 310v-16q-8-6-8-15 0-14 16-14 16 0 16 14 0 9-8 15v16z') + path('#f3b155', 'M167 310v-17q-7-6-7-14 0-11 11-14 13 2 13 14 0 9-8 15v16z'),
    board(-10, 338, 320, 18, wood),
    rect('#9a5a1c', -10, 356, 320, 5) + rect(wood[1], -10, 361, 320, 40),
    rect(wood[0], 26, 368, 112, 40) + rect(wood[0], 162, 368, 112, 40),
    disc('#083b40', 82, 386, 6) + disc('#083b40', 218, 386, 6),
  ].join('');

/** Talk over tea: a small table, a chair on each side, and the lights of the street. */
const chairs: Draw = (p) => {
  const lamp = (x: number, y: number) => rect('#041719', x - 4, y - 9, 8, 8) + disc('#e79d16', x, y + 6, 9) + disc('#ffd566', x + 2, y + 5, 7);
  const line = (c: string, w: number, d: string) => `<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" d="${d}"/>`;
  // Bent wood: a dark line, then a lighter and thinner one on its right.
  const bent = (d: string, d2: string, [face, shade]: Pair) => line(shade, 9, d) + line(face, 5, d2);
  const chair = (x: number, back: -1 | 1, c: Pair) => {
    const b = x + back * 28;
    return [
      bent(`M${b} 316v-62q${-back * 4}-26 ${-back * 18}-26`, `M${b + 1} 316v-62q${-back * 4}-26 ${-back * 18}-26`, c),
      bent(`M${b} 320l${back * 6} 56`, `M${b + 1} 320l${back * 6} 56`, c),
      bent(`M${x - back * 24} 320l${-back * 5} 56`, `M${x - back * 24 + 1} 320l${-back * 5} 56`, c),
      board(x - 34, 312, 68, 11, c),
    ].join('');
  };
  const tea = (x: number) => path('#d3e6df', `M${x} 262h20l-3 26H${x + 3}z`) + path('#8f2210', `M${x + 2} 269h16l-2 17H${x + 4}z`) + rect('#fff', x + 13, 262, 4, 24);
  const seat = p.a;
  return [
    `<path fill="none" stroke="#041719" stroke-width="3" d="M-6 172Q76 206 150 178T306 176"/>`,
    lamp(40, 193) + lamp(104, 195) + lamp(196, 180) + lamp(258, 183),
    ...range(6).map((i) => rect(p.far, i * 56 - 10, 344, 28, 34)),
    chair(58, -1, seat),
    chair(242, 1, seat),
    // the table
    box(144, 298, 12, 76, white, 0.4),
    path('#aed3c5', 'M112 378l32-12h12l32 12z') + path('#fff', 'M124 378l22-10h10l28 10z'),
    path(p.b[1], 'M94 288h112v14l-8 6h-96l-8-6z') + path(p.b[0], 'M94 286h112v10H94z'),
    tea(112) + tea(168),
    path('#083b40', 'M140 286v-22h22v22z') + path('#17707a', 'M145 286v-22h17v22z') + path('#083b40', 'M162 268l12-6v6l-12 8zM144 260h14v4h-14z'),
    pavement,
  ].join('');
};

const arts: Record<CoverArt, Draw> = { book, shutter, crates, signpost, desk, chairs };

export interface StandardCover {
  art: CoverArt;
  paint: CoverPaint;
}
/** The drawing without its title, as the inside of an SVG with the view box `0 0 300 400`. */
export function drawCover({ art, paint }: StandardCover, rtl: boolean): { svg: string; text: string } {
  const p = paints[paint];
  // The wall goes on above: a wide or a tall frame shows more of it.
  return { svg: rect(p.sky, -100, -200, 500, 600) + arts[art](p, rtl), text: p.text };
}

/** The drawing that says what each kind is, then the second choice. */
const usual: Record<PublicationKind, readonly [CoverArt, CoverArt]> = {
  guide: ['signpost', 'shutter'],
  reading: ['book', 'chairs'],
  research: ['crates', 'book'],
  policy: ['desk', 'signpost'],
  report: ['crates', 'desk'],
  booklet: ['shutter', 'chairs'],
};
/** What a publication gets when nobody chose. `no` is its place among the others, so that neighbours differ. */
export const usualCover = (kind: PublicationKind, no: number): StandardCover => ({
  art: usual[kind][no % 2] ?? COVER_ARTS[0],
  paint: COVER_PAINTS[(no * 2) % COVER_PAINTS.length] ?? COVER_PAINTS[0],
});
