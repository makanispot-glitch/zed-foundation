/** The shape of src/content/pages/about/{ar,en}.json. */
import { z } from 'astro/zod';

const text = z.string().min(1);
const pair = z.object({ title: text, text });

export const aboutShape = z.strictObject({
  seo: z.object({ title: text, description: text }),
  title: text,
  lead: text,
  story: z.object({ title: text, paragraphs: z.tuple([text, text, text]) }),
  vision: pair,
  mission: pair,
  /** Six, because each one is a different sign on the wall. */
  objectives: z.object({ title: text, items: z.tuple([pair, pair, pair, pair, pair, pair]) }),
  governance: z.object({
    title: text,
    /** Board, teams, volunteers: the order is their place on the rope. */
    items: z.tuple([pair, pair, pair]),
    action: text,
  }),
  /** Headings that show up only when team members or partners are published. */
  team: text,
  partners: text,
  next: z.object({ title: text, action: text }),
});
export type AboutCopy = z.output<typeof aboutShape>;
