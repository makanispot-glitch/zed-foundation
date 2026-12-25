/**
 * Where each story hangs, so that no number of stories leaves a hole on the wall.
 * `wide` is the three-column wall of a big screen, `mid` the two-column wall of a tablet.
 */
export interface Place {
  wide: 'lead' | 'across' | 'half' | 'third';
  mid: 'both' | 'one';
}
export function places(n: number, front: boolean): Place[] {
  const list: Place[] = Array.from({ length: n }, () => ({ wide: 'third', mid: 'one' }));
  const [first] = list;
  if (!first) return list;
  const halves = (from: number, count: number) => list.slice(from, from + count).forEach((p) => (p.wide = 'half'));
  const last = list[n - 1] ?? first;
  if (front) {
    const rest = n - 1;
    first.mid = 'both';
    if (rest % 2) last.mid = 'both';
    // The lead takes two by two with two stories beside it, or the whole width.
    first.wide = rest % 3 === 0 ? 'across' : 'lead';
    if (rest > 1 && rest % 3 === 1) halves(3, 2);
  } else {
    if (n % 2) first.mid = 'both';
    if (n === 1) first.wide = 'across';
    else halves(0, n % 3 === 1 ? 4 : n % 3 === 2 ? 2 : 0);
  }
  return list;
}
