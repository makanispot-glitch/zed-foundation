/**
 * The choices of the three sections the foundation edits by itself: programmes, publications and news.
 * The site and the dashboard (admin/) both read this file. No imports here: Node loads it as it is.
 * The words for each choice are in src/i18n/ui.ts, under the same names.
 */
export const PROGRAMME_KINDS = ['training', 'campaign', 'project', 'support'] as const;
export const PUBLICATION_KINDS = ['guide', 'reading', 'research', 'policy', 'report', 'booklet'] as const;
export const NEWS_KINDS = ['news', 'announcement', 'event', 'story'] as const;

/** Where a programme stands. Left out when it does not matter. */
export const STATES = ['running', 'done'] as const;

/** What a link leads to. The word on the plate comes from this. */
export const LINK_KINDS = ['file', 'photos', 'facebook', 'video', 'website', 'form', 'other'] as const;
export const MAX_LINKS = 8;

/** Standard covers for publications without a picture: a drawing and a paint. See components/art/covers/standard.ts */
export const COVER_ARTS = ['book', 'shutter', 'crates', 'signpost', 'desk', 'chairs'] as const;
export const COVER_PAINTS = ['mint', 'teal', 'yellow', 'red', 'orange'] as const;

export type LinkKind = (typeof LINK_KINDS)[number];
export type PublicationKind = (typeof PUBLICATION_KINDS)[number];
export type CoverArt = (typeof COVER_ARTS)[number];
export type CoverPaint = (typeof COVER_PAINTS)[number];

/** Search engines cut longer ones, and scripts/verify.mjs refuses them. */
export const LIMITS = { title: 110, shortTitle: 40, summaryMin: 20, summary: 170, label: 40, highlight: 90, highlights: 6 } as const;

/** Words a slug may not be: they are the first part of the list pages. */
export const RESERVED_SLUGS = ['page', 'type'] as const;

/** The foundation's old address was stolen. Put together here so that no file contains it. */
export const STOLEN = ['zedfoundation', 'eg'].join('-');
