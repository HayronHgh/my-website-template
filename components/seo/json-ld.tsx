import type { SiteSettings } from "@/lib/site/settings";

type JsonLdProps = {
  data: Record<string, unknown>;
};

// Escapes "<" so content can never close the script element early.
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function createPersonJsonLd({ contactLinks, siteProfile, siteUrl }: SiteSettings) {
  return {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    jobTitle: siteProfile.role,
    name: siteProfile.name,
    sameAs: contactLinks
      .map((link) => link.href)
      .filter((href) => /^https?:\/\//.test(href)),
    url: `${siteUrl}/`,
  };
}
