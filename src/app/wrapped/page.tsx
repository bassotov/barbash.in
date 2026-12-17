import type { Metadata, Viewport } from "next";
import { getImageProps, type StaticImageData } from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import pullUps from "@/assets/previews/pull-ups.webp";
import github from "@/assets/wrapped/github.webp";
import linkedin from "@/assets/wrapped/linkedin.webp";
import spotify from "@/assets/wrapped/spotify.webp";
import whoop from "@/assets/wrapped/whoop.webp";
import x from "@/assets/wrapped/x.webp";
import { MonthBars } from "@/components/fun/wrapped/month-bars";
import { TuesdayLine } from "@/components/fun/wrapped/tuesday-line";
import { YearHeatmap } from "@/components/fun/wrapped/year-heatmap";
import { SiteShell } from "@/components/site/site-shell";
import { body } from "@/content/wrapped-2025";
import { THEME_COLOR } from "@/lib/theme";
import { cn } from "@/lib/utils";
import css from "./wrapped.module.css";

export const viewport: Viewport = { themeColor: THEME_COLOR, viewportFit: "cover" };

export const metadata: Metadata = {
  title: "2025 Wrapped",
  description: "My 2025 in review — GitHub contributions, Spotify, WHOOP, Twitter, LinkedIn highlights.",
  alternates: {
    canonical: "https://barbash.in/wrapped",
  },
  openGraph: {
    title: "2025 Wrapped | Pasha Barbashin",
    description: "My 2025 in review — GitHub contributions, Spotify, WHOOP, Twitter, LinkedIn highlights.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Pasha Barbashin" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "2025 Wrapped | Pasha Barbashin",
    description: "My 2025 in review — GitHub contributions, Spotify, WHOOP, Twitter, LinkedIn highlights.",
    images: ["/og-image.png"],
  },
};

/** Order in the opening: lower numbers come into focus first. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

type PartProps = {
  i: number;
  name: string;
  href?: string;
  /** The original screenshot. Comes into focus beside the part you point at, when there is room. */
  picture: StaticImageData;
  /** Runs the full width above the text. */
  lead?: ReactNode;
  children: ReactNode;
};

function Part({ i, name, href, picture, lead, children }: PartProps) {
  const portrait = picture.height > picture.width;
  // Why not <Image>, and why decoding is sync: Preview in app/page.tsx.
  const { props: image } = getImageProps({ src: picture, alt: "", sizes: "280px" });
  return (
    <section className={cn(css.block, css.focus)} style={at(i)}>
      <div className={css.sharp}>
        {lead && <div className={css.year}>{lead}</div>}
        <div className={css.part}>
          <h2>
            {href ? (
              <a href={href} target="_blank" rel="noreferrer">
                {name}
              </a>
            ) : (
              name
            )}
          </h2>
          <div>{children}</div>
        </div>
      </div>
      {/* Decorative: the text says it all. Hidden on phones, where lazy loading also skips the download. */}
      <span className={cn(css.picture, portrait && css.portrait)} aria-hidden>
        <img {...image} alt="" decoding="sync" />
      </span>
    </section>
  );
}

export default function WrappedPage() {
  return (
    <SiteShell>
      <main>
        <h1 className={cn(css.intro, css.focus)} style={at(0)}>
          In <b>2025</b> I started coding, launched three projects and had my music played in three countries.
        </h1>

        <div className={css.story}>
          <Part i={1} name="GitHub" href="https://github.com/bassotov" picture={github} lead={<YearHeatmap />}>
            <p>
              For 192 days, nothing. I started on 12 July and made 280 contributions by the end of the year. The busiest
              day was Christmas, with 15.
            </p>
          </Part>

          <Part i={3} name="WHOOP" href="https://join.whoop.com/6940A345" picture={whoop}>
            <p>
              It puts my age at 26.1, which is 2.8 years younger than I am. About 130 workouts, 149 walks and a streak of
              349 days.
            </p>
            <ul className={css.days}>
              {body.map(({ date, what, value }) => (
                <li key={what}>
                  <span>{date}</span>
                  <span>{what}</span>
                  <span>{value}</span>
                </li>
              ))}
            </ul>
          </Part>

          <Part i={4} name="Spotify" href="https://open.spotify.com/artist/1mkiGsuSOF25ft6cRMEktM" picture={spotify}>
            <p>
              As an artist I had 3 listeners in 3 countries. They streamed me 18 times, 42 minutes in all. As a listener I
              was in the top 1% of Sleep Token fans.
            </p>
          </Part>

          <Part i={5} name="X" href="https://x.com/pasha_barbashin" picture={x}>
            <p>
              From 0 to 45 followers in six months. December brought more impressions than the five months before it put
              together.
            </p>
            <div className={css.chart}>
              <MonthBars />
            </div>
          </Part>

          <Part i={6} name="LinkedIn" href="https://www.linkedin.com/in/bassotov/" picture={linkedin}>
            <p>
              Zero impressions until 20 October, 20,644 by 25 December. It climbs in steps, and every step starts on a
              Tuesday.
            </p>
            <div className={css.chart}>
              <TuesdayLine />
            </div>
          </Part>

          <Part i={7} name="Pull-ups" picture={pullUps}>
            <p>
              These got <Link href="/pull-ups">a page of their own</Link>.
            </p>
          </Part>
        </div>

        <p className={cn(css.end, css.focus)} style={at(8)}>
          <span>~ means I read it off a chart.</span>
          <Link href="/">Home</Link>
        </p>
      </main>
    </SiteShell>
  );
}
