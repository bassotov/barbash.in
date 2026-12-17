import "server-only";
import { cache } from "react";
import snapshot from "@/content/newsletter-snapshot.json";

/**
 * Above Average is written and sent in beehiiv. /newsletter reads it from there and keeps each page for an hour, so a new
 * issue shows up by itself. The key never leaves the server.
 */

const PUBLICATION = "pub_2d8d8e2c-5fe6-48ac-9a22-c026a8a7ab44";
/** The free plan allows 30 requests a minute. This one request returns every issue with its text. */
export const POSTS_URL =
  `https://api.beehiiv.com/v2/publications/${PUBLICATION}/posts` +
  "?status=confirmed&limit=100&order_by=publish_date&direction=desc&expand=free_rss_content";
const TIMEOUT_MS = 15_000;

/** The fields used here, as beehiiv names them. The snapshot has the same shape (scripts/newsletter-snapshot.mjs). */
export type BeehiivPost = {
  slug: string;
  title: string;
  subtitle?: string | null;
  status: string;
  audience: string;
  platform: string;
  hidden_from_feed?: boolean | null;
  /** Seconds. */
  publish_date?: number | null;
  displayed_date?: number | null;
  thumbnail_url?: string | null;
  meta_default_title?: string | null;
  meta_default_description?: string | null;
  content?: { free?: { rss?: string } };
};

export type Post = {
  slug: string;
  path: string;
  title: string;
  subtitle: string;
  /** For search results and share cards. */
  metaTitle: string;
  about: string;
  date: Date;
  thumbnail?: string;
  html: string;
};

/** beehiiv also calls an issue "confirmed" while it is still waiting to be sent. Those must not show early. */
const isPublic = (post: BeehiivPost) =>
  post.status === "confirmed" &&
  post.audience !== "premium" &&
  post.platform !== "email" &&
  !post.hidden_from_feed &&
  !!post.publish_date &&
  post.publish_date * 1000 <= Date.now();

/** Titles are plain text, but a few places in beehiiv hand them over with HTML entities left in. */
const plain = (text: string) =>
  text
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, name: string) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" })[name]!)
    .trim();

export function parsePosts(data: BeehiivPost[]): Post[] {
  const posts = data.filter(isPublic).map((post): Post => {
    const html = post.content?.free?.rss;
    if (!html) throw new Error(`beehiiv sent no text for "${post.slug}"`);
    const title = plain(post.title);
    const subtitle = plain(post.subtitle ?? "");
    return {
      slug: post.slug,
      path: `/newsletter/${post.slug}`,
      title,
      subtitle,
      metaTitle: plain(post.meta_default_title ?? "") || title,
      about: plain(post.meta_default_description ?? "") || subtitle || title,
      date: new Date((post.displayed_date || post.publish_date!) * 1000),
      thumbnail: post.thumbnail_url || undefined,
      html,
    };
  });
  // An empty answer must not replace a full library.
  if (posts.length === 0) throw new Error("beehiiv sent no published posts");
  return posts.sort((a, b) => b.date.getTime() - a.date.getTime());
}

async function fetchPosts(): Promise<Post[]> {
  const res = await fetch(POSTS_URL, {
    headers: { Authorization: `Bearer ${process.env.BEEHIIV_API_KEY}`, Accept: "application/json" },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // 202 means beehiiv is still preparing the text. Not cached, so the next visit asks again.
  if (res.status !== 200) throw new Error(`beehiiv responded ${res.status}`);
  const { data } = (await res.json()) as { data: BeehiivPost[] };
  return parsePosts(data);
}

/**
 * Newest first. When beehiiv fails on the live site this throws, and Next keeps showing the last good page. A build has no
 * last good page, so it starts from the copy in the repo, and the first refresh on the live site replaces it.
 */
export const getPosts = cache(async (): Promise<Post[]> => {
  if (!process.env.BEEHIIV_API_KEY) {
    // Without the key the live site would quietly stop getting new issues.
    if (process.env.VERCEL_ENV === "production") throw new Error("BEEHIIV_API_KEY is not set");
    console.warn("[newsletter] BEEHIIV_API_KEY is not set, using the repo snapshot");
    return parsePosts(snapshot as BeehiivPost[]);
  }
  try {
    return await fetchPosts();
  } catch (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error("[newsletter] beehiiv failed during the build, using the repo snapshot:", error);
    return parsePosts(snapshot as BeehiivPost[]);
  }
});

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" });
export const formatDate = (date: Date) => day.format(date);

/** Issues renamed after another issue had linked to them: old slug → slug. */
const RENAMED: Record<string, string> = {
  "how-to-talk-to-agents": "i-would-have-written-a-shorter-prompt",
  "claude-code-everywhere": "claude-code-lives-in-five-places",
};

const BEEHIIV_HOST = "pasha.beehiiv.com";

/** Links to the beehiiv site become links to this one, and the tracking beehiiv adds to every link comes off. */
export function resolveHref(href: string, slugs: Set<string>): string | undefined {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return undefined;
  }
  if (!/^(https?|mailto|tel):$/.test(url.protocol)) return undefined;

  if (url.hostname === BEEHIIV_HOST) {
    const slug = url.pathname.match(/^\/p\/([^/]+)/)?.[1];
    if (slug) {
      const now = RENAMED[slug] ?? slug;
      if (slugs.has(now)) return `/newsletter/${now}`;
      console.warn(`[newsletter] link to an unknown issue "${slug}". Renamed? Add it to RENAMED in lib/newsletter.ts`);
      return "/newsletter";
    }
    if (url.pathname === "/subscribe") return "/newsletter#subscribe";
    if (url.pathname === "/" || url.pathname === "/archive") return "/newsletter";
    return href;
  }

  if (url.searchParams.get("utm_source") === BEEHIIV_HOST) {
    for (const name of [...url.searchParams.keys()]) if (name.startsWith("utm_")) url.searchParams.delete(name);
    url.searchParams.delete("_bhlid");
    return url.href;
  }
  return href;
}

/** beehiiv's image CDN resizes by address. Pictures hosted anywhere else stay as they are. */
const cdnPath = (src: string) =>
  /^https:\/\/(media\.beehiiv\.com|beehiiv-images-production\.s3\.amazonaws\.com)\//.test(src)
    ? src.match(/\/(uploads\/[^?]+)/)?.[1]
    : undefined;
const cdn = (path: string, options: string) => `https://media.beehiiv.com/cdn-cgi/image/${options}/${path}`;

/** Undefined when the CDN can't resize it. */
export function sized(src: string, width: number): string | undefined {
  const path = cdnPath(src);
  return path && cdn(path, `width=${width},fit=scale-down,format=auto,quality=80`);
}

/** Share cards are read by machines that may not know webp or avif. */
export function shareImage(src: string): string {
  const path = cdnPath(src);
  return path ? cdn(path, "width=1200,height=630,fit=cover,format=jpeg,quality=85") : src;
}

export type Size = { width: number; height: number };

/** The CDN knows the size of every picture. With it the page keeps room for them and does not jump while they load. */
export async function imageSize(src: string): Promise<Size | undefined> {
  const path = cdnPath(src);
  if (!path) return undefined;
  try {
    const res = await fetch(cdn(path, "format=json"), { cache: "force-cache", signal: AbortSignal.timeout(5000) });
    if (!res.ok) return undefined;
    const { width, height } = (await res.json()) as Partial<Size>;
    return width && height ? { width, height } : undefined;
  } catch {
    return undefined;
  }
}
