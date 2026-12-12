import { getPublishedPostListItems } from "@/lib/blog/posts";
import { getBlogArticlePath } from "@/lib/blog/slug";
import { getSiteSettings } from "@/lib/site/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FEED_SIZE = 30;

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(date: string) {
  return new Date(`${date}T00:00:00+08:00`).toUTCString();
}

export async function GET() {
  const [{ siteUrl, siteProfile, pages }, posts] = await Promise.all([
    getSiteSettings(),
    getPublishedPostListItems(),
  ]);
  const items = [...posts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, FEED_SIZE)
    .map((post) => {
      const link = `${siteUrl}${getBlogArticlePath(post.slug)}`;
      const categories = (post.tags ?? [])
        .map((tag) => `<category>${escapeXml(tag)}</category>`)
        .join("");

      return `<item><title>${escapeXml(post.title)}</title><link>${escapeXml(link)}</link><guid isPermaLink="true">${escapeXml(link)}</guid><pubDate>${toRfc822(post.date)}</pubDate><description>${escapeXml(post.summary)}</description>${categories}</item>`;
    })
    .join("");
  const channelTitle = `${siteProfile.brandName} | ${pages.blog.metadata.title}`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(channelTitle)}</title><link>${escapeXml(`${siteUrl}/articles`)}</link><description>${escapeXml(pages.blog.metadata.description)}</description><language>zh-TW</language><atom:link href="${escapeXml(`${siteUrl}/rss.xml`)}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;

  return new Response(xml, {
    headers: {
      "Cache-Control": "public, max-age=0, s-maxage=600",
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
