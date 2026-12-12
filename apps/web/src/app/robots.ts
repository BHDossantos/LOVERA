import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Crawlers may read the public pages (welcome, how it works, legal). Everything behind sign-in
 * is disallowed: those screens render nothing useful without an account, and the staff console
 * has no business in a search index.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/welcome", "/how-it-works", "/legal/"],
      disallow: [
        "/admin",
        "/api/",
        "/account",
        "/dates",
        "/introductions",
        "/messages",
        "/notifications",
        "/onboarding",
        "/safety",
        "/today",
        "/you",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
