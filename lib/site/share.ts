// Pages that set their own openGraph/twitter/alternates replace the root values
// instead of merging, so they re-apply these defaults explicitly.
export const defaultShareImage = {
  alt: "Hayron 霓虹 H 標誌",
  height: 630,
  url: "/opengraph-image.png",
  width: 1200,
};

export const feedAlternateTypes = {
  "application/rss+xml": "/rss.xml",
};
