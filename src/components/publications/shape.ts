import { z } from 'astro/zod';

/** Copy of /publications/ and of every publication: src/content/pages/publications/{ar,en}.json. */
export const publicationsShape = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  title: z.string(),
  lead: z.string(),
  filter: z.string(),
  all: z.string(),
  count: z.string(),
  none: z.string(),
  source: z.string(),
  published: z.string(),
  requestText: z.string(),
  more: z.string(),
  back: z.string(),
});
export type PublicationsCopy = z.output<typeof publicationsShape>;

/**
 * How many empty places the last shelf has, for each number of columns.
 * The first book takes two places when `lead` is set.
 */
export const places = (books: number, lead: boolean) =>
  ([2, 3, 4] as const).map((cols) => {
    const taken = books + (lead && books > 0 ? 1 : 0);
    return { cols, free: (cols - (taken % cols)) % cols };
  });
/** Classes of the n-th ornament: it shows where the last shelf would have a gap. */
export const ornament = (n: number, books: number, lead: boolean) =>
  places(books, lead).flatMap(({ cols, free }) => (n < free ? [`m${cols}`] : []));
