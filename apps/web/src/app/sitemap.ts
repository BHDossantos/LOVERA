import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** The public pages a visitor can read without an account. */
const PUBLIC_PATHS = [
  "/welcome",
  "/how-it-works",
  "/legal/terms",
  "/legal/refunds",
  "/legal/privacy",
  "/legal/community",
  "/legal/delete-account",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}
