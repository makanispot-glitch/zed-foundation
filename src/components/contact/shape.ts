import { z } from 'astro/zod';

const text = z.string().min(1);
export const contactShape = z.strictObject({
  seo: z.strictObject({ title: text, description: text }),
  title: text,
  lead: text,
  whatsapp: z.strictObject({ title: text, text, action: text }),
  phone: z.strictObject({ title: text, action: text }),
  email: z.strictObject({ title: text, action: text }),
  form: z.strictObject({ title: text, text, action: text, load: text, privacy: text, loading: text, frame: text }),
  visit: z.strictObject({ title: text, action: text, open: text, closed: text }),
  official: z.strictObject({ title: text, text }),
});
export type ContactCopy = z.output<typeof contactShape>;
