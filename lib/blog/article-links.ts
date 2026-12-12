import { getPublishedPostListItems } from "@/lib/blog/posts";
import { getBlogArticlePath } from "@/lib/blog/slug";
import { getSiteSettings } from "@/lib/site/settings";

export type ArticleLinkCard = {
  date: string;
  href: string;
  series?: string;
  summary: string;
  title: string;
};

const ARTICLE_PATH_PREFIXES = ["/articles/", "/blog/"];

function hostWithoutWww(host: string) {
  return host.toLowerCase().replace(/^www\./, "");
}

export function getArticleSlugFromHref(href: string, siteUrl: string) {
  let site: URL;
  let url: URL;

  try {
    site = new URL(siteUrl);
    url = new URL(href, site);
  } catch {
    return null;
  }

  if (hostWithoutWww(url.host) !== hostWithoutWww(site.host)) {
    return null;
  }

  const prefix = ARTICLE_PATH_PREFIXES.find((candidate) => url.pathname.startsWith(candidate));

  if (!prefix) {
    return null;
  }

  try {
    const segments = url.pathname
      .slice(prefix.length)
      .split("/")
      .filter(Boolean)
      .map((segment) => decodeURIComponent(segment));

    return segments.length > 0 ? segments.join("/") : null;
  } catch {
    return null;
  }
}

export async function resolveArticleLinkCard(href: string): Promise<ArticleLinkCard | null> {
  const [{ siteUrl }, posts] = await Promise.all([
    getSiteSettings(),
    getPublishedPostListItems(),
  ]);
  const slug = getArticleSlugFromHref(href, siteUrl);
  const post = slug ? posts.find((candidate) => candidate.slug === slug) : undefined;

  if (!post) {
    return null;
  }

  return {
    date: post.date,
    href: getBlogArticlePath(post.slug),
    series: post.series?.title,
    summary: post.summary,
    title: post.title,
  };
}
