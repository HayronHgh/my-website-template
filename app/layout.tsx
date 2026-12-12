import type { Metadata } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { RouteImagePreloader } from "@/components/performance/route-image-preloader";
import { MermaidRenderer } from "@/components/blog/mermaid-renderer";
import { getSiteSettings } from "@/lib/site/settings";
import { feedAlternateTypes } from "@/lib/site/share";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./workspaces.css";
import "./mobile-public.css";
import "./charts.css";

const manrope = localFont({
  display: "swap",
  src: "./fonts/manrope-latin-variable.woff2",
  variable: "--font-manrope",
  weight: "200 800",
});

const jetbrainsMono = localFont({
  display: "swap",
  src: "./fonts/jetbrains-mono-latin-variable.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
});

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const { siteProfile, siteUrl } = await getSiteSettings();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${siteProfile.brandName} | ${siteProfile.role}`,
      template: `%s | ${siteProfile.brandName}`,
    },
    description: siteProfile.positioning,
    applicationName: siteProfile.brandName,
    alternates: {
      types: feedAlternateTypes,
    },
    keywords: [
      "Software Engineer",
      "Next.js",
      "TypeScript",
      "React",
      "Technical Articles",
      "Portfolio",
    ],
    openGraph: {
      title: `${siteProfile.brandName} | ${siteProfile.role}`,
      description: siteProfile.positioning,
      url: siteUrl,
      siteName: siteProfile.brandName,
      locale: "zh_TW",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteProfile.brandName} | ${siteProfile.role}`,
      description: siteProfile.positioning,
    },
  };
}

import { ReadingTools } from "@/components/blog/reading-tools";
import "./reading-writing.css";
import "./public-reading.css";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { contactLinks, navigationItems, routeImageMap, siteProfile } =
    await getSiteSettings();
  const routeImagePreloads = routeImageMap.map((item) => item.src);

  return (
    <html lang="zh-Hant">
      <body
        className={`${manrope.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <MermaidRenderer />
        <ReadingTools />
        <RouteImagePreloader images={routeImagePreloads} />
        <div className="flex min-h-screen flex-col">
          <Navbar
            brandName={siteProfile.brandName}
            navigationItems={navigationItems}
            role={siteProfile.role}
            routeImageMap={routeImageMap}
          />
          <main className="flex-1">{children}</main>
          <Footer contactLinks={contactLinks} navigationItems={navigationItems} siteProfile={siteProfile} />
        </div>
      </body>
    </html>
  );
}
