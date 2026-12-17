import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SayHi } from "@/components/home/say-hi";
import { PostBody } from "@/components/newsletter/post-body";
import { JsonLd } from "@/components/site/json-ld";
import { SiteShell } from "@/components/site/site-shell";
import { NEWSLETTER } from "@/content/profile";
import { formatDate, getPosts, type Post, shareImage } from "@/lib/newsletter";
import { issueGraph, issueMetadata } from "@/lib/seo";
import { THEME_COLOR } from "@/lib/theme";
import css from "../newsletter.module.css";

/** Every issue is built ahead. A new one is built on its first visit, and each is checked again at most once an hour. */
export const revalidate = 3600;

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

async function find(slug: string): Promise<{ post: Post; newer?: Post; older?: Post; posts: Post[] }> {
  const posts = await getPosts();
  const i = posts.findIndex((post) => post.slug === slug);
  if (i === -1) notFound();
  return { post: posts[i], newer: posts[i - 1], older: posts[i + 1], posts };
}

const issue = (post: Post) => ({ ...post, image: post.thumbnail && shareImage(post.thumbnail) });

export async function generateMetadata({ params }: PageProps<"/newsletter/[slug]">): Promise<Metadata> {
  const { post } = await find((await params).slug);
  return issueMetadata(issue(post));
}

export default async function IssuePage({ params }: PageProps<"/newsletter/[slug]">) {
  const { post, newer, older, posts } = await find((await params).slug);

  return (
    <SiteShell newsletter="issue" under={<SayHi />}>
      <JsonLd data={issueGraph(issue(post))} />
      <main>
        <article>
          <header className={css.head}>
            <p className={css.meta}>
              <Link href={NEWSLETTER.path}>{NEWSLETTER.name}</Link>
              <span aria-hidden>·</span>
              <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
            </p>
            <h1 className={css.heading}>{post.title}</h1>
            {post.subtitle && <p className={css.lede}>{post.subtitle}</p>}
          </header>
          <div className={css.text}>
            <PostBody html={post.html} slugs={new Set(posts.map(({ slug }) => slug))} />
          </div>
        </article>

        <nav className={css.next} aria-label="More issues">
          {newer && (
            <Link href={newer.path}>
              <small>Newer</small>
              <span>{newer.title}</span>
            </Link>
          )}
          {older && (
            <Link href={older.path} className={css.older}>
              <small>Older</small>
              <span>{older.title}</span>
            </Link>
          )}
        </nav>
        <p className={css.all}>
          <Link href={NEWSLETTER.path}>All issues</Link> or <a href="#subscribe">subscribe</a> to get the next one.
        </p>
      </main>
    </SiteShell>
  );
}
