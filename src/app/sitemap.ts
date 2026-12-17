import type { MetadataRoute } from "next";
import { PAGES, SITE, UPDATED } from "@/content/profile";

/** /cv stays out: it is noindex and shared by link only. */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(PAGES).map(({ path }) => ({ url: path === "/" ? SITE : SITE + path, lastModified: UPDATED }));
}
