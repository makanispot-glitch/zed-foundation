/**
 * Turned and sawn wood, lit from the right whichever way the furniture faces.
 * A stick runs from (x1, y1) down to (x2, y2); a rail lies level, lit on top.
 */
type Part = readonly [face: string, shade: string];
const n = (v: number) => Number(v.toFixed(1));

export const stick = (x1: number, y1: number, x2: number, y2: number, w: number, w2 = w): Part => [
  `M${n(x1 - w / 2)} ${n(y1)}h${n(w)}L${n(x2 + w2 / 2)} ${n(y2)}h${n(-w2)}z`,
  `M${n(x1 - w / 2)} ${n(y1)}h${n(w * 0.38)}L${n(x2 - w2 / 2 + w2 * 0.38)} ${n(y2)}h${n(-w2 * 0.38)}z`,
];
/** From (x1, y1) to (x2, y2), h thick: used for anything nearer level than upright. */
export const rail = (x1: number, y1: number, x2: number, y2: number, h: number): Part => [
  `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}v${n(h)}L${n(x1)} ${n(y1 + h)}z`,
  `M${n(x1)} ${n(y1 + h * 0.62)}L${n(x2)} ${n(y2 + h * 0.62)}v${n(h * 0.38)}L${n(x1)} ${n(y1 + h)}z`,
];
