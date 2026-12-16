import type { MetadataRoute } from "next";

/**
 * The domain has never published one of these — `https://www.fchoir.com/robots.txt` has always 404'd, which is one
 * half of why last month's scrape was unmanaged. It is published here, on the splash, so the policy is already true
 * and already understood by crawlers before v2 lands.
 *
 * The build assets are blocked because they are content-hashed and immutable: crawling them multiplies requests
 * against the same few bytes and produces nothing indexable.
 *
 * The AI crawlers are called out by name rather than left to `User-Agent: *`. This is a small choir's site with a
 * photo archive people contributed to, and none of them were asked before their portraits were scooped up into a
 * training set. Naming them is the only way to say that in a form a crawler reads; a general allow cannot be
 * overridden later without the same explicit list.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/_next/"],
      },
      {
        userAgent: [
          "GPTBot",
          "ChatGPT-User",
          "OAI-SearchBot",
          "ClaudeBot",
          "Claude-Web",
          "anthropic-ai",
          "Google-Extended",
          "Applebot-Extended",
          "CCBot",
          "Bytespider",
          "PerplexityBot",
          "Amazonbot",
          "meta-externalagent",
          "Diffbot",
          "ImagesiftBot",
          "Omgilibot",
        ],
        disallow: "/",
      },
    ],
    sitemap: "https://www.fchoir.com/sitemap.xml",
    host: "https://www.fchoir.com",
  };
}
