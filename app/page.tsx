import type { Metadata } from "next";
import { DashboardSection } from "@/components/home/dashboard-section";
import { HeroSection } from "@/components/home/hero-section";
import { createPersonJsonLd, JsonLd } from "@/components/seo/json-ld";
import { feedAlternateTypes } from "@/lib/site/share";
import { getPublishedProjects } from "@/lib/projects/meta";
import { getSiteSettings } from "@/lib/site/settings";
import { getPublishedPostListItems } from "@/lib/blog/posts";
import { getBlogArticlePath } from "@/lib/blog/slug";
import { getPublishedProblems } from "@/lib/leetcode/public";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteSettings();

  return {
    title: pages.home.metadata.title,
    description: pages.home.metadata.description,
    alternates: {
      canonical: "/",
      types: feedAlternateTypes,
    },
  };
}

export default async function Home() {
  const [articles, problems, projects, siteSettings] = await Promise.all([
    getPublishedPostListItems(),
    getPublishedProblems(),
    getPublishedProjects(),
    getSiteSettings(),
  ]);

  const { siteProfile, siteUrl } = siteSettings;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${siteUrl}/#website`,
              description: siteProfile.positioning,
              inLanguage: "zh-TW",
              name: siteProfile.brandName,
              publisher: { "@id": `${siteUrl}/#person` },
              url: `${siteUrl}/`,
            },
            createPersonJsonLd(siteSettings),
          ],
        }}
      />
      <HeroSection
        actions={siteSettings.pages.home.heroActions}
        homePageData={siteSettings.homePageData}
        pageImages={siteSettings.pageImages}
        siteProfile={siteSettings.siteProfile}
      />
      <DashboardSection
        copy={siteSettings.pages.home.dashboard}
        homePageData={{ ...siteSettings.homePageData, articles: articles.slice(0, 3).map((article) => ({
          slug: article.slug, title: article.title, date: article.date,
          category: article.tags[0] ?? "Article", excerpt: article.summary,
          href: getBlogArticlePath(article.slug),
        })) }}
        practiceStats={{
          difficulty: {
            easy: problems.filter((problem) => problem.problem?.difficulty === "Easy").length,
            medium: problems.filter((problem) => problem.problem?.difficulty === "Medium").length,
            hard: problems.filter((problem) => problem.problem?.difficulty === "Hard").length,
          },
          notes: problems.filter((problem) => problem.problem?.entryType === "note").length,
          published: problems.length,
          solved: problems.filter((problem) => problem.problem?.status === "Solved").length,
        }}
        projectCardLabels={siteSettings.pages.projectCard}
        projects={projects.filter((project) => project.group === "featured").slice(0, 3)}
        timelineCopy={siteSettings.pages.home.timeline}
      />
    </>
  );
}
