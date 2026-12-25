/** The shape of src/content/pages/transparency/{ar,en}.json. */
import { z } from 'astro/zod';

const text = z.string().min(1);
const pair = z.object({ title: text, text });

export const transparencyShape = z.strictObject({
  seo: z.object({ title: text, description: text }),
  title: text,
  lead: text,
  registration: z.object({
    title: text,
    name: text,
    number: text,
    year: text,
    type: text,
    typeValue: text,
    country: text,
    countryValue: text,
  }),
  drawers: z.object({ title: text, text, board: pair, reports: pair, funding: pair, pending: text }),
  ask: pair.extend({ action: text, subject: text }),
});
export type TransparencyCopy = z.output<typeof transparencyShape>;

export const drawerKeys = ['board', 'reports', 'funding'] as const;
export type DrawerKey = (typeof drawerKeys)[number];

/** One published document. `size` is what a reader sees before a download: "PDF, 1.2 MB". */
export interface PublicFile {
  title: string;
  href: string;
  size?: string;
}
/** Nothing is published yet. Add files here, by language, and the drawer lists them instead of saying so. */
export const files: Record<'ar' | 'en', Record<DrawerKey, readonly PublicFile[]>> = {
  ar: { board: [], reports: [], funding: [] },
  en: { board: [], reports: [], funding: [] },
};
