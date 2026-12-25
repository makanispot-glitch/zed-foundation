import { getPublications, type Item } from '~/lib/content';
import { usualCover, type StandardCover } from './standard';

/**
 * The standard cover of a publication: what the dashboard chose, and the usual one for the rest.
 * It counts from the oldest, so a new publication leaves the covers of the others as they were.
 */
export async function standardOf(item: Item<'publications'>): Promise<StandardCover> {
  const all = [...(await getPublications(item.locale))].sort((a, b) => (a.publishDate?.getTime() ?? 0) - (b.publishDate?.getTime() ?? 0) || (a.slug < b.slug ? -1 : 1));
  const usual = usualCover(item.category, Math.max(all.findIndex((p) => p.slug === item.slug), 0));
  return { art: item.coverArt ?? usual.art, paint: item.coverPaint ?? usual.paint };
}
