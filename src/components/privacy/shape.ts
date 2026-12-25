/** The copy this page needs: src/content/pages/privacy/{ar,en}.json. */
import { z } from 'astro/zod';

export const privacyShape = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  title: z.string(),
  draft: z.string(),
  lead: z.string(),
  sections: z.array(z.object({ title: z.string(), paragraphs: z.array(z.string()).min(1) })).min(1),
});
export type PrivacyCopy = z.output<typeof privacyShape>;
