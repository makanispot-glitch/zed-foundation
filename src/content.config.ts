/**
 * Content schemas. Pages never import this file or `astro:content` directly:
 * they go through `~/lib/content`, so the source can move to an API later.
 * See docs/content-model.md.
 */
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { homeSchema } from '~/lib/content/home-schema';
import { entry, newsSchema, programmeSchema, publicationSchema } from '~/lib/content/schemas';

/** Tests point this at a copy: see scripts/stress.mjs. */
const base = process.env['CONTENT_DIR'] ?? './src/content';

/** Both languages share a slug, so the id is the path: `ar/education`. */
const md = (name: string) =>
  glob({ pattern: '**/*.md', base: `${base}/${name}`, generateId: ({ entry }) => entry.replace(/\.md$/, '') });
const list = (name: string) => file(`./src/content/${name}/${name}.json`);

export const collections = {
  home: defineCollection({ loader: glob({ pattern: '*.json', base: './src/content/home' }), schema: homeSchema }),
  /** Copy of the inner pages: `pages/about/ar.json`. Each page checks its own shape in getPage(). */
  pages: defineCollection({
    loader: glob({ pattern: '**/*.json', base: './src/content/pages' }),
    schema: z.looseObject({ seo: z.object({ title: z.string(), description: z.string() }) }),
  }),
  /** These three are edited in the dashboard. Their fields: src/lib/content/schemas.ts. */
  news: defineCollection({ loader: md('news'), schema: newsSchema }),
  publications: defineCollection({ loader: md('publications'), schema: publicationSchema }),
  programmes: defineCollection({ loader: md('programmes'), schema: programmeSchema }),
  opportunities: defineCollection({
    loader: md('opportunities'),
    schema: entry.extend({ category: z.enum(['volunteer', 'partner']) }),
  }),
  /** Paid roles. Empty until the foundation announces one. */
  jobs: defineCollection({
    loader: list('jobs'),
    schema: entry.extend({
      category: z.enum(['full-time', 'part-time', 'contract', 'internship']),
      location: z.string(),
      closes: z.coerce.date().optional(),
      /** Without it, applicants are asked to send an email. */
      applyUrl: z.url().optional(),
    }),
  }),
  /** Small businesses looking for backers. Empty until real owners agree to be shown. */
  projects: defineCollection({
    loader: list('projects'),
    schema: entry.extend({
      category: z.enum(['food', 'crafts', 'sewing', 'services', 'trade', 'technology', 'farming']),
      owner: z.string().optional(),
      area: z.string().optional(),
      needs: z.array(z.string()).default([]),
      stage: z.enum(['open', 'backed']).default('open'),
      /** The owner agreed in writing to be shown. Entries without it never reach a page. */
      consent: z.boolean().default(false),
    }),
  }),
  team: defineCollection({ loader: list('team'), schema: entry.extend({ role: z.string() }) }),
  partners: defineCollection({ loader: list('partners'), schema: entry.extend({ url: z.url().optional() }) }),
  impact: defineCollection({
    loader: list('impact'),
    schema: entry.extend({ value: z.number(), unit: z.string(), source: z.string(), asOf: z.coerce.date() }),
  }),
  faqs: defineCollection({ loader: list('faqs'), schema: entry }),
};
