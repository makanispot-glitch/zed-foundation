/** The copy this page needs: src/content/pages/get-support/{ar,en}.json. */
import { z } from 'astro/zod';

const route = z.object({
  title: z.string(),
  whom: z.array(z.string()).min(1),
  then: z.array(z.string()).min(1),
  action: z.string(),
  tip: z.string(),
});
export const supportShape = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  title: z.string(),
  lead: z.string(),
  whom: z.string(),
  then: z.string(),
  routes: z.object({ idea: route, business: route, family: route }),
  whatsapp: z.string(),
  prepare: z.object({ title: z.string(), items: z.array(z.string()).min(1) }),
});
export type SupportCopy = z.output<typeof supportShape>;
export const doors = ['idea', 'business', 'family'] as const;
export type DoorName = (typeof doors)[number];
