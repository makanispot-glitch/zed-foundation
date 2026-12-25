import { getNews, type Item } from '~/lib/content';

/**
 * The number of a story's drawing: its place among the stories of its kind, oldest first.
 * Neighbours never get the same drawing, and a new story leaves the old ones as they were.
 */
export async function drawingOf(item: Item<'news'>): Promise<number> {
  const alike = (await getNews(item.locale)).filter((n) => n.category === item.category && !n.cover);
  alike.sort((a, b) => a.publishDate.getTime() - b.publishDate.getTime() || a.slug.localeCompare(b.slug));
  return Math.max(alike.findIndex((n) => n.slug === item.slug), 0);
}
