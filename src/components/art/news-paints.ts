/** The paints of the news drawings, and which drawing a story gets. */
export interface Paint {
  /** Each surface: lit colour, then its shaded step (and the deepest one for steel). */
  wall: readonly [string, string];
  steel: readonly [string, string, string];
  floor: readonly [string, string];
  pop: readonly [string, string];
  night: readonly [string, string];
}
const mint: Paint = { wall: ['#d9f0e6', '#aed3c5'], steel: ['#17707a', '#0c4f55', '#083b40'], floor: ['#0c4f55', '#083b40'], pop: ['#ff7a1a', '#d85c08'], night: ['#0c4f55', '#083b40'] };
const red: Paint = { wall: ['#c8371f', '#9c2813'], steel: ['#d9f0e6', '#aed3c5', '#7fb3a4'], floor: ['#aed3c5', '#7fb3a4'], pop: ['#ffc533', '#e79d16'], night: ['#8f2210', '#5f1509'] };
const yellow: Paint = { wall: ['#ffc533', '#e79d16'], steel: ['#0c4f55', '#083b40', '#041719'], floor: ['#d9f0e6', '#aed3c5'], pop: ['#c8371f', '#9c2813'], night: ['#08292c', '#041719'] };
const orange: Paint = { wall: ['#ff7a1a', '#d85c08'], steel: ['#d9f0e6', '#aed3c5', '#7fb3a4'], floor: ['#08292c', '#041719'], pop: ['#17707a', '#0c4f55'], night: ['#083b40', '#041719'] };
const teal: Paint = { wall: ['#17707a', '#0c4f55'], steel: ['#ffc533', '#e79d16', '#c24f04'], floor: ['#aed3c5', '#7fb3a4'], pop: ['#c8371f', '#9c2813'], night: ['#08292c', '#041719'] };

/** A paint never matches the paper that its kind is printed on. */
const sets = {
  news: [teal, orange, mint, red, yellow],
  announcement: [teal, red, mint, orange],
  event: [yellow, teal, red, orange],
  story: [orange, mint, teal, yellow, red],
} as const satisfies Record<string, readonly Paint[]>;
export type CoverKind = keyof typeof sets;

/** FNV-1a: used when nobody has counted the stories. */
const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5) >>> 7;

/** Three drawings against four or five paints: at least twelve numbers in a row all differ. */
export function dress(slug: string, kind: CoverKind, no = hash(slug)) {
  const set = sets[kind];
  return { scene: no % 3, paint: set[no % set.length] ?? teal, turned: no % 2 === 1 };
}
