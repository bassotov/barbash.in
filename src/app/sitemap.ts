import type { MetadataRoute } from "next";
import { PAGES, SITE, UPDATED } from "@/content/profile";
import { getPosts } from "@/lib/newsletter";

export const revalidate = 3600;

/** /cv stays out: it is noindex and shared by link only. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [
    ...Object.values(PAGES).map(({ path }) => ({
      url: path === "/" ? SITE : SITE + path,
      lastModified: path === "/newsletter" ? posts[0].date : UPDATED,
    })),
    ...posts.map(({ path, date }) => ({ url: SITE + path, lastModified: date })),
  ];
}
