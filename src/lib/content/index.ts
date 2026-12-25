/**
 * The only door between pages and content. To move to a database or an API,
 * rewrite the functions here and keep what they return.
 */
import { getCollection, getEntry, render, type CollectionEntry, type CollectionKey } from 'astro:content';
import type { z } from 'astro/zod';
import { useUi, type Locale } from '~/i18n';
import type { HomeCopy } from './home-schema';
import { NEWS_KINDS, PUBLICATION_KINDS } from './options';

export type { HomeCopy };
export * from './settings';

type Listed = Exclude<CollectionKey, 'home' | 'pages'>;
export type Item<K extends Listed> = CollectionEntry<K>['data'] & { id: string };

async function list<K extends Listed>(name: K, locale: Locale): Promise<Item<K>[]> {
  const all = (await getCollection(name)) as CollectionEntry<K>[];
  return all
    .map((e) => ({ ...e.data, id: e.id }) as Item<K>)
    .filter((e) => e.locale === locale && e.status === 'published')
    .sort((a, b) => a.order - b.order || newest(a, b));
}
/** The newest first; of one day, the one added last. The slug settles the rest, so that both languages agree. */
const newest = (a: Dated, b: Dated) => at(b.publishDate) - at(a.publishDate) || at(b.added) - at(a.added) || (a.slug < b.slug ? -1 : 1);
const at = (d: Date | undefined) => d?.getTime() ?? 0;
type Dated = { slug: string; publishDate?: Date | undefined; added?: Date | undefined };

export async function getHome(locale: Locale): Promise<HomeCopy> {
  const entry = await getEntry('home', locale);
  if (!entry) throw new Error(`Missing src/content/home/${locale}.json`);
  return entry.data;
}
/** Copy of an inner page, checked against the shape that page needs. */
export async function getPage<S extends z.ZodType>(name: string, locale: Locale, schema: S): Promise<z.output<S>> {
  const entry = await getEntry('pages', `${name}/${locale}`);
  if (!entry) throw new Error(`Missing src/content/pages/${name}/${locale}.json`);
  return schema.parse(entry.data);
}
export const getProgrammes = (l: Locale) => list('programmes', l);
/** The pinned ones, then the newest. Those without a date stay at the end, in their own order. */
export const getPublications = async (l: Locale) =>
  (await list('publications', l)).sort((a, b) => Number(b.pinned) - Number(a.pinned) || at(b.publishDate) - at(a.publishDate) || a.order - b.order || newest(a, b));
export const getOpportunities = (l: Locale) => list('opportunities', l);
export const getJobs = (l: Locale) => list('jobs', l);
export const getProjects = async (l: Locale) => (await list('projects', l)).filter((p) => p.consent);
export const getTeam = (l: Locale) => list('team', l);
export const getPartners = (l: Locale) => list('partners', l);
export const getImpact = (l: Locale) => list('impact', l);
export const getFaqs = (l: Locale) => list('faqs', l);
/** True while editing and in the demo build, never in the public one. The dashboard turns them off with SAMPLES=0. */
export const samplesShown = process.env['SAMPLES'] ? process.env['SAMPLES'] === '1' : import.meta.env.DEV;
/** Pinned stories, then the newest first. */
export const getNews = async (l: Locale) =>
  (await list('news', l))
    .filter((n) => samplesShown || !n.sample)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || newest(a, b));

/** One numbered page of a list, of everything or of one kind. */
export interface ListPage<T, K extends string> {
  items: T[];
  page: number;
  pages: number;
  /** How many there are on all of its pages. */
  total: number;
  kind: K | undefined;
  /** The kinds that have at least one entry, for the filter. */
  kinds: K[];
}
/** Cuts a list into pages. `first` is how many the first page takes, `rest` every other one. An empty list still has a page. */
function paged<T, K extends string>(items: T[], first: number, rest: number, kind: K | undefined, kinds: K[]): ListPage<T, K>[] {
  const pages = 1 + Math.max(Math.ceil((items.length - first) / rest), 0);
  return Array.from({ length: pages }, (_, i) => ({
    items: i ? items.slice(first + (i - 1) * rest, first + i * rest) : items.slice(0, first),
    page: i + 1,
    pages,
    total: items.length,
    kind,
    kinds,
  }));
}
/** The pages of the whole list, then those of each kind. With one kind only there is nothing to choose. */
function byKind<K extends string, T extends { category: K }>(all: T[], order: readonly K[], first: number, rest: number) {
  const kinds = order.filter((k) => all.some((n) => n.category === k));
  return [undefined, ...(kinds.length > 1 ? kinds : [])].flatMap((kind) => paged(kind ? all.filter((n) => n.category === kind) : all, first, rest, kind, kinds));
}
/** Where a page of a list lives, after `/ar`: `/news/`, `/news/page/2/`, `/news/type/event/page/2/`. */
const listPath = <R extends string>(base: R, page = 1, kind?: string) => `${base}${kind ? `type/${kind}/` : ''}${page > 1 ? `page/${page}/` : ''}` as const;

export type NewsKind = Item<'news'>['category'];
export type NewsPage = ListPage<Item<'news'>, NewsKind>;
export const NEWS_PER_PAGE = 9;
/** Every page the news needs today. A tenth story makes a second page by itself. */
export const getNewsPages = async (l: Locale): Promise<NewsPage[]> => byKind(await getNews(l), NEWS_KINDS, NEWS_PER_PAGE, NEWS_PER_PAGE);
export const newsPath = (page?: number, kind?: NewsKind) => listPath('/news/', page, kind);

export type PublicationKind = Item<'publications'>['category'];
export type PublicationsPage = ListPage<Item<'publications'>, PublicationKind>;
/** Twelve places fill whole shelves of two, three and four. The first book of page 1 takes two of them. */
export const BOOKS_PER_PAGE = 12;
export const getPublicationPages = async (l: Locale): Promise<PublicationsPage[]> => byKind(await getPublications(l), PUBLICATION_KINDS, BOOKS_PER_PAGE - 1, BOOKS_PER_PAGE);
export const publicationsPath = (page?: number, kind?: PublicationKind) => listPath('/publications/', page, kind);

export type ProgrammesPage = ListPage<Item<'programmes'>, never>;
/** The first two are the big rooms of the school; the others are doors in the corridor. */
export const ROOMS = 2;
export const DOORS_PER_PAGE = 9;
export const getProgrammePages = async (l: Locale): Promise<ProgrammesPage[]> => paged(await getProgrammes(l), ROOMS + DOORS_PER_PAGE, DOORS_PER_PAGE, undefined, []);
export const programmesPath = (page?: number) => listPath('/programs/', page);

/** `الأخبار: إعلانات، صفحة 2`: every page of a list has its own title. */
export function titleOf(locale: Locale, title: string, page: number, kind?: string) {
  const more = [kind, page > 1 && `${useUi(locale).pager.page} ${page}`].filter(Boolean).join(locale === 'ar' ? '، ' : ', ');
  return more ? `${title.replace(/\.$/, '')}: ${more}` : title;
}

/** The body of a Markdown entry as a component: `const { Content } = await getBody('news', id)`. */
export async function getBody(name: 'news' | 'publications' | 'programmes', id: string) {
  const entry = await getEntry(name, id);
  if (!entry) throw new Error(`Missing ${name}/${id}`);
  return render(entry);
}
