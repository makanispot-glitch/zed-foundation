/** The copy this page needs: src/content/pages/back-a-project/{ar,en}.json. */
import { z } from 'astro/zod';
import type { Trade } from '~/components/art/MarketScene.astro';

const words = z.object({ title: z.string(), text: z.string() });
const stall = words.extend({ inside: z.string() });

export const marketShape = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  title: z.string(),
  lead: z.string(),
  soon: z.string(),
  soonText: z.string(),
  peek: z.string(),
  preview: z.string(),
  stalls: z.object({ food: stall, sewing: stall, crafts: stall, services: stall, trade: stall, farming: stall }),
  needsTitle: z.string(),
  stages: z.object({ open: z.string(), backed: z.string() }),
  backAction: z.string(),
  how: z.object({ title: z.string(), steps: z.array(words).length(4) }),
  money: words,
  owner: words.extend({ action: z.string() }),
  backer: words.extend({ action: z.string(), subject: z.string() }),
});
export type MarketCopy = z.output<typeof marketShape>;

export const trades = ['food', 'sewing', 'crafts', 'services', 'trade', 'farming'] as const satisfies readonly Trade[];
