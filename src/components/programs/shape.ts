import { z } from 'astro/zod';

/** Copy of /programs/ and of every programme page: src/content/pages/programs/{ar,en}.json. */
export const programsShape = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  title: z.string(),
  lead: z.string(),
  highlights: z.string(),
  glossary: z.string(),
  more: z.string(),
  back: z.string(),
  facebook: z.string(),
  ask: z.string(),
  askSubject: z.string(),
});
export type ProgramsCopy = z.output<typeof programsShape>;
