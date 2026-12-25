/**
 * The fields of programmes, publications and news. The site checks its files with these at build time,
 * and the dashboard (admin/) checks a form with the same ones before it writes a file.
 */
import { z } from 'astro/zod';
import { COVER_ARTS, COVER_PAINTS, LIMITS, LINK_KINDS, MAX_LINKS, NEWS_KINDS, PROGRAMME_KINDS, PUBLICATION_KINDS, RESERVED_SLUGS, STATES, STOLEN } from './options.ts';

/** Fields every entry shares. */
export const entry = z.object({
  /** Links the Arabic and English versions of one entry. */
  translationKey: z.string(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Lowercase English words joined with hyphens')
    .refine((s) => !(RESERVED_SLUGS as readonly string[]).includes(s), 'This word is used by the list pages'),
  locale: z.enum(['ar', 'en']),
  status: z.enum(['draft', 'published']).default('draft'),
  title: z.string().min(1),
  summary: z.string().min(1),
  order: z.number().default(100),
  category: z.string(),
  /** A picture kept on the site itself, under public/media/. */
  cover: z.object({ src: z.string().startsWith('/'), alt: z.string() }).optional(),
  publishDate: z.coerce.date().optional(),
  updatedDate: z.coerce.date().optional(),
  /** When the entry was made. Of two entries with one date the later one comes first. */
  added: z.coerce.date().optional(),
  seo: z.object({ title: z.string().optional(), description: z.string().optional() }).optional(),
});

/** A page or a file somewhere else: a photo album, a post, the publication on Google Drive. */
export const link = z.object({
  kind: z.enum(LINK_KINDS),
  url: z.url({ protocol: /^https?$/ }).refine((u) => !u.toLowerCase().includes(STOLEN), 'The old, stolen address'),
  /** Instead of the usual word for this kind. */
  label: z.string().max(LIMITS.label).optional(),
});
export type OutsideLink = z.output<typeof link>;
const links = z.array(link).max(MAX_LINKS).default([]);

/** An unfinished draft may miss its words. A published entry may not. */
const words = { title: z.string(), summary: z.string() };
const finished = (e: { status: string; title: string; summary: string }, ctx: z.RefinementCtx) => {
  if (e.status !== 'published') return;
  for (const path of ['title', 'summary'] as const) if (!e[path].trim()) ctx.addIssue({ code: 'custom', path: [path], message: 'Missing' });
};

export const newsSchema = entry
  .extend({
    ...words,
    category: z.enum(NEWS_KINDS),
    publishDate: z.coerce.date(),
    /** Stays before newer stories until it is taken off. */
    pinned: z.boolean().default(false),
    links,
    /** Made up to show the design. Only `npm run dev` and `npm run demo` show it; a public build never does. */
    sample: z.boolean().default(false),
  })
  .superRefine(finished);

export const publicationSchema = entry
  .extend({
    ...words,
    category: z.enum(PUBLICATION_KINDS),
    /** Stands first on the shelf, in the big place. */
    pinned: z.boolean().default(false),
    /** The words on the drawn cover, when the title is too long for it. */
    shortTitle: z.string().optional(),
    /** The report a reading is based on. */
    source: z.string().refine((s) => !s.toLowerCase().includes(STOLEN), 'This address was stolen').optional(),
    /** One of the standard covers. Without them the site chooses. A `cover` picture goes before both. */
    coverArt: z.enum(COVER_ARTS).optional(),
    coverPaint: z.enum(COVER_PAINTS).optional(),
    /** Without a link of the kind `file` the site offers "request a copy". */
    links,
  })
  .superRefine(finished);

export const programmeSchema = entry
  .extend({
    ...words,
    category: z.enum(PROGRAMME_KINDS),
    state: z.enum(STATES).optional(),
    highlights: z.array(z.string()).default([]),
    glossary: z.array(z.object({ term: z.string(), meaning: z.string() })).default([]),
    /** The foundation's own Facebook page, on a button. */
    link: z.enum(['facebook']).optional(),
    links,
  })
  .superRefine(finished);
