import { z } from 'astro/zod';

/** Copy of /news/ and of every article: src/content/pages/news/{ar,en}.json. */
export const newsShape = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  title: z.string(),
  lead: z.string(),
  emptyTitle: z.string(),
  emptyText: z.string(),
  emptyAction: z.string(),
  emptySecond: z.string(),
  /** The filter: its name for screen readers, and the paper that holds every kind. */
  kinds: z.string(),
  all: z.string(),
  back: z.string(),
  more: z.string(),
  lever: z.string(),
  /** What the press says after each pull, in turn. */
  leverSays: z.array(z.string()).min(1),
});
export type NewsCopy = z.output<typeof newsShape>;
