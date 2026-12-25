/** Page numbers to show, `null` for a gap: the first, the last, and the ones around this page. At most seven. */
export function pageWindow(page: number, pages: number): (number | null)[] {
  if (pages < 2) return [];
  const near = page <= 3 ? [2, 3, 4] : page >= pages - 2 ? [pages - 3, pages - 2, pages - 1] : [page - 1, page, page + 1];
  const shown = [1, ...near.filter((n) => n > 1 && n < pages), pages];
  return shown.flatMap((n, i) => {
    const before = shown[i - 1] ?? n - 1;
    // A gap that would hide a single page shows that page.
    return n - before === 2 ? [n - 1, n] : n - before > 2 ? [null, n] : [n];
  });
}
