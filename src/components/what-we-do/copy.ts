/** The shape of src/content/pages/what-we-do/{ar,en}.json. */
import { z } from 'astro/zod';
import type { Area } from '~/components/art/ParasolTop.astro';

const text = z.string().min(1);
const point = z.object({ title: text, text });
const area = z.object({ title: text, lead: text, points: z.tuple([point, point, point, point]) });

/** The order of the page. The keys are also the ids that other pages link to. */
export const areaKeys = ['empowerment', 'business', 'research', 'sustainability'] as const satisfies readonly Area[];

export const workShape = z.strictObject({
  seo: z.object({ title: text, description: text }),
  title: text,
  lead: text,
  areas: z.object({ empowerment: area, business: area, research: area, sustainability: area }),
  next: z.object({ title: text, action: text }),
});
export type WorkCopy = z.output<typeof workShape>;
export type AreaCopy = z.output<typeof area>;
