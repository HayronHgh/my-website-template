import type { MetadataRoute } from "next";
import { getPublishedPostListItems } from "@/lib/blog/posts";
import { getBlogArticlePath } from "@/lib/blog/slug";
import { getSiteSettings } from "@/lib/site/settings";

export const dynamic = "force-dynamic";

// Only the home page and technical articles are promoted to search engines.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ siteUrl }, posts] = await Promise.all([
    getSiteSettings(),
    getPublishedPostListItems(),
  ]);
  const latestDate = posts.map((post) => post.date).sort().at(-1);

  return [
    { url: `${siteUrl}/`, lastModified: latestDate },
    { url: `${siteUrl}/articles`, lastModified: latestDate },
    ...posts.map((post) => ({
      url: `${siteUrl}${getBlogArticlePath(post.slug)}`,
      lastModified: post.date,
    })),
  ];
}
