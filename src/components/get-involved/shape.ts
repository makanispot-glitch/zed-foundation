import { z } from 'astro/zod';

const text = z.string().min(1);
export const joinShape = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),
  title: text,
  lead: text,
  volunteer: z.strictObject({
    title: text,
    text,
    gainsTitle: text,
    gains: z.array(text).min(1),
    action: text,
    research: text,
    nameLabel: text,
    nameNote: text,
  }),
  careers: z.strictObject({ title: text, text, emptyTitle: text, emptyText: text, emptyAction: text, apply: text, closes: text }),
  partner: z.strictObject({ title: text, text, ideas: z.array(text).min(1), action: text, subject: text }),
  categories: z.strictObject({ 'full-time': text, 'part-time': text, contract: text, internship: text }),
});
export type JoinCopy = z.output<typeof joinShape>;
