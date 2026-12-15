import { getCollection } from 'astro:content';

// Drafts are visible in `npm run dev` and excluded from production builds.
// Pages, the RSS feed and the sitemap all read content through these helpers.
const visible = (entry: { data: { draft: boolean } }) => !import.meta.env.PROD || !entry.data.draft;

export async function getWork() {
  return (await getCollection('work', visible)).sort((a, b) => a.data.order - b.data.order);
}

export async function getPosts() {
  return (await getCollection('writing', visible)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}
