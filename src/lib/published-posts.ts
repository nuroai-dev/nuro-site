import { getCollection } from "astro:content";
import type { Lang } from "@/i18n/ui";

/** Shared by the homepage carousel and the blog index, including publication order. */
export async function publishedPosts(lang: Lang) {
  const posts = await getCollection(lang === "sv" ? "blogSv" : "blog", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}
