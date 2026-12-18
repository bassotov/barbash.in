import { ArrowDown } from "lucide-react";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { SayHi } from "@/components/home/say-hi";
import { JsonLd } from "@/components/site/json-ld";
import { SiteShell } from "@/components/site/site-shell";
import { PAGES } from "@/content/profile";
import { formatDate, getPosts, sized } from "@/lib/newsletter";
import { libraryGraph, pageMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";
import { cn } from "@/lib/utils";
import css from "./newsletter.module.css";

/** beehiiv is asked again at most once an hour. lib/newsletter.ts says what happens when it fails. */
export const revalidate = 3600;

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = pageMetadata(PAGES.newsletter, "newsletter", "Above Average, a newsletter by Pasha Barbashin");

/** Order in the opening: lower numbers come into focus first. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

export default async function NewsletterPage() {
  const posts = await getPosts();

  return (
    <SiteShell newsletter="page" under={<SayHi />}>
      <JsonLd data={libraryGraph(posts)} />
      <main>
        {/* Pasha's own words. */}
        <h1 className={cn(css.intro, css.focus)} style={at(0)}>
          <b>Above Average</b> is a newsletter about my own journey: building AI workflows at work, personal projects,
          failures, lessons and other people’s wins that inspired me. Sharing a story whenever I have one worth telling.
        </h1>
        <p className={cn(css.actions, css.focus)} style={at(1)}>
          <a href="#subscribe">
            Subscribe
            <ArrowDown aria-hidden />
          </a>
        </p>

        <div className={css.list} style={at(2)}>
          <ol className={cn(css.issues, css.focus)} aria-label="Issues, newest first">
            {posts.map((post) => (
              <li key={post.slug} className={css.issue}>
                <Link href={post.path} className={css.row}>
                  <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
                  <span>
                    <span className={css.title}>{post.title}</span>
                    {post.subtitle && <span className={css.subtitle}>{post.subtitle}</span>}
                  </span>
                </Link>
                {post.thumbnail && (
                  // Decorative: the row says it all. Hidden on phones, where lazy loading also skips the download.
                  <span className={css.preview} aria-hidden>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={sized(post.thumbnail, 560) ?? post.thumbnail} alt="" width={280} height={147} loading="lazy" />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </main>
    </SiteShell>
  );
}
