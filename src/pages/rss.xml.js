import rss from "@astrojs/rss";
import { SITE_TITLE, SITE_DESCRIPTION } from "../config";
import { getPosts } from "../lib/content";
import createSlug from "../lib/createSlug";

export async function GET(context) {
  // getPosts() already excludes drafts in production builds.
  const posts = await getPosts();
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/writing/${createSlug(post.data.title, post.slug)}/`,
    })),
  });
}
