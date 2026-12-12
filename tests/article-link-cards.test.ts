import { describe, expect, it } from "vitest";
import { getArticleSlugFromHref } from "@/lib/blog/article-links";
import { markdownToHtml } from "@/lib/blog/markdown";

const site = "https://www.example.com";

describe("article link slugs", () => {
  it.each([
    ["/articles/Series/my-post", "Series/my-post"],
    ["/articles/Series/my-post/#section", "Series/my-post"],
    ["https://example.com/blog/Series/my-post?x=1", "Series/my-post"],
    ["https://www.example.com/articles/%E4%B8%AD%E6%96%87/post", "中文/post"],
  ])("reads %s", (href, slug) => {
    expect(getArticleSlugFromHref(href, site)).toBe(slug);
  });

  it.each(["/projects/demo", "/articles", "https://other.com/articles/a/b", "mailto:a@b.c"])(
    "ignores %s",
    (href) => {
      expect(getArticleSlugFromHref(href, site)).toBeNull();
    },
  );
});

describe("standalone article links", () => {
  const resolveArticleLink = async (href: string) =>
    href === "/articles/Series/my-post"
      ? { date: "2026-12-01", href, series: "Series", summary: "Short <summary>", title: "My post" }
      : null;

  it("turns a lone article link into a text card", async () => {
    const html = await markdownToHtml("[看這篇](/articles/Series/my-post)", { resolveArticleLink });
    expect(html).toContain('<div class="article-link-card"><a href="/articles/Series/my-post">');
    expect(html).toContain('<strong class="article-link-card__title">My post</strong>');
    expect(html).toContain("Series · 2026-12-01");
    expect(html).toContain("Short &#x3C;summary>");
    expect(html).not.toContain("<img");
  });

  it("keeps inline and unknown links as plain links", async () => {
    const inline = await markdownToHtml("見 [這篇](/articles/Series/my-post) 的說明", { resolveArticleLink });
    const unknown = await markdownToHtml("[其他](/articles/Series/missing)", { resolveArticleLink });
    expect(inline).not.toContain("article-link-card");
    expect(unknown).not.toContain("article-link-card");
  });
});
