import type { MetadataRoute } from "next";

/**
 * One entry, because there is one page. Real rather than omitted: a sitemap that matches the site is how a crawler
 * learns the site is this small on purpose, instead of re-crawling to find out.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.fchoir.com/",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
