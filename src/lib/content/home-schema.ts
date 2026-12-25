import { z } from 'astro/zod';

const s = z.string().min(1);
const route = z.object({ title: s, whom: s, then: s, action: s });
const block = z.object({ title: s, text: s });

export const homeSchema = z.object({
  seo: z.object({ title: s, description: s }),
  hero: z.object({ title: s, lead: s, primary: s, secondary: s }),
  doors: z.object({ title: s, intro: s, whom: s, then: s, idea: route, business: route, family: route }),
  work: z.object({
    title: s,
    intro: s,
    audienceTitle: s,
    audience: z.array(s).min(1),
    floors: z.object({ sustainability: block, research: block, empowerment: block, business: block }),
    action: s,
  }),
  journey: z.object({
    title: s,
    intro: s,
    steps: z.object({ idea: block, study: block, training: block, papers: block, shop: block }),
    action: s,
  }),
  programmes: z.object({ title: s, calendarHint: s, calendarLabel: s, action: s, all: s }),
  publications: z.object({ title: s, intro: s, action: s, newsTitle: s }),
  trust: z.object({ title: s, official: s, action: s }),
  involved: z.object({ title: s, intro: s, volunteer: s, partner: s }),
});
export type HomeCopy = z.infer<typeof homeSchema>;
