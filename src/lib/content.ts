import { getCollection } from 'astro:content';

// Drafts are visible in `npm run dev` and excluded from production builds.
// Pages, the RSS feed and the sitemap all read content through these helpers.
const visible = (entry: { data: { draft: boolean } }) => !import.meta.env.PROD || !entry.data.draft;

// Case studies are grouped by area, in this order.
export const WORK_AREAS = ['AI', 'Cloud'] as const;

// Sorted by area (AI, then Cloud), then by `order` within the area.
export async function getWork() {
  return (await getCollection('work', visible)).sort(
    (a, b) =>
      WORK_AREAS.indexOf(a.data.area) - WORK_AREAS.indexOf(b.data.area) || a.data.order - b.data.order
  );
}

export async function getPosts() {
  return (await getCollection('writing', visible)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}
